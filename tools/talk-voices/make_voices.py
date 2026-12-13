"""lines.json의 문장을 Kokoro TTS로 녹음해서 games/talk/voice/<목소리>/<해시>.mp3로 저장한다

- 이미 있는 파일은 건너뛰고, 목록에서 빠진 문장의 파일은 지운다 (문장을 조금 고친 뒤 다시 돌리면 바뀐 것만 만든다)
- 끝나면 games/talk/voice/list.json에 목소리별 해시 목록을 쓴다. 게임은 이 목록에 있는 문장만 녹음으로 읽는다
- 어른 목소리를 아이 목소리로 바꾼다: 음색(포먼트)은 formant배, 음높이는 pitch배로 올린다 (ffmpeg rubberband)

준비 (한 번만, Python 3.12 가상 환경. kokoro-onnx는 아직 3.13+를 지원하지 않음):
  pip install uv && uv venv -p 3.12 ~/tts && VIRTUAL_ENV=~/tts uv pip install kokoro-onnx soundfile imageio-ffmpeg numpy
  모델: https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0 의
        kokoro-v1.0.onnx, voices-v1.0.bin 을 받아서 KOKORO_DIR(기본 ~/kokoro)에 둔다
실행: ~/tts/bin/python tools/talk-voices/make_voices.py   (2코어에서 클립 1,000개에 20분쯤)
"""
import json
import os
import pathlib
import subprocess
import sys
import tempfile
import time

import imageio_ffmpeg
import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = ROOT / 'games/talk/voice'
LINES = pathlib.Path(__file__).resolve().parent / 'lines.json'
MODEL = pathlib.Path(os.environ.get('KOKORO_DIR', pathlib.Path.home() / 'kokoro'))
FF = imageio_ffmpeg.get_ffmpeg_exe()

# 목소리: Kokoro 목소리(섞기 가능), 음높이 배율, 음색 배율, 어떤 문장 목록을 읽을지
#  - dog (버디, 남자아이): 여자 목소리 af_heart에 남자 목소리 am_puck을 35% 섞어 소년 느낌. 기본 음높이 약 174Hz → 245Hz
#  - squirrel (너티, 여자아이): af_bella. 약 209Hz → 290Hz, 음색을 더 밝게
#  - kid (아이가 누른 예시 답 읽기): af_sarah. 약 202Hz → 270Hz
VOICES = {
    'dog': {'mix': {'af_heart': .65, 'am_puck': .35}, 'pitch': 1.41, 'formant': 1.08, 'lines': 'friend'},
    'squirrel': {'mix': {'af_bella': 1}, 'pitch': 1.39, 'formant': 1.15, 'lines': 'friend'},
    'kid': {'mix': {'af_sarah': 1}, 'pitch': 1.34, 'formant': 1.12, 'lines': 'kid'},
}


def fnv(s):
    """게임의 fnv()와 같은 32비트 FNV-1a 해시 (문장은 ASCII만 남겨서 온다)"""
    h = 0x811c9dc5
    for ch in s:
        h ^= ord(ch)
        h = (h * 0x01000193) & 0xffffffff
    return f'{h:08x}'


def tidy(a, sr):
    """앞뒤 조용한 부분을 잘라 40ms만 남기고, 소리 크기를 고르게 맞춘다"""
    loud = np.where(np.abs(a) > 0.01)[0]
    if len(loud):
        pad = int(sr * .04)
        a = a[max(0, loud[0] - pad): loud[-1] + pad]
    rms = np.sqrt(np.mean(a ** 2)) or 1
    a = a * (10 ** (-19 / 20) / rms)
    peak = np.max(np.abs(a)) or 1
    if peak > .95:
        a = a * (.95 / peak)
    return a.astype(np.float32)


def render(k, style, v, text, path, tmp):
    a, sr = k.create(text, voice=style, speed=1, lang='en-us')
    sf.write(tmp, tidy(a, sr), sr)
    f, p = v['formant'], v['pitch']
    af = f'asetrate={int(sr * f)},aresample={sr},rubberband=pitch={p / f:.4f}:tempo={1 / f:.4f}:formant=preserved'
    subprocess.run([FF, '-v', 'error', '-y', '-i', tmp, '-af', af, '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '40k', str(path)], check=True)


def write_list():
    data = {who: sorted(p.stem for p in (OUT / who).glob('*.mp3')) for who in VOICES if (OUT / who).is_dir()}
    (OUT / 'list.json').write_text(json.dumps(data, separators=(',', ':')))


def main():
    lines = json.loads(LINES.read_text())
    k = Kokoro(str(MODEL / 'kokoro-v1.0.onnx'), str(MODEL / 'voices-v1.0.bin'))
    only = sys.argv[1:] or list(VOICES)
    tmp = tempfile.mktemp(suffix='.wav')
    for who in only:
        v = VOICES[who]
        style = sum(k.get_voice_style(n) * w for n, w in v['mix'].items())
        d = OUT / who
        d.mkdir(parents=True, exist_ok=True)
        want = {fnv(t): t for t in lines[v['lines']]}
        for old in d.glob('*.mp3'):
            if old.stem not in want:
                old.unlink()
        todo = [(h, t) for h, t in want.items() if not (d / f'{h}.mp3').exists()]
        print(f'[{who}] {len(want)}개 중 {len(todo)}개 새로 녹음', flush=True)
        t0 = time.time()
        for i, (h, t) in enumerate(todo, 1):
            render(k, style, v, t, d / f'{h}.mp3', tmp)
            if i % 50 == 0 or i == len(todo):
                write_list()
                print(f'[{who}] {i}/{len(todo)}  {time.time() - t0:.0f}초', flush=True)
    write_list()
    print('끝', flush=True)


if __name__ == '__main__':
    main()
