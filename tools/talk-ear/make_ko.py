"""한국어 듣기 모델(SenseVoice Small)을 게임에서 쓸 파일로 만든다 → games/talk/ear/ko2/

받을 것: https://huggingface.co/csukuangfj/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-2024-07-17 의 model.int8.onnx, tokens.txt
실행: pip install onnx numpy && python3 make_ko.py <받은 폴더>
하는 일: 1) 한글·숫자·문장 부호가 아닌 글자 조각(중국어, 일본어, 영어)을 뺀다
         2) gzip으로 줄인다 (값은 그대로라 정확도가 같다)  3) 배포 서버의 파일 크기 제한 때문에 20MB씩 나눈다
"""
import gzip, json, re, sys
from pathlib import Path
import numpy as np, onnx
from onnx import numpy_helper as H

src, out = Path(sys.argv[1]), Path(__file__).resolve().parents[2] / 'games/talk/ear/ko2'
out.mkdir(parents=True, exist_ok=True)
for f in out.iterdir(): f.unlink()
m = onnx.load(src / 'model.int8.onnx')
meta = {p.key: p.value for p in m.metadata_props}
tokens = [l.rstrip('\n').rsplit(' ', 1)[0] for l in open(src / 'tokens.txt', encoding='utf8')]
keep = [0] + [i for i, t in enumerate(tokens) if i and re.fullmatch(r'▁?[가-힣]+|▁|▁?[0-9]|[.,?!]', t)]
for i in m.graph.initializer:
    a = H.to_array(i)
    if a.ndim and a.shape[-1] == len(tokens): i.CopyFrom(H.from_array(np.ascontiguousarray(a[..., keep]), i.name))
m.graph.output[0].type.tensor_type.shape.dim[2].dim_value = len(keep)
raw = m.SerializeToString()
packed = gzip.compress(raw, 9, mtime=0)
parts = [packed[i:i + 20_000_000] for i in range(0, len(packed), 20_000_000)]
for n, p in enumerate(parts): (out / f'net.{n}.bin').write_bytes(p)
nums = lambda k: [float(x) for x in meta[k].split(',')]
json.dump({'words': [''] + [tokens[i] for i in keep[1:]], 'mean': nums('neg_mean'), 'scale': nums('inv_stddev'), 'lang': int(meta['lang_ko']), 'norm': int(meta['without_itn']),
           'size': len(raw), 'parts': len(parts), 'packed': len(packed)}, open(out / 'info.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('조각', len(keep), '개, 원래', len(raw), '→', len(packed), '바이트,', len(parts), '파일')
