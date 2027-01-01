"""테니스 3D 영상 설명 음성 만들기 (Supertonic 3, OpenRAIL-M: 결과물은 'AI 음성'이라고 밝혀야 함)

준비: python3 -m venv /tmp/stv && /tmp/stv/bin/pip install supertonic
      모델은 https://huggingface.co/Supertone/supertonic-3 의 onnx/, voice_styles/ 를 MODEL_DIR에 받아 둠
실행: /tmp/stv/bin/python make_voice.py t2 t7 ...  (바뀐 문장만 새로 녹음, 목소리는 ST_VOICE=F1)
입력 lines_<레슨>.json: 장면마다 문장 목록(자막 subs와 같은 순서, 발음대로 적기: T → 티)
출력 tennis/video/voice/<레슨>/<장면>_<문장>.mp3 와 index.json(길이, 초)
"""
import json, os, subprocess, sys, tempfile

MODEL_DIR = os.environ.get('ST_MODEL', '/tmp/stm')
VOICE = os.environ.get('ST_VOICE', 'F1')
here = os.path.dirname(os.path.abspath(__file__))
_tts = None


def record(text, path):
    """문장 하나를 녹음해 앞뒤 무음을 자른 mp3로 저장하고 길이(초)를 돌려줌"""
    global _tts
    if _tts is None:
        from supertonic import TTS
        t = TTS(model_dir=MODEL_DIR, auto_download=False)
        _tts = (t, t.get_voice_style(VOICE))
    t, st = _tts
    wav, _ = t.synthesize(text, voice_style=st, lang='ko', speed=1.1, total_steps=10, silence_duration=0.1)
    with tempfile.NamedTemporaryFile(suffix='.wav') as tmp:
        t.save_audio(wav, tmp.name)
        trim = 'silenceremove=start_periods=1:start_threshold=-45dB,areverse'
        subprocess.run(['ffmpeg', '-v', 'quiet', '-y', '-i', tmp.name, '-af', f'{trim},{trim}', '-ac', '1', '-ar', '24000', '-b:a', '40k', path], check=True)
    return round(float(subprocess.run(['ffprobe', '-v', 'quiet', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout), 2)


def build(lid):
    out = os.path.join(here, '..', '..', 'tennis', 'video', 'voice', lid)
    os.makedirs(out, exist_ok=True)
    ixp = os.path.join(out, 'index.json')
    old = json.load(open(ixp)) if os.path.exists(ixp) else {}
    # 같은 문장은 전에 녹음한 소리를 그대로 씀(자리만 바뀌어도)
    keep = {}
    if old.get('voice') == VOICE:
        keep = {text: (open(os.path.join(out, f), 'rb').read(), d) for row in old['scenes'] for f, d, text in row}
    index = dict(old, voice=VOICE, model='Supertonic 3', scenes=[])   # intro(이런 상황 문장)는 그대로 남김
    used = set()
    for si, sc in enumerate(json.load(open(os.path.join(here, f'lines_{lid}.json')))):
        row = []
        for li, text in enumerate(sc):
            f = f'{si}_{li}.mp3'; path = os.path.join(out, f); used.add(f)
            if text in keep:
                data, d = keep[text]
                open(path, 'wb').write(data)
            else:
                d = record(text, path); print(lid, si, li, d, text, flush=True)
            row.append([f, d, text])
        index['scenes'].append(row)
    for row in old.get('scenes', []):
        for f, *_ in row:
            if f not in used: os.remove(os.path.join(out, f))
    json.dump(index, open(ixp, 'w'), ensure_ascii=False, indent=1)


for lesson in sys.argv[1:]:
    build(lesson)
