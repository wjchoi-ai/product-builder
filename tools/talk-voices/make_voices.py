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
  (미미를 녹음할 때만) ... Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign --local-dir ~/qmodels/VD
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
DESIGN = os.environ.get('QWEN_DESIGN_DIR', str(pathlib.Path.home() / 'qmodels/VD'))
CACHE = pathlib.Path(os.environ.get('VOICE_CACHE', pathlib.Path.home() / '.cache/talk-voices'))   # 점검을 마친 녹음 기록
VOICES = ['tori', 'tohee', 'gangi', 'mimi']
KO = {'mimi'}   # 한국어로 말하는 친구
REF_TEXT = "I'm great! What's the best thing about your school? I love tall buildings. How many floors does your apartment have?"
REF_KO = '안녕! 나는 미미야. 폭신폭신한 분홍 토끼야. 오늘은 뭐 하고 놀았어? 우와, 정말 재밌었겠다! 어, 방금 뿡 소리 들었어?'
# 사용자가 고른 샘플을 만든 설명문 그대로 (VoiceDesign). 바꾸면 다른 사람 목소리가 된다
STYLE_KO = ('귀엽고 상냥한 스무 살 언니의 목소리. 달콤하고 포근한 음색, 차분하고 또박또박하게 유치원 동생에게 말한다.'
            ' 한국어 원어민, 서울 표준말. 조용한 방에서 자연스럽게 말하는 일상 대화. 성우의 과장된 만화 목소리가 아님.')
SR = 24000
BATCH = 48
TRIES = 5
TEMP = .6       # 모델 기본값(.9)은 문장마다 높이가 많이 달라진다

# 글자 그대로 두면 잘못 읽는 말 → 소리 나는 대로
SAY = [
    (r'\bGangi\b', 'Gahng-ee'),
    (r'\bTohee\b', 'Toh-hee'), (r'\bTori\b', 'Tory'), (r'\btteokbokki\b', 'tuck-boh-key'), (r'\bTteokbokki\b', 'Tuck-boh-key'),
    (r'\bUlsan\b', 'Ool-sahn'), (r'\bChuseok\b', 'Choo-sock'), (r'\b[Jj]ajangmyeon\b', 'Jah-jahng-myun'), (r'^Seoul!', 'Soul!'),
    # 우리나라 이름: 한국어 인식기가 제 이름으로 알아듣는 표기를 골랐다 (Gyung은 "정"으로 읽는다)
    (r'\bGyeongbokgung\b', 'Kyung-bohk-goong'), (r'\bCheomseongdae\b', 'Chum-sung-day'), (r'\bSungnyemun\b', 'Soong-nay-moon'), (r'\bondol\b', 'own-dole'),
    (r'\bJeongjo\b', 'Jung-joh'), (r'\bHwaseong\b', 'Hwah-sung'), (r'\bBulguksa\b', 'Bool-gook-sah'), (r'\bGyeongju\b', 'Kyung-joo'), (r'\bSilla\b', 'Shil-lah'), (r'\bJoseon\b', 'Joe-sun'),
    (r'\bHangeul\b', 'Hahn-gull'), (r'\bYi Sun-sin\b', 'Ee Soon-shin'), (r'\bJang Yeong-sil\b', 'Jahng Young-shil'), (r'\b2010\b', 'twenty ten'),
    (r'\bSuwon\b', 'Soo-won'), (r'\bLotte\b', 'Loh-tay'),
    (r'T, O, H, E, E', 'Tee, oh, aitch, ee, ee'),
    (r'\bmon-key\b', 'monkey'), (r'\bmoo-vies\b', 'moovies'), (r'\bPee-yew\b', 'Pee-yoo'),
    (r'\bUK\b', 'U.K.'), (r'\bUSA\b', 'U.S.A.'), (r'\bDC\b', 'D.C.'),
    (r'\bLCT\b', 'L.C.T.'), (r'\bKTX\b', 'K.T.X.'), (r'\bLED\b', 'L.E.D.'),
    (r'\b1203\b', 'Twelve oh three'), (r'\b502\b', 'Five oh two'), (r'\bTaipei 101\b', 'Taipei one oh one'), (r'\bMerdeka 118\b', 'Merdeka one eighteen'),
    (r'\b119\b', 'one one nine'), (r'\b1885\b', 'eighteen eighty-five'), (r'\b1969\b', 'nineteen sixty-nine'),
]


AGES, YEARS = ['', '열', '스물'], ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉']
# 한국어: 숫자는 읽는 그대로 적어 준다
SAY_KO = [(r'일일구에 전화해', '일, 일, 구에 전화해'), (r'일일이에 전화해', '일, 일, 이에 전화해'),   # 119와 112는 또박또박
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


def pitch_off(a, ref, top=1.44):
    """0이면 괜찮음. 기준 음성의 높이(ref)에서 허용 범위를 얼마나 벗어났는지. 묻는 말은 끝이 올라가므로 구간은 넉넉하게 본다"""
    mid, parts = pitches(a)
    if not mid:
        return 0        # "Shh!"처럼 울림이 없는 소리
    over = lambda x, lo, hi: max(0, lo - x / ref, x / ref - hi)
    if len(a) <= SR * 1.5:
        # 짧은 말은 높이가 넓게 움직인다. 1초가 넘으면 중간에 확 꺼지는지도 본다
        return over(mid, .66, top) + (over(min(parts), .5, 9) + max(0, max(parts) / min(parts) - 2.1) if len(a) > SR and parts else 0)
    parts = parts or [mid]
    return over(mid, .71, 1.3) + over(min(parts), .545, 9) + over(max(parts), 0, 1.51) + max(0, max(parts) / min(parts) - 1.95)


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
        if who not in self.prompts:
            self.prompts[who] = self.m.create_voice_clone_prompt(ref_audio=str(HERE / f'ref/{who}.wav'), ref_text=REF_TEXT)
        p = self.prompts[who]
        self.ref_len = int(p[0].ref_code.shape[0])
        torch.manual_seed(seed)
        longest = max(len(said(t)) for t in texts)
        wavs, sr = self.m.generate_voice_clone(text=[said(t) for t in texts], language=['English'] * len(texts),
                                               voice_clone_prompt=p, max_new_tokens=30 + longest * 2, temperature=TEMP, subtalker_temperature=TEMP)
        assert sr == SR
        return wavs


class KoreanRecorder:
    """한국어 친구. 샘플을 만든 VoiceDesign 모델에게 샘플의 소리를 앞말로 주고, 이어서 말하게 한다.
    VoiceDesign만 쓰면 문장마다 다른 사람이 되고, Base 모델로 따라 읽히면 낮고 밋밋해져서 사용자가 거절했다 (2027-01-01)"""
    def __init__(self):
        from qwen_tts import Qwen3TTSModel
        self.g = Qwen3TTSModel.from_pretrained(DESIGN, device_map='cpu', dtype=torch.bfloat16)
        self.g.model.generate_speaker_prompt = lambda p: [None] * len(p['ref_code'])      # 이 모델에는 목소리 벡터가 없다
        self.refs = {}

    @torch.no_grad()
    def record(self, who, texts, seed):
        g, m, n = self.g, self.g.model, len(texts)
        if who not in self.refs:
            a, sr = sf.read(HERE / f'ref/{who}.wav', dtype='float32')
            self.refs[who] = m.speech_tokenizer.encode([a], sr=sr).audio_codes[0], g._tokenize_texts([g._build_ref_text(REF_KO)])[0]
        code, ref_id = self.refs[who]
        torch.manual_seed(seed)
        style = g._tokenize_texts([g._build_instruct_text(STYLE_KO)])[0]
        out, _ = m.generate(input_ids=g._tokenize_texts([g._build_assistant_text(said(t)) for t in texts]), instruct_ids=[style] * n, languages=['Korean'] * n,
                            voice_clone_prompt=dict(ref_code=[code] * n, ref_spk_embedding=[None] * n, x_vector_only_mode=[False] * n, icl_mode=[True] * n),
                            ref_ids=[ref_id] * n, non_streaming_mode=False,
                            **g._merge_generate_kwargs(max_new_tokens=15 + max(len(said(t)) for t in texts) * 3, temperature=.7, subtalker_temperature=.7))
        # 바로 앞 8프레임(0.6초)만 문맥으로 붙여 소리로 풀고, 그만큼 잘라 낸다
        wavs, sr = m.speech_tokenizer.decode([{'audio_codes': torch.cat([code[-8:].to(c.device), c])} for c in out])
        assert sr == SR
        return [w[8 * 1920:] for w in wavs]


ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = '- - twenty thirty forty fifty sixty seventy eighty ninety'.split()


def num(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + (ONES[n % 10] if n % 10 else '')
    if n < 1000: return ONES[n // 100] + 'hundred' + (num(n % 100) if n % 100 else '')
    return num(n // 1000) + 'thousand' + (num(n % 1000) if n % 1000 else '')


NUMBERS = {num(n) for n in range(100)}


def spell(t):
    """받아쓰기가 기호로 적은 셈을 낱말로: 6 ÷ 2 = 3 → 6 divided by 2 is 3"""
    for mark, word in (('[x×*]', 'times'), ('[-–−]', 'minus'), ('[÷/]', 'divided by')):
        t = re.sub(r'(?<=\d) ?' + mark + r' ?(?=\d)', f' {word} ', t)
    return t.replace('+', ' plus ').replace('=', ' is ')


def letters(t):
    """받아쓴 글과 비교할 때 쓰는 꼴: 소문자 글자만, 숫자는 낱말로. 한국어는 자모로 푼다"""
    if re.search('[가-힣]', t) or korean(t) and not re.search('[÷+=]', t):
        return re.sub('[^ᄀ-ᇿ]', '', unicodedata.normalize('NFD', said(t)))
    t = re.sub(r'(?<=\d),(?=\d)', '', t.lower())
    t = spell(t)
    t = re.sub(r'\d+', lambda m: num(int(m[0])) if int(m[0]) < 10 ** 6 else m[0], t)
    return re.sub(r'[^a-z]', '', t)


PLACE = re.compile(r'수도는|국기야|\b(capital|flag) of\b')     # 나라와 수도 이름은 아이가 그대로 배우므로 더 엄하게 본다
MATH = re.compile(r'\b(plus|minus|times|divided by)\b|더하기|빼기|곱하기|나누기')


def maths(t):
    """셈 문장에서 수와 셈만 차례로 뽑는다. 하나라도 다르면 아이가 잘못 배운다"""
    t = re.sub(r'\d+', lambda m: f' {num(int(m[0]))} ', spell(t.lower()))
    t = re.sub(rf"\b({'|'.join(TENS[2:])})[- ]({'|'.join(ONES[1:10])})\b", r'\1\2', t)      # twenty-four → twentyfour
    same = {'to': 'two', 'too': 'two', 'for': 'four', 'won': 'one', 'ate': 'eight', 'tin': 'ten'}
    return [w for w in (same.get(w, w) for w in re.findall(r'[a-z]+', t)) if w in NUMBERS or w in ('plus', 'minus', 'times', 'divided')]


def places(t):
    """나라와 수도 이름. 긴 문장에서는 이름 하나를 잘못 읽어도 점수가 높아서 따로 견준다"""
    return re.findall(r'\b(?:of|is) (?:the )?([A-Z][A-Za-z ]*?)(?= is |[!?])', t)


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

    def nearest(self, wav, text):
        """한국어 셈 문장: "육 빼기 일"을 "600일"로 적는 일이 많아 글로는 견줄 수 없다. 수나 셈을 하나씩 바꾼 문장들과 소리를 견주어 가장 가까운 것을 돌려준다"""
        import ctranslate2
        from faster_whisper.tokenizer import Tokenizer
        from faster_whisper.audio import pad_or_trim
        D = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구']
        name = lambda n: (D[n // 10] if n > 19 else '') + ('십' if n > 9 else '') + D[n % 10]
        value = {name(n): n for n in range(1, 100)}
        near = lambda w: [name(n) for n in range(1, 100) if n != value[w] and (n // 10 == value[w] // 10 or n % 10 == value[w] % 10)]   # 한 자리만 다른 수
        a, op, rest = text.split(' ', 2)
        b, tail = re.match(r'(.+?)([은는].*)', rest).groups()
        out = re.fullmatch(r'([은는]) (.+)!', tail)
        join = lambda a, op, b, c: f'{a} {op} {b}' + ((('은' if (ord(b[-1]) - 0xac00) % 28 else '는') + f' {c}!') if out else ('은' if (ord(b[-1]) - 0xac00) % 28 else '는') + tail[1:])
        c = out and out[2]
        alt = [text] + [join(x, op, b, c) for x in near(a)] + [join(a, op, x, c) for x in near(b)] + [join(a, x, b, c) for x in ('더하기', '빼기', '곱하기', '나누기') if x != op]
        alt += [join(a, op, b, x) for x in near(c)] if out else []
        x = librosa.resample(wav, orig_sr=SR, target_sr=16000)
        f = self.w.feature_extractor(np.pad(x, 4000))
        enc = self.w.encode(pad_or_trim(f))
        tok = Tokenizer(self.w.hf_tokenizer, True, task='transcribe', language='ko')
        ids = [tok.encode(t) for t in alt]
        e = np.asarray(enc)
        res = [self.w.model.align(ctranslate2.StorageView.from_array(np.ascontiguousarray(np.repeat(e, len(g), 0))), tok.sot_sequence, g, [f.shape[-1]] * len(g)) for g in (ids[i:i + 12] for i in range(0, len(ids), 12))]
        score = [np.log(np.maximum(r.text_token_probs, 1e-9)).sum() for g in res for r in g]
        return alt[int(np.argmax(score))]

    def one(self, wav, text):
        """0~1. 받아쓴 글이 문장과 얼마나 같은지"""
        heard = self.hear(wav)
        if self.ko and MATH.search(text):
            # "20배기 10은 10"처럼 셈 이름의 철자만 틀리고 수가 모두 맞으면 맞게 읽은 것
            plain = re.sub(r'(?<=\d) ?[배빼] ?기', ' 빼기', heard)
            b = text if letters(heard) == letters(text) or letters(plain) == letters(text) else self.nearest(wav, text)
            return (1, heard) if b == text else (0, f'{heard} → {b}')
        if MATH.search(text) and maths(heard) != maths(text):
            return 0, heard
        like = lambda a, b: difflib.SequenceMatcher(None, a, b, autojunk=False).ratio()
        if self.ko:
            return like(letters(heard), letters(text)), heard
        if PLACE.search(text):
            def near(name):
                if letters(name) in letters(heard):
                    return 1
                a, b = self.sound(said(name)), self.sound(heard)
                return max(like(a, b[i:i + n]) for n in range(max(1, len(a) - 1), len(a) + 2) for i in range(max(1, len(b) - n + 1)))
            worst = min(map(near, places(text)), default=1)
            if worst < .8:
                return worst * .9, heard
        return max(max(like(letters(heard), letters(t)) for t in (text, said(text))), like(self.sound(heard), self.sound(said(text)))), heard

    def scores(self, items):
        """[(문장, 소리)] → [(점수, 받아쓴 글)]. 25초쯤씩 이어 붙여 한꺼번에 받아쓰고, 어긋난 것만 하나씩 다시 듣는다"""
        out, groups, sec = [None] * len(items), [[]], 0
        for i, (t, w) in enumerate(items):
            n = len(w) / SR
            if n > 1.6 + len(t) * (.3 if self.ko else .13) or n < .15 + len(t) * (.06 if self.ko else .025):
                out[i] = (0, f'({n:.1f}초)')
                continue
            if MATH.search(t) or not self.ko and PLACE.search(t):
                out[i] = self.one(w, t)     # 셈과 나라 이름은 하나씩 따로 듣는다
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


def save(a, path, rate='40k'):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', rate, str(path)], input=a.tobytes(), check=True)


def remake(who, want):
    """한국어 친구: 원본(CACHE/master)으로 게임에 쓸 mp3를 만든다. 셈 문장은 점검을 통과한 것만 쓴다"""
    good = {x['text'] for x in map(json.loads, (CACHE / f'{who}.jsonl').read_text().splitlines()) if x['score'] >= .85}
    want = {h: t for h, t in want.items() if not MATH.search(t) or t in good}
    d = OUT / who
    d.mkdir(parents=True, exist_ok=True)
    have = [p for p in (CACHE / 'master' / who).glob('*.mp3') if p.stem in want]
    with ThreadPoolExecutor(4) as ex:
        list(ex.map(lambda p: save(load(p), d / p.name), have))
    for old in d.glob('*.mp3'):
        if old.stem not in want:
            old.unlink()
    write_list()
    print(f'[{who}] 원본 {len(have)}개로 mp3를 만듦', flush=True)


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
    ap.add_argument('--make', action='store_true', help='녹음하지 않고, 한국어 원본(CACHE/master)으로 게임에 쓸 mp3만 만든다')
    a = ap.parse_args()
    t0 = time.time()
    CACHE.mkdir(parents=True, exist_ok=True)
    lines = json.loads((HERE / 'lines.json').read_text())
    lines_ko = json.loads((HERE / 'lines_ko.json').read_text())
    rec = chk = None
    for who in a.who or VOICES:
        d = CACHE / 'master' / who if who in KO else OUT / who      # 한국어는 원본을 따로 두고 --make로 mp3를 만든다
        d.mkdir(parents=True, exist_ok=True)
        want = {fnv(t): t for t in (lines_ko[who] if who in KO else lines['friend'] + lines['own'].get(who, []))}
        if a.make:
            remake(who, want)
            continue
        if chk and chk.ko != (who in KO):
            rec = chk = None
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
            old = {t: k for t, k in old.items() if (k[0] < 1 or k[1] < -.02 or (PLACE.search(t) and k[2] < .98)) and n[t] < TRIES and fnv(t) in want}
        todo = sorted((t for h, t in want.items() if (not (d / f'{h}.mp3').exists() or old_off.get(t) or t in old) and (not only or t in only)), key=len)
        print(f'[{who}] {len(want)}개 중 {len(todo)}개 새로 녹음', flush=True)
        # 긴 문장을 48개씩 묶으면 메모리(16GB)가 모자란다. 한국어는 글자마다 소리가 길다
        n48 = sum(len(t) < (13 if who in KO else 42) for t in todo)
        for i, size in [(i, BATCH) for i in range(0, n48, BATCH)] + [(i, 24) for i in range(-(-n48 // BATCH) * BATCH, len(todo), 24)]:
            if time.time() - t0 > a.minutes * 60:
                write_list()
                raise SystemExit(3)   # 시간이 되어 멈춤. 다시 돌리면 이어서 한다
            rec, chk = rec or (KoreanRecorder() if who in KO else Recorder()), chk or Checker(who in KO)
            left, best = todo[i:i + size], {}
            for k in range(1 if who in KO else TRIES):
                wavs = [tidy(np.asarray(w, np.float32)) for w in rec.record(who, left, 1 + k + (int(time.time()) if a.again else 0))]
                marks = chk.scores(list(zip(left, wavs)))
                for t, w, (s, heard) in zip(left, wavs, marks):
                    off = pitch_off(w, ref, 1.65 if who in KO else 1.44)      # 미미는 샘플에서도 짧게 외치는 말이 높다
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
                        save(w, d / f'{fnv(t)}.mp3', '128k' if who in KO else '40k')
                    f.write(json.dumps({'text': t, 'score': round(s, 2), 'heard': heard, 'sec': round(len(w) / SR, 2), 'off': round(-rank[1], 2)}) + '\n')
            print(f'[{who}] {min(i + size, len(todo))}/{len(todo)}  {time.time() - t0:.0f}초  다시 들어 볼 것 {left}', flush=True)
    write_list()
    print('끝', flush=True)


if __name__ == '__main__':
    main()
