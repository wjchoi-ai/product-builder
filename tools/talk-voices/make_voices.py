"""lines.json의 문장을 Qwen3-TTS로 녹음해서 games/talk/voice/<목소리>/<해시>.mp3로 저장한다

- 목소리는 ref/<목소리>.wav를 그대로 따라 한다. 이 기준 음성은 Qwen3-TTS VoiceDesign이 글 설명만으로 만든 합성 음성이다
  (실제 사람의 녹음이나 복제가 아님, 2026-12-26 사용자가 샘플을 듣고 고름)
- 이미 있는 파일은 건너뛰고, 목록에서 빠진 문장의 파일은 지운다 (문장을 조금 고친 뒤 다시 돌리면 바뀐 것만 만든다)
- 녹음한 뒤 Whisper로 받아써서 문장과 다르면 다시 녹음한다. 세 번 해도 다르면 가장 비슷한 것을 두고 이름을 알려 준다
- 목소리 높이도 재서(pitch_off) 기준 음성보다 너무 낮거나 높은 녹음, 문장 안에서 높이가 확 바뀌는 녹음은 다시 만든다.
  글은 맞게 읽어도 다른 사람처럼 들릴 수 있다 (2026-12-27 사용자가 강이 목소리에서 발견). --pitch를 붙이면 이미 있는 녹음도 재서 벗어난 것만 다시 녹음한다
- 한국어는 한 번씩만 녹음하고, 점검에서 떨어진 문장은 --again으로 모아 다시 녹음한다 (몇 개 때문에 묶음마다 다시 돌리면 몇 배 느리다)
- 끝나면 games/talk/voice/list.json에 목소리별 해시 목록을 쓴다. 게임은 이 목록에 있는 문장만 녹음으로 읽는다

준비 (한 번만):
  uv venv -p 3.12 ~/qwen && VIRTUAL_ENV=~/qwen uv pip install qwen-tts faster-whisper praat-parselmouth phonemizer-fork espeakng-loader   (ffmpeg도 필요)
  HF_HUB_DISABLE_XET=1 ~/qwen/bin/hf download Qwen/Qwen3-TTS-12Hz-1.7B-Base --local-dir ~/qmodels/Base
한국어로 말하는 친구(KO, 미미)는 lines_ko.json을 읽고, 기준 음성의 글과 받아쓰기·길이 기준만 따로 쓴다

실행: ~/qwen/bin/python tools/talk-voices/make_voices.py [목소리 ...] [--minutes 분]   (4코어에서 문장 하나에 약 1초)
"""
import argparse
import difflib
import json
import os
import pathlib
import re
import subprocess
import time
import unicodedata
from concurrent.futures import ThreadPoolExecutor

import librosa
import numpy as np
import parselmouth
import soundfile as sf
import torch

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parents[1] / 'games/talk/voice'
MODEL = os.environ.get('QWEN_TTS_DIR', str(pathlib.Path.home() / 'qmodels/Base'))
CACHE = pathlib.Path(os.environ.get('VOICE_CACHE', pathlib.Path.home() / '.cache/talk-voices'))   # 점검을 마친 녹음 기록
VOICES = ['tori', 'tohee', 'gangi', 'mimi']
KO = {'mimi'}   # 한국어로 말하는 친구
REF_TEXT = "I'm great! What's the best thing about your school? I love tall buildings. How many floors does your apartment have?"
REF_KO = '안녕! 나는 미미야. 폭신폭신한 분홍 토끼야. 오늘은 뭐 하고 놀았어? 우와, 정말 재밌었겠다! 어, 방금 뿡 소리 들었어? 히히, 나 아니야!'
SR = 24000
BATCH = 48
TRIES = 5
TEMP = .6       # 모델 기본값(.9)은 문장마다 높이가 많이 달라진다

# 글자 그대로 두면 잘못 읽는 말 → 소리 나는 대로
SAY = [
    (r'\bGangi\b', 'Gahng-ee'),
    (r'\bTohee\b', 'Toh-hee'), (r'\bTori\b', 'Tory'), (r'\btteokbokki\b', 'tuck-boh-key'), (r'\bTteokbokki\b', 'Tuck-boh-key'),
    (r'\bUlsan\b', 'Ool-sahn'), (r'\bChuseok\b', 'Choo-sock'), (r'\b[Jj]ajangmyeon\b', 'Jah-jahng-myun'), (r'^Seoul!', 'Soul!'),
    (r'T, O, H, E, E', 'Tee, oh, aitch, ee, ee'),
    (r'\bmon-key\b', 'monkey'), (r'\bmoo-vies\b', 'moovies'), (r'\bPee-yew\b', 'Pee-yoo'),
    (r'\bLCT\b', 'L.C.T.'), (r'\bKTX\b', 'K.T.X.'), (r'\bLED\b', 'L.E.D.'),
    (r'\b1203\b', 'Twelve oh three'), (r'\b502\b', 'Five oh two'), (r'\bTaipei 101\b', 'Taipei one oh one'), (r'\bMerdeka 118\b', 'Merdeka one eighteen'),
    (r'\b119\b', 'one one nine'), (r'\b1885\b', 'eighteen eighty-five'), (r'\b1969\b', 'nineteen sixty-nine'),
]


AGES, YEARS = ['', '열', '스물'], ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉']
# 한국어: 숫자는 읽는 그대로 적어 준다
SAY_KO = [
    (r'1203은', '천이백삼은'), (r'502호', '오백이 호'), (r'119', '일일구'), (r'^5, 0, 2\.', '오, 공, 이.'), (r'LCT', '엘씨티'),
    (r'\bTV', '티비'), (r'비타민 A', '비타민 에이'), (r'\b57대', '쉰일곱 대'), (r'\b(\d{1,2})살', lambda m: AGES[int(m[1]) // 10] + YEARS[int(m[1]) % 10] + ' 살' if m[1] != '20' else '스무 살'),
    (r'(\d+)만 (\d+)천', lambda m: sino(int(m[1])) + '만 ' + sino(int(m[2]) * 1000)),
    (r'(\d+)(만|억)(?! ?년)', lambda m: sino(int(m[1])) + m[2]),
    (r'(\d[\d,]*)', lambda m: sino(int(m[1].replace(',', '')))),
]


def sino(n):
    """828 → 팔백이십팔"""
    out = ''
    if n >= 10000:
        out, n = (sino(n // 10000) if n >= 20000 else '') + '만', n % 10000
    for unit, name in ((1000, '천'), (100, '백'), (10, '십'), (1, '')):
        d, n = divmod(n, unit)
        if d:
            out += ('' if d == 1 and name else '영일이삼사오육칠팔구'[d]) + name
    return out or '영'


def fnv(s):
    """게임의 fnv()와 같은 32비트 FNV-1a 해시 (글자는 모두 유니코드 기본 평면 안에 있다)"""
    h = 0x811c9dc5
    for ch in s:
        h ^= ord(ch)
        h = (h * 0x01000193) & 0xffffffff
    return f'{h:08x}'


def korean(t):
    return bool(re.search('[가-힣]', t)) or not re.search('[A-Za-z]', t)     # "7!"처럼 숫자뿐인 줄은 한국어 목록에만 있다


def said(t):
    for a, b in SAY_KO if korean(t) else SAY:
        t = re.sub(a, b, t)
    return t.replace('"', '')


def tidy(a):
    """앞뒤 조용한 부분을 잘라 앞 80ms, 뒤 80ms만 남기고, 소리 크기를 고르게 맞춘다"""
    loud = np.where(np.abs(a) > (np.max(np.abs(a)) or 1) * .01)[0]   # h, f처럼 작은 첫소리가 잘리지 않게 낮게 잡는다
    pad = int(SR * .08)
    a = a[max(0, loud[0] - pad): loud[-1] + pad]
    a = a * (10 ** (-19 / 20) / (np.sqrt(np.mean(a ** 2)) or 1))
    # 크기를 맞추다 넘치는 순간만 부드럽게 누른다
    return (np.tanh(a / .95) * .95).astype(np.float32)


def pitches(a):
    """(말 전체 높이의 중앙값, 0.5초마다 잰 1초 구간들의 높이) Hz"""
    f = parselmouth.Sound(a.astype(np.float64), SR).to_pitch_ac(time_step=.01, pitch_floor=90, pitch_ceiling=700).selected_array['frequency']
    parts = [f[i:i + 100] for i in range(0, len(f), 50)]
    return (float(np.median(f[f > 0])) if (f > 0).any() else 0), [float(np.median(p[p > 0])) for p in parts if (p > 0).sum() >= 20]


def pitch_off(a, ref):
    """0이면 괜찮음. 기준 음성의 높이(ref)에서 허용 범위를 얼마나 벗어났는지. 묻는 말은 끝이 올라가므로 구간은 넉넉하게 본다"""
    mid, parts = pitches(a)
    if not mid:
        return 0        # "Shh!"처럼 울림이 없는 소리
    over = lambda x, lo, hi: max(0, lo - x / ref, x / ref - hi)
    if len(a) <= SR * 1.5:
        # 짧은 말은 높이가 넓게 움직인다. 1초가 넘으면 중간에 확 꺼지는지도 본다
        return over(mid, .66, 1.44) + (over(min(parts), .5, 9) + max(0, max(parts) / min(parts) - 2.1) if len(a) > SR and parts else 0)
    parts = parts or [mid]
    return over(mid, .71, 1.3) + over(min(parts), .545, 9) + over(max(parts), 0, 1.51) + max(0, max(parts) / min(parts) - 1.95)


LEAD = '내가 천천히 말해 볼게. '      # ref/mimi-calm.wav는 기준 음성 끝에 이 말을 이어 붙인 것. 차분한 문장으로 끝나야 다음 말이 낮은 어른 목소리로 튀지 않는다


def tiny(t):
    """네 글자까지의 짧은 한국어 (곰!, 강아지?). 하나만 읽히면 소리가 뭉개지거나 목소리가 낮아져서, LEAD 뒤에 여럿을 이어 읽히고 잘라 쓴다"""
    return korean(said(t)) and len(re.sub('[^가-힣]', '', said(t))) <= 4


GROUP = 5


def cut(a, n):
    """LEAD와 말 n개를 이어 읽은 소리를 쉬는 자리(약 1초)에서 잘라 n개로 나눈다. 개수가 맞지 않으면 None"""
    w = SR // 100
    e = np.sqrt(np.mean(a[:len(a) // w * w].reshape(-1, w) ** 2, axis=1))
    on = np.where(e > e.max() * .04)[0]
    parts = np.split(on, np.where(np.diff(on) > 50)[0] + 1)
    if len(parts) != n + 1 or min(map(len, parts)) < 8:
        return None
    return [a[max(0, p[0] - 5) * w: (p[-1] + 6) * w] for p in parts[1:]]


def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32)


class Recorder:
    def __init__(self):
        from qwen_tts import Qwen3TTSModel
        self.m = Qwen3TTSModel.from_pretrained(MODEL, device_map='cpu', dtype=torch.bfloat16)
        self.prompts = {}
        # 기준 음성까지 매번 소리로 푸는 것을 막는다. 바로 앞 8프레임(0.6초)만 문맥으로 남긴다
        tok = self.m.model.speech_tokenizer
        decode = tok.decode

        def short(items):
            cut = max(0, self.ref_len - 8)
            wavs, sr = decode([{'audio_codes': c['audio_codes'][cut:]} for c in items])
            return [np.concatenate([np.zeros(cut * 1920, np.float32), w]) for w in wavs], sr
        tok.decode = short

    def record(self, who, texts, seed):
        # LEAD를 붙여 읽힐 때는 LEAD로 끝나지 않는 기준 음성을 쓴다 (같은 말로 끝나면 이미 한 말로 알고 건너뛴다)
        calm = who in KO and not texts[0].startswith(LEAD)
        key = (who, calm)
        if key not in self.prompts:
            self.prompts[key] = self.m.create_voice_clone_prompt(ref_audio=str(HERE / f"ref/{who}{'-calm' if calm else ''}.wav"),
                                                                 ref_text=(REF_KO + (' ' + LEAD.strip() if calm else '')) if who in KO else REF_TEXT)
        p = self.prompts[key]
        self.ref_len = int(p[0].ref_code.shape[0])
        torch.manual_seed(seed)
        longest = max(len(said(t)) for t in texts)
        wavs, sr = self.m.generate_voice_clone(text=[said(t) for t in texts], language=['Korean' if who in KO else 'English'] * len(texts),
                                               voice_clone_prompt=p, max_new_tokens=30 + longest * (4 if who in KO else 2), temperature=TEMP, subtalker_temperature=TEMP)
        assert sr == SR
        return wavs


ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = '- - twenty thirty forty fifty sixty seventy eighty ninety'.split()


def num(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + (ONES[n % 10] if n % 10 else '')
    if n < 1000: return ONES[n // 100] + 'hundred' + (num(n % 100) if n % 100 else '')
    return num(n // 1000) + 'thousand' + (num(n % 1000) if n % 1000 else '')


def letters(t):
    """받아쓴 글과 비교할 때 쓰는 꼴: 소문자 글자만, 숫자는 낱말로. 한국어는 자모로 푼다"""
    if korean(t):
        return re.sub('[^ᄀ-ᇿ]', '', unicodedata.normalize('NFD', said(t)))
    t = re.sub(r'(?<=\d),(?=\d)', '', t.lower())
    t = re.sub(r'\d+', lambda m: num(int(m[0])) if int(m[0]) < 10 ** 6 else m[0], t)
    return re.sub(r'[^a-z]', '', t)


class Checker:
    def __init__(self, ko=False):
        from faster_whisper import WhisperModel
        self.ko = ko
        if ko:
            self.w = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=4)
            return
        import espeakng_loader
        from phonemizer.backend import EspeakBackend
        from phonemizer.backend.espeak.wrapper import EspeakWrapper
        EspeakWrapper.set_library(espeakng_loader.get_library_path())
        EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
        self.w = WhisperModel('small.en', device='cpu', compute_type='int8', cpu_threads=4)
        self.ph = EspeakBackend('en-us', with_stress=False)

    def hear(self, wav):
        x = np.pad(librosa.resample(wav, orig_sr=SR, target_sr=16000), 4000)
        t = ' '.join(s.text for s in self.w.transcribe(x, language='ko' if self.ko else 'en', beam_size=1, without_timestamps=True, condition_on_previous_text=False)[0]).strip()
        if self.ko:
            t = re.sub(r'(?<=\d) ?km', '킬로미터', t)
            t = re.sub(r'(?<=\d) ?m', '미터', t)
        return t

    def sound(self, t):
        """소리가 같은 말(bee와 B)을 같게 보려고 발음 기호로 바꾼다"""
        return re.sub(r'[^\w]|\u02d0', '', self.ph.phonemize([t])[0])

    def one(self, wav, text):
        """0~1. 받아쓴 글이 문장과 얼마나 같은지"""
        heard = self.hear(wav)
        like = lambda a, b: difflib.SequenceMatcher(None, a, b, autojunk=False).ratio()
        if self.ko:
            return like(letters(heard), letters(text)), heard
        return max(max(like(letters(heard), letters(t)) for t in (text, said(text))), like(self.sound(heard), self.sound(said(text)))), heard

    def shares(self, heard, texts):
        """이어 읽은 말마다 받아쓴 글에서 맞게 들린 비율"""
        want, at, out = [letters(t) for t in texts], 0, []
        hit = np.zeros(sum(map(len, want)), bool)
        for b in difflib.SequenceMatcher(None, ''.join(want), letters(heard), autojunk=False).get_matching_blocks():
            hit[b.a:b.a + b.size] = True
        for x in want:
            out.append(float(hit[at:at + len(x)].mean()) if x else 0)
            at += len(x)
        return out

    def scores(self, items):
        """[(문장, 소리)] → [(점수, 받아쓴 글)]. 25초쯤씩 이어 붙여 한꺼번에 받아쓰고, 어긋난 것만 하나씩 다시 듣는다"""
        out, groups, sec = [None] * len(items), [[]], 0
        for i, (t, w) in enumerate(items):
            n = len(w) / SR
            if n > 1.6 + len(t) * (.3 if self.ko else .13) or n < .15 + len(t) * (.06 if self.ko else .025):
                out[i] = (0, f'({n:.1f}초)')
                continue
            if sec + n + .7 > 26:
                groups.append([])
                sec = 0
            groups[-1].append(i)
            sec += n + .7
        for g in filter(None, groups):
            heard = letters(self.hear(np.concatenate([np.pad(items[i][1], (0, int(SR * .7))) for i in g])))
            want = [letters(items[i][0]) for i in g]
            hit = np.zeros(sum(map(len, want)), bool)
            for b in difflib.SequenceMatcher(None, ''.join(want), heard, autojunk=False).get_matching_blocks():
                hit[b.a:b.a + b.size] = True
            at = 0
            for i, x in zip(g, want):
                ok = hit[at:at + len(x)].mean() if x else 0
                at += len(x)
                out[i] = (1, '') if ok == 1 else self.one(items[i][1], items[i][0])
        return out


def save(a, path):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '40k', str(path)], input=a.tobytes(), check=True)


def write_list():
    data = {who: sorted(p.stem for p in (OUT / who).glob('*.mp3')) for who in VOICES if (OUT / who).is_dir()}
    (OUT / 'list.json').write_text(json.dumps(data, separators=(',', ':')))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('who', nargs='*', default=[])
    ap.add_argument('--minutes', type=float, default=1e9, help='이만큼 지나면 멈춘다. 다시 돌리면 이어서 한다')
    ap.add_argument('--only', help='이 파일(json 배열)에 있는 문장만')
    ap.add_argument('--pitch', action='store_true', help='이미 있는 녹음 가운데 높이가 튀는 것도 다시 녹음한다')
    ap.add_argument('--again', action='store_true', help='녹음 기록에서 점검을 통과하지 못한 문장만 모아 한 번 더 녹음하고, 나아졌으면 바꾼다')
    a = ap.parse_args()
    t0 = time.time()
    CACHE.mkdir(parents=True, exist_ok=True)
    lines = json.loads((HERE / 'lines.json').read_text())
    lines_ko = json.loads((HERE / 'lines_ko.json').read_text())
    rec = chk = None
    for who in a.who or VOICES:
        d = OUT / who
        d.mkdir(parents=True, exist_ok=True)
        want = {fnv(t): t for t in (lines_ko[who] if who in KO else lines['friend'] + lines['own'].get(who, []))}
        if chk and chk.ko != (who in KO):
            chk = None
        for old in d.glob('*.mp3'):
            if old.stem not in want:
                old.unlink()
        only = set(json.loads(pathlib.Path(a.only).read_text())) if a.only else None
        log = CACHE / f'{who}.jsonl'
        ref = pitches(sf.read(HERE / f'ref/{who}.wav')[0])[0]
        old_off, old = {}, {}
        if a.pitch:
            # 이미 다시 녹음해 본 문장은 또 하지 않는다
            tried = {x['text'] for x in map(json.loads, log.read_text().splitlines()) if 'off' in x} if log.exists() and not only else set()
            have = [t for h, t in want.items() if (d / f'{h}.mp3').exists() and t not in tried and (not only or t in only)]
            with ThreadPoolExecutor(4) as ex:
                old_off = dict(zip(have, ex.map(lambda t: pitch_off(load(d / f'{fnv(t)}.mp3'), ref), have)))
        if a.again:
            # 문장마다 가장 나은 기록과 지금까지 녹음해 본 횟수
            n = {}
            for x in map(json.loads, log.read_text().splitlines()):
                t, rank = x['text'], (x['score'] >= .85, -x['off'], x['score'])
                n[t] = n.get(t, 0) + 1
                old[t] = max(old.get(t, rank), rank)
            old = {t: k for t, k in old.items() if (k[0] < 1 or k[1] < -.02) and n[t] < TRIES and fnv(t) in want}
        todo = sorted((t for h, t in want.items() if (not (d / f'{h}.mp3').exists() or old_off.get(t) or t in old) and (not only or t in only)), key=lambda t: (tiny(t), len(t)))
        print(f'[{who}] {len(want)}개 중 {len(todo)}개 새로 녹음', flush=True)
        def keep(t, s, heard, w, off, log):
            """전보다 나으면 저장하고, 기록은 늘 남긴다"""
            rank = (s >= .85, -off, s)
            if t not in old or rank > old[t]:
                save(w, d / f'{fnv(t)}.mp3')
            log.write(json.dumps({'text': t, 'score': round(s, 2), 'heard': heard, 'sec': round(len(w) / SR, 2), 'off': round(off, 2)}) + '\n')

        if who in KO:
            # 짧은 말은 다섯 개씩 이어 읽히고 나눈다. 묶음은 돌릴 때마다 달라진다
            # 다시 녹음할 때(--again)는 긴 말도 세 개씩 같은 방법으로 읽힌다. LEAD 뒤에서는 높이가 가장 고르다
            short = sorted((t for t in todo if tiny(t) or a.again), key=lambda t: (not tiny(t), 0 if tiny(t) else len(t) // 6, t[-1], fnv(f'{t}{int(t0)}')))
            todo = [t for t in todo if t not in short]
            few = sum(map(tiny, short))
            groups = [short[i:min(i + GROUP, few)] for i in range(0, few, GROUP)] + [short[i:i + 3] for i in range(few, len(short), 3)]
            for i in range(0, len(groups), 12):
                if time.time() - t0 > a.minutes * 60:
                    write_list()
                    raise SystemExit(3)
                rec, chk = rec or Recorder(), chk or Checker(True)
                some, bad = groups[i:i + 12], []
                wavs = rec.record(who, [LEAD + ' '.join(g) for g in some], int(time.time()))
                with log.open('a') as f:
                    for g, w in zip(some, wavs):
                        w = tidy(np.asarray(w, np.float32))
                        parts = cut(w, len(g))
                        if parts is None:
                            bad += g
                            continue
                        heard = chk.hear(w)
                        for t, x, s in zip(g, map(tidy, parts), chk.shares(heard, [LEAD] + g)[1:]):
                            off = pitch_off(x, ref)
                            keep(t, s, heard, x, off, f)
                            if s < .85 or off > .02:
                                bad.append(t)
                print(f'[{who}] 짧은 말 {sum(map(len, groups[:i + 12]))}/{len(short)}  {time.time() - t0:.0f}초  다시 들어 볼 것 {bad}', flush=True)
        size = BATCH
        if who in KO:       # 한국어는 글자마다 소리가 길어서 긴 문장을 48개씩 묶으면 메모리(16GB)가 모자란다
            size = BATCH if len(todo) and len(todo[0]) < 15 else 24
        for i in range(0, len(todo), size):
            if time.time() - t0 > a.minutes * 60:
                write_list()
                raise SystemExit(3)   # 시간이 되어 멈춤. 다시 돌리면 이어서 한다
            rec, chk = rec or Recorder(), chk or Checker(who in KO)
            left, best = todo[i:i + size], {}
            for k in range(1 if who in KO else TRIES):
                wavs = [tidy(np.asarray(w, np.float32)) for w in rec.record(who, left, 1 + k + (int(time.time()) if a.again else 0))]
                marks = chk.scores(list(zip(left, wavs)))
                for t, w, (s, heard) in zip(left, wavs, marks):
                    off = pitch_off(w, ref)
                    rank = (s >= .85, -off, s)      # 글이 맞는 것 중에서 높이가 고른 것
                    if t not in best or rank > best[t][3]:
                        best[t] = (s, heard, w, rank)
                left = [t for t in left if best[t][0] < .85 or best[t][3][1] < 0]
                if not left:
                    break
            with log.open('a') as f:
                for t, (s, heard, w, rank) in best.items():
                    if t in old_off and (s < .85 or -rank[1] >= old_off[t]):
                        s, heard, rank = s, '(예전 녹음을 그대로 둠)', (0, -old_off[t])
                    elif t not in old or rank > old[t]:
                        save(w, d / f'{fnv(t)}.mp3')
                    f.write(json.dumps({'text': t, 'score': round(s, 2), 'heard': heard, 'sec': round(len(w) / SR, 2), 'off': round(-rank[1], 2)}) + '\n')
            print(f'[{who}] {min(i + size, len(todo))}/{len(todo)}  {time.time() - t0:.0f}초  다시 들어 볼 것 {left}', flush=True)
    write_list()
    print('끝', flush=True)


if __name__ == '__main__':
    main()
