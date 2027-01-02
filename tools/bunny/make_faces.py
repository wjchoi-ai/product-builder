"""토끼 스도쿠의 얼굴 그림을 만든다: 영어 대화 친구의 그림 층에서 머리를 가져오고 귀를 위로 세운다.
저장소 맨 위에서 python3 tools/bunny/make_faces.py (Pillow, numpy, scipy 필요)
-> games/bunny/img/<친구>-face.webp (눈을 뜬 얼굴), <친구>-joy.webp (웃는 얼굴)"""
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

SRC, OUT, SIZE = 'games/talk/img/', 'games/bunny/img/', 220
# head 등: 영어 대화 BUNNY의 box(x, y, 너비, 높이). pivot: 귀가 달린 곳, turn: 세우는 각도, move: 귀를 옮기는 거리(머리 너비 364 기준)
CFG = {
    'tori': dict(head=(377, 2, 364, 353), mouth=(486, 300, 141, 81), ears=[(2, 122, 450, 512), (695, 118, 398, 502)], eyes=[(437.7, 178.7), (662.8, 178.8)], eye=1,
                 pivot=[(421, 189), (711, 189)], turn=(-118, 118), move=[(64, -50), (-64, -50)], ear=.56),
    'tohee': dict(head=(342, 2, 404, 420), mouth=(470, 337, 141, 112), ears=[(2, 159, 389, 519), (705, 142, 383, 514)], eyes=[(428.1, 189.2), (649.5, 189.2)], eye=1.1,
                  pivot=[(373, 205), (728, 195)], turn=(-135, 135), move=[(70, -60), (-70, -60)], ear=.6),
    'mimi': dict(head=(103, 1, 274, 310), mouth=(200, 230, 71, 97), ears=[(2, 42, 158, 518), (328, 61, 190, 455)], eyes=[(146.9, 148.3), (316.0, 148.5)], eye=.75,
                 pivot=[(138.3, 73.8), (366.4, 99.2)], turn=(-163, 152), move=[(44, 12), (-62, -16)], ear=.55),
}


def biggest(im):
    """귀 그림 층에 함께 잘려 나온 조각을 버리고 가장 큰 덩어리만 남긴다"""
    a = np.array(im)
    lab, n = ndimage.label(ndimage.binary_opening(a[..., 3] > 90, iterations=5))
    big = lab == 1 + np.argmax(ndimage.sum_labels(np.ones_like(lab), lab, range(1, n + 1)))
    a[..., 3] = np.where(ndimage.binary_dilation(big, iterations=7), a[..., 3], 0)
    return Image.fromarray(a)


def face(name, joy):
    c = CFG[name]
    hx, hy, hw, hh = c['head']
    sc, pad = hw / 364, 700
    size = (hw + 2 * pad, hh + 2 * pad)
    at = lambda x, y: (x - hx + pad, y - hy + pad)

    def layer(key, box):
        t = Image.new('RGBA', size)
        t.paste(Image.open(f'{SRC}{name}-{key}.webp').convert('RGBA').resize(box[2:], Image.LANCZOS), tuple(map(round, at(*box[:2]))))
        return t

    im = Image.new('RGBA', size)
    for i, key in enumerate(('earl', 'earr')):
        px, py = at(*c['pivot'][i])
        s, (mx, my) = c['ear'], (v * sc for v in c['move'][i])
        t = biggest(layer(key, c['ears'][i])).rotate(c['turn'][i], Image.BICUBIC, center=(px, py))
        t = t.transform(size, Image.AFFINE, (1 / s, 0, px - (px + mx) / s, 0, 1 / s, py - (py + my) / s), Image.BICUBIC)
        im = Image.alpha_composite(im, t)
    im = Image.alpha_composite(im, layer('head', c['head']))
    box = im.getbbox()
    if joy:
        im = Image.alpha_composite(im, layer('mouth2', c['mouth']))
    d, e = ImageDraw.Draw(im), c['eye'] * 1.8   # 작게 보여도 눈이 보이게 원래보다 크게 그린다
    for p in c['eyes']:
        x, y = at(*p)
        if joy:
            d.arc((x - 17 * e, y - 10 * e, x + 17 * e, y + 24 * e), 195, 345, fill='#1c151c', width=round(8 * e))
        else:
            d.ellipse((x - 14.5 * e, y - 14.5 * e, x + 14.5 * e, y + 14.5 * e), fill='#141016')
            d.ellipse((x - 9.5 * e, y - 10 * e, x, y - 1.3 * e), fill='#fff')
    # 두 표정이 같은 자리에 오도록 눈 뜬 얼굴의 크기로 정사각형을 잡는다 (아래는 벌린 입만큼 여유)
    x0, y0, x1, y1 = box
    y1 += round(30 * sc)
    side = max(x1 - x0, y1 - y0)
    cx = (x0 + x1) / 2
    return im.crop((round(cx - side / 2), y1 - side, round(cx + side / 2), y1)).resize((SIZE, SIZE), Image.LANCZOS)


if __name__ == '__main__':
    for name in CFG:
        for joy, tag in ((0, 'face'), (1, 'joy')):
            face(name, joy).save(f'{OUT}{name}-{tag}.webp', quality=86, method=6)
