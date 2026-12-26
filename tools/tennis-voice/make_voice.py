"""테니스 3D 영상 설명 음성 만들기 (Supertonic 3, OpenRAIL-M: 결과물은 'AI 음성'이라고 밝혀야 함)

준비: python3 -m venv /tmp/stv && /tmp/stv/bin/pip install supertonic
      모델은 https://huggingface.co/Supertone/supertonic-3 의 onnx/, voice_styles/ 를 MODEL_DIR에 받아 둠
실행: /tmp/stv/bin/python make_voice.py t2 [목소리=F1]
입력 lines_<레슨>.json: 장면마다 문장 목록(자막 subs와 같은 순서, 발음대로 적기: T → 티)
출력 tennis/video/voice/<레슨>/<장면>_<문장>.mp3 와 index.json(길이, 초)
"""
import json, os, subprocess, sys, tempfile
from supertonic import TTS

MODEL_DIR = os.environ.get('ST_MODEL', '/tmp/stm')
lid = sys.argv[1]; voice = sys.argv[2] if len(sys.argv) > 2 else 'F1'
here = os.path.dirname(os.path.abspath(__file__))
out = os.path.join(here, '..', '..', 'tennis', 'video', 'voice', lid)
os.makedirs(out, exist_ok=True)
lines = json.load(open(os.path.join(here, f'lines_{lid}.json')))
t = TTS(model_dir=MODEL_DIR, auto_download=False); st = t.get_voice_style(voice)
index = {'voice': voice, 'model': 'Supertonic 3', 'scenes': []}
for si, sc in enumerate(lines):
    row = []
    for li, text in enumerate(sc):
        wav, dur = t.synthesize(text, voice_style=st, lang='ko', speed=1.1, total_steps=10, silence_duration=0.1)
        with tempfile.NamedTemporaryFile(suffix='.wav') as tmp:
            t.save_audio(wav, tmp.name)
            f = f'{si}_{li}.mp3'
            subprocess.run(['ffmpeg', '-v', 'quiet', '-y', '-i', tmp.name, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse',
                            '-ac', '1', '-ar', '24000', '-b:a', '40k', os.path.join(out, f)], check=True)
        d = float(subprocess.run(['ffprobe', '-v', 'quiet', '-show_entries', 'format=duration', '-of', 'csv=p=0', os.path.join(out, f)], capture_output=True, text=True).stdout)
        row.append([f, round(d, 2), text]); print(si, li, round(d, 2), text, flush=True)
    index['scenes'].append(row)
json.dump(index, open(os.path.join(out, 'index.json'), 'w'), ensure_ascii=False, indent=1)
