"""토리·토희·강이 사진 그림을 만드는 도구 → <OUT>/<이름>-<층>.webp

전신 사진(몸·귀)과 얼굴을 가까이 찍은 사진(정면 얼굴)을 합친다. 얼굴 아래쪽은 입이 벌어진 모습을
미리 만들어 두고(mouth1, mouth2) 게임에서 말할 때 번갈아 보여 준다.
사진 원본은 저장소에 넣지 않는다. 필요한 파일(SRC 폴더): body-<이름>.png(배경을 지운 전신, 1200폭 기준),
face-<이름>.png(얼굴 사진, 1500폭). 강이는 정면에 가까운 전신 사진 한 장(body-gangi.png)만 쓴다(build_one)
실행: SRC=<폴더> OUT=games/talk/img python3 tools/talk-bunny/make_photo.py   (opencv, numpy, pillow)
끝나면 그림 크기와 눈·귀 위치를 보여 준다 → index.html의 BUNNY에 넣는다
"""
import json
import os
import sys

import cv2
import numpy as np
from PIL import Image

SRC, OUT = os.environ['SRC'], os.environ['OUT']
CFG = {
    'tori': dict(
        offset=(61, 318),                       # body 그림이 1200폭 사진에서 놓인 자리
        head=[(218, 220), (233, 140), (285, 72), (360, 43), (430, 42), (500, 68), (548, 122), (571, 190), (563, 270), (530, 328), (500, 360), (450, 377), (385, 381), (320, 371), (264, 343), (230, 300), (216, 250)],
        eyes=((544, 816), (994, 834)), nose_bottom=(772, 1066), scale=.50, at=(620, 486),
        earl=[(470, 440), (505, 560), (470, 690), (330, 900), (150, 960), (40, 860), (90, 700), (300, 520)],
        earr=[(772, 440), (775, 600), (850, 790), (1010, 900), (1165, 960), (1175, 850), (1060, 640), (900, 480)],
        pivots=((480, 500), (770, 500)), patch=((764, 1170, 126, 122), (752, 1306))),
    'tohee': dict(
        offset=(49, 260),
        head=[(370, 32), (440, 48), (508, 93), (552, 162), (562, 230), (543, 300), (508, 350), (473, 388), (420, 417), (360, 425), (302, 408), (262, 370), (232, 320), (212, 260), (188, 210), (184, 155), (200, 112), (242, 78), (302, 48)],
        eyes=((524, 780), (944, 850)), nose_bottom=(690, 1094), scale=.52, at=(590, 446),
        earl=[(400, 400), (430, 520), (380, 640), (260, 850), (130, 920), (40, 860), (110, 660), (270, 460)],
        earr=[(770, 380), (775, 560), (840, 700), (1010, 860), (1130, 880), (1150, 780), (1060, 570), (900, 430)],
        pivots=((420, 440), (775, 430)), patch=None),
}
# 사진 한 장으로 만드는 친구
ONE = {
    'gangi': dict(
        head=[(147, 250), (134, 300), (140, 350), (155, 400), (165, 450), (173, 492), (205, 540), (225, 600), (245, 640), (262, 680), (285, 715), (320, 750), (355, 782), (400, 797), (440, 804), (480, 814), (520, 815), (560, 803), (600, 783), (640, 750), (665, 700), (685, 650), (695, 580), (698, 500), (694, 420), (694, 360), (694, 310), (692, 260), (692, 215), (665, 180), (625, 155), (605, 125), (560, 78), (500, 42), (430, 30), (370, 32), (310, 55), (255, 98), (210, 148), (178, 200)],
        earl=[(150, 230), (100, 300), (40, 400), (40, 560), (70, 680), (150, 740), (225, 740), (226, 660), (212, 590), (190, 535), (176, 495), (230, 420), (230, 300)],
        earr=[(680, 240), (620, 330), (620, 480), (630, 600), (685, 668), (730, 725), (800, 710), (830, 560), (820, 420), (770, 310), (730, 260)],
        pivots=((165, 300), (705, 300)),
        eyes=((212, 345, 40, 62), (650, 343, 26, 48)), fur=((330, 250), (585, 300)),   # 사진 속 눈(중심, 반지름)과 그 자리를 덮을 털
        eyes_to=((224, 345), (634, 345)),       # 새로 그릴 눈
        nose=(480, 585), nose_to=430, nose_bottom=686, scale=.72,
        fat=dict(top=690, tall=.8, x=436, at=[(690, 478, 1.25), (850, 505, 1.38), (1100, 555, 1.45), (1400, 580, 1.4), (1800, 583, 1.3)],
                 round=[(300, 640), (268, 700), (222, 755), (180, 815), (130, 880), (-60, 950), (-60, 1880), (1000, 1880), (1000, 900), (800, 850), (715, 790), (655, 745), (612, 700), (580, 640)])),   # 어깨선
}
rng = np.random.default_rng(3)


def noise(shape, size, amp):
    """부드러운 잡음 (털처럼 들쭉날쭉한 가장자리를 만든다)"""
    h, w = shape
    n = rng.normal(size=(int(h / size) + 3, int(w / size) + 3)).astype('float32')
    return cv2.resize(n, (w, h), interpolation=cv2.INTER_CUBIC) * amp


def even(rgb, a, color, light, size):
    """창가 쪽은 푸르고 반대쪽은 누런 사진 빛을 고르게 편다"""
    lab = cv2.cvtColor(np.clip(rgb / 255, 0, 1).astype('float32'), cv2.COLOR_BGR2LAB)
    m = (a > .9).astype('float32')
    w = cv2.GaussianBlur(m, (0, 0), size) + 1e-3
    for i, k in ((0, light), (1, color), (2, color)):
        low = cv2.GaussianBlur(lab[..., i] * m, (0, 0), size) / w
        lab[..., i] -= k * (low - lab[..., i][m > 0].mean())
    lab[..., 0] = np.where(lab[..., 0] > 82, 82 + 16 * np.tanh((lab[..., 0] - 82) / 16), lab[..., 0])   # 하얗게 날아가지 않게
    return cv2.cvtColor(lab, cv2.COLOR_LAB2BGR) * 255


def soft_mask(poly, shape, amp, soft, inset=0):
    p = np.array(poly, 'float32')
    # 꼭짓점 사이를 매끄럽게 잇는다
    q = np.concatenate([p, p, p])
    t = np.linspace(len(p), 2 * len(p), 500)
    k = np.floor(t).astype(int)
    f = (t - k)[:, None]
    a, b, c, d = q[k - 1], q[k], q[k + 1], q[(k + 2) % len(q)]
    curve = .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f**2 + (3 * b - a - 3 * c + d) * f**3)
    m = np.zeros(shape, 'uint8')
    cv2.fillPoly(m, [curve.astype('int32')], 255)
    dist = cv2.distanceTransform(m, cv2.DIST_L2, 5) - cv2.distanceTransform(255 - m, cv2.DIST_L2, 5)
    dist = dist - inset + noise(shape, 7, amp) + noise(shape, 4, amp * .3)
    return np.clip(dist / soft + .5, 0, 1).astype('float32')


def mouth(rgb, a, c, width, bend, opening):
    """입 아래쪽 털을 아래로 밀고, 벌어진 자리에 입속을 그린다"""
    h, w = a.shape
    yy, xx = np.mgrid[0:h, 0:w].astype('float32')
    u = np.clip((xx - c[0]) / width, -1, 1)
    rough = min(1, opening / 24)
    jag = rough * (noise((1, w), 9, 4.5) + noise((1, w), 4, 2))[0] * (1 - u[0] ** 2)
    jag2 = rough * (noise((1, w), 9, 4.5) + noise((1, w), 4, 2))[0] * (1 - u[0] ** 2)
    line = c[1] - bend * u * u
    d = opening * np.power(1 - u * u, .75)
    d = d.astype('float32')
    top, bot = line + jag, line + d + jag2
    # 턱은 d만큼 아래로 옮긴다
    low_rgb = cv2.remap(rgb, xx, yy - d, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    low_a = cv2.remap(a, xx, yy - d, cv2.INTER_LINEAR)
    # 입속: 위는 어둡고 아래에 펠트 혀
    t = np.clip((yy - line) / np.maximum(d, 1), 0, 1)[..., None]
    dark = np.array([40, 26, 52], 'float32') * (1 - t) + np.array([62, 44, 96], 'float32') * t   # BGR
    tong = np.exp(-(((xx - c[0]) / (width * .56)) ** 2 + ((yy - (c[1] + opening * 1.02)) / max(opening * .5, 1)) ** 2) ** 2)[..., None] * (opening > 15)
    inner = dark * (1 - tong) + np.array([128, 118, 196], 'float32') * tong
    inner += noise((h, w), 2, 4)[..., None]
    k_low = np.clip((yy - bot) / 2.5 + .5, 0, 1)[..., None]
    k_up = np.clip((top - yy) / 2.5 + .5, 0, 1)[..., None]
    side = (np.abs(xx - c[0]) >= width)[..., None]
    shade = 1 - .28 * np.exp(-np.clip(yy - bot, 0, None) / 7)[..., None] * (yy > bot)[..., None] * min(1, opening / 20)
    out = inner * (1 - k_low) + low_rgb * shade * k_low
    out = out * (1 - k_up) + rgb * k_up
    out = np.where(side, rgb, out)
    al = np.where(side[..., 0], a, np.maximum(np.where(yy < bot, np.maximum(a, (yy > line - 3) * (d > 3)), low_a), a * (yy < line)))
    return out, al


def split_ear(img, rest, poly, shape):
    """귀를 몸에서 나눈다 → (귀, 귀를 뺀 나머지)"""
    m = soft_mask(poly, shape, 3, 5)
    return (img, rest * m), rest * (1 - m)


def save(name, layers):
    """층마다 필요한 만큼만 잘라 저장한다 → (왼쪽 위, 크기, 층 자리)"""
    tot = np.max([v[1] for v in layers.values()], 0)
    ys, xs = np.where(tot > .05)
    x0, y0, x1, y1 = xs.min() - 2, ys.min() - 2, xs.max() + 3, ys.max() + 3
    boxes = {}
    for k, (r, al) in layers.items():
        ys, xs = np.where(al > .02)
        bx = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
        im = np.dstack([np.clip(r, 0, 255)[..., ::-1], np.clip(al, 0, 1) * 255]).astype('uint8')
        Image.fromarray(im, 'RGBA').crop(bx).save(f'{OUT}/{name}-{k}.webp', quality=84, method=5)
        boxes[k] = [int(bx[0] - x0), int(bx[1] - y0), int(bx[2] - bx[0]), int(bx[3] - bx[1])]
    return (x0, y0), [int(x1 - x0), int(y1 - y0)], boxes


def build_one(name):
    """정면에 가까운 전신 사진 한 장으로 만든다: 코를 가운데로 옮기고, 가려진 눈은 털로 덮어 새로 그린다"""
    c = ONE[name]
    b = cv2.imread(f'{SRC}/body-{name}.png', cv2.IMREAD_UNCHANGED).astype('float32')
    b = cv2.copyMakeBorder(b, 0, 60, 0, 60, cv2.BORDER_CONSTANT)   # 좌표는 그대로 두고 오른쪽·아래만 넓힌다
    a = b[..., 3] / 255
    shape = a.shape
    rgb = even(b[..., :3], a, .8, .6, 90)
    for (x, y, rx, ry), (sx, sy) in zip(c['eyes'], c['fur']):
        m = soft_mask([(x + rx * np.cos(t), y + ry * np.sin(t)) for t in np.linspace(0, 6.28, 12, endpoint=False)], shape, 4, 12)[..., None]
        rgb = rgb * (1 - m) + np.roll(rgb, (y - sy, x - sx), (0, 1)) * m

    # 얼굴 가운데만 옆으로 부드럽게 밀어 코를 가운데로 옮긴다
    yy, xx = np.mgrid[0:shape[0], 0:shape[1]].astype('float32')
    nx, ny = c['nose']
    to = c['nose_to']
    push = (nx - to) * np.exp(-((xx - to) / 145) ** 2 / 2 - ((yy - ny) / 170) ** 2 / 2)
    head = cv2.remap(rgb.astype('float32'), xx + push.astype('float32'), yy, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    ha = a * soft_mask(c['head'], shape, 3, 4)

    layers = {}
    (layers['earl'], rest), low = split_ear(rgb, a, c['earl'], shape), yy > 690
    layers['earr'], rest = split_ear(rgb, rest, c['earr'], shape)
    # 몸: 사진에서는 길고 말라 보여서, 목 아래를 옆으로 넓히고 키를 줄인다 (at: [사진 y, 몸 가운데 x, 넓히는 배율])
    f = c['fat']
    at = np.array(f['at'], 'float32')
    src_y = f['top'] + (yy - f['top']) / f['tall']
    mid, wide = (np.interp(src_y[:, 0], at[:, 0], at[:, i]).astype('float32')[:, None] for i in (1, 2))
    mid, wide = (cv2.GaussianBlur(v, (1, 241), 40, borderType=cv2.BORDER_REPLICATE).reshape(-1, 1) for v in (mid, wide))
    fat = lambda im: cv2.remap(im.astype('float32'), mid + (xx - f['x']) / wide, src_y, cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT)
    layers['body'] = (fat(rgb), np.clip(fat(rest * low), 0, 1) * soft_mask(f['round'], shape, 4, 5))
    s = c['scale']
    width = 125
    for i, op in enumerate((7, 36, 68)):
        r, al = mouth(head, ha.astype('float32'), (to, c['nose_bottom'] + 34), width, 30, op)
        if i:                                   # 입 둘레만 남긴다
            box = np.zeros(shape, 'float32')
            cv2.rectangle(box, (to - width - 6, c['nose_bottom'] - 4), (to + width + 6, 930), 1, -1)
            al = al * cv2.GaussianBlur(box, (0, 0), 1.6)
        layers[f'mouth{i}' if i else 'head'] = (r, al)
    # 머리 그림자를 몸과 귀에 드리운다
    sh = cv2.GaussianBlur(np.roll(layers['head'][1], 22, 0).astype('float32'), (0, 0), 18) * .34
    for k in ('body', 'earl', 'earr'):
        layers[k] = (layers[k][0] * (1 - sh[..., None]), layers[k][1])
    size = (round(shape[1] * s), round(shape[0] * s))
    fit = lambda im: cv2.resize(im.astype('float32'), size, interpolation=cv2.INTER_AREA)
    layers = {k: (fit(r) * 1.12, fit(al)) for k, (r, al) in layers.items()}
    (x0, y0), wh, boxes = save(name, layers)
    pos = lambda p: [round(p[0] * s - float(x0), 1), round(p[1] * s - float(y0), 1)]
    return dict(size=wh, eyes=[pos(p) for p in c['eyes_to']], pivots=[pos(p) for p in c['pivots']], box=boxes)


def build(name):
    c = CFG[name]
    H, W = 1600, 1200
    b = cv2.imread(f'{SRC}/body-{name}.png', cv2.IMREAD_UNCHANGED).astype('float32')
    full = np.zeros((H, W, 4), 'float32')
    ox, oy = c['offset']
    full[oy:oy + b.shape[0], ox:ox + b.shape[1]] = b
    if c['patch']:                              # 상표 꼬리표 자리를 가까운 털로 덮는다
        (x, y, w, h), (sx, sy) = c['patch']
        m = soft_mask([(x + w * .5 + w * .48 * np.cos(t), y + h * .5 + h * .48 * np.sin(t)) for t in np.linspace(0, 6.28, 12, endpoint=False)], (H, W), 5, 14)[..., None]
        moved = np.roll(full[..., :3], (y - sy, x - sx), (0, 1))
        full[..., :3] = full[..., :3] * (1 - m) + moved * m

    full[..., :3] = even(full[..., :3], full[..., 3] / 255, .75, .3, 90)

    # 얼굴: 두 눈이 수평이 되게 돌린다
    f = cv2.imread(f'{SRC}/face-{name}.png').astype('float32')
    e1, e2 = np.array(c['eyes'], 'float32')
    mid, ang = (e1 + e2) / 2, np.degrees(np.arctan2(e2[1] - e1[1], e2[0] - e1[0]))
    M = cv2.getRotationMatrix2D(tuple(map(float, mid)), float(ang), 1)
    a = soft_mask([(x * 2, y * 2 + 400) for x, y in c['head']], f.shape[:2], 6, 5, 5)
    f = cv2.warpAffine(f, M, (1500, 2000), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    a = cv2.warpAffine(a, M, (1500, 2000))
    pt = lambda p: M @ np.array([p[0], p[1], 1])
    e1, e2, nb = pt(e1), pt(e2), pt(c['nose_bottom'])

    f = even(f, a, .9, .45, 110)
    # 색을 전신 사진의 머리에 맞춘다
    ys, xs = np.where(a > .9)
    s = c['scale']
    cx, cy = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2
    A = np.array([[s, 0, c['at'][0] - cx * s], [0, s, c['at'][1] - cy * s]], 'float32')
    place = lambda im: cv2.warpAffine(im, A, (W, H), flags=cv2.INTER_AREA)
    small = place(a) > .9
    ref = full[small & (full[..., 3] > 250)][:, :3]
    gain = np.median(ref, 0) / np.median(f[a > .9], 0)
    f = np.clip(f * (gain * .75 + gain.mean() * .25), 0, 255)
    f = even(f, a, 0, 0, 5)

    layers = {}
    hrgb, ha = place(cv2.GaussianBlur(f, (0, 0), .6)), place(a)
    layers['head'] = (hrgb, ha)
    for i, op in enumerate((6, 32, 62)):
        r, al = mouth(f, a, (nb[0], nb[1] + 24), 104, 24, op)
        r, al = place(cv2.GaussianBlur(r.astype('float32'), (0, 0), .6)), place(al.astype('float32'))
        if i == 0:
            layers['head'] = (r, al)
        else:
            # 입 둘레만 남긴다
            box = np.zeros((H, W), 'float32')
            x, y = A @ np.array([nb[0], nb[1], 1])
            cv2.rectangle(box, (int(x - 68), int(y + 3)), (int(x + 68), int(y + 118)), 1, -1)
            layers[f'mouth{i}'] = (r, al * cv2.GaussianBlur(box, (0, 0), 1.2))

    # 귀를 몸에서 나눈다
    rest = full[..., 3] / 255
    for k in ('earl', 'earr'):
        m = soft_mask(c[k], (H, W), 3, 5)
        layers[k] = (full[..., :3], rest * m)
        # 귀가 흔들려도 틈이 보이지 않게, 자른 선에서 24칸 안쪽까지는 몸 층에도 털을 남긴다
        # (팔·몸과 맞닿은 곳만. 귀 끝까지 남기면 흔들릴 때 귀 테두리가 겹쳐 보인다)
        ring = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))
        near = cv2.dilate(cv2.morphologyEx((rest * (1 - m) > .5).astype('uint8'), cv2.MORPH_OPEN, ring(21)), ring(49)).astype('float32')
        near = cv2.GaussianBlur(near, (0, 0), 2)
        rest = rest * (near * (1 - soft_mask(c[k], (H, W), 3, 5, 24)) + (1 - near) * (1 - m))
    layers['body'] = (full[..., :3], rest)

    for k in layers:
        layers[k] = (layers[k][0] * 1.06, layers[k][1])
    # 머리 그림자를 몸과 귀에 드리운다
    sh = cv2.GaussianBlur(np.roll(layers['head'][1], 14, 0), (0, 0), 13) * .42
    for k in ('body', 'earl', 'earr'):
        layers[k] = (layers[k][0] * (1 - sh[..., None]), layers[k][1])

    (x0, y0), wh, boxes = save(name, layers)
    pos = lambda p: [round(float(v), 1) for v in (A @ np.array([p[0], p[1], 1])) - (x0, y0)]
    return dict(size=wh, eyes=[pos(e1), pos(e2)],
                pivots=[[int(p[0] - x0), int(p[1] - y0)] for p in c['pivots']], box=boxes)


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for n in sys.argv[1:] or [*CFG, *ONE]:
        print(n, json.dumps((build_one if n in ONE else build)(n)))
