// 방귀 소리. 대사 글에 💨를 넣으면 speak()가 그 자리에서 이 소리를 낸다 ("Uh-oh! 💨 Oops!")
// 녹음 파일 없이 코드로 만든다: 입술이 떨리듯 짧은 펄스를 잇따라 내고, 높이와 세기를 흔든다
// 아이폰에서도 목소리와 같은 길로 나오도록 wav로 만들어 재생 요소에 넣는다
window.TALK_TOOT = (() => {
  const RATE = 22050;
  // f: 높이(Hz)가 지나가는 길, sec: 길이, gaps: 끊기는 자리(0~1), wet: 떨림이 고르지 않은 정도
  const KINDS = [
    { f: [130, 105, 80], sec: .42, gaps: [], wet: .12 },                // 뿡
    { f: [95, 120, 90, 110, 70], sec: .95, gaps: [], wet: .28 },        // 부우욱
    { f: [210, 260, 380], sec: .5, gaps: [], wet: .08 },                // 삐익
    { f: [150, 130, 160, 120, 95], sec: .8, gaps: [.27, .56], wet: .15 } // 뽕 뽕 뿡
  ];
  function wave({ f, sec, gaps, wet }) {
    const n = Math.round(RATE * sec), out = new Float32Array(n);
    let phase = 0, jitter = 1, level = 1, low = 0, prev = 0;
    for (let i = 0; i < n; i++) {
      const at = i / n, p = at * (f.length - 1), k = Math.min(f.length - 2, Math.floor(p));
      phase += (f[k] + (f[k + 1] - f[k]) * (p - k)) * jitter / RATE;
      if (phase >= 1) { phase -= 1; jitter = 1 + (Math.random() - .5) * 2 * wet; level = .7 + Math.random() * .3; }
      const open = phase < .2 ? Math.sin(Math.PI * phase / .2) ** 2 : 0;   // 공기가 터져 나오는 짧은 순간
      const x = open * level * (.8 + (Math.random() - .5) * .3);
      low += (x - low) * .4;
      const edge = Math.min(1, at / .03, (1 - at) / .12);
      const gap = gaps.reduce((g, c) => g * Math.min(1, Math.max(0, (Math.abs(at - c) - .025) / .02)), 1);
      out[i] = (low - prev * .92) * edge * gap;   // 낮은 웅웅거림을 덜어 휴대폰 스피커에서도 들리게
      prev = low;
    }
    const peak = out.reduce((m, v) => Math.max(m, Math.abs(v)), 1e-6);
    return out.map(v => Math.tanh(v / peak * 2) * .6);
  }
  function wav(x) {
    const d = new DataView(new ArrayBuffer(44 + x.length * 2));
    const put = (at, s) => [...s].forEach((c, i) => d.setUint8(at + i, c.charCodeAt(0)));
    put(0, 'RIFF'); d.setUint32(4, 36 + x.length * 2, true); put(8, 'WAVEfmt '); d.setUint32(16, 16, true);
    d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, RATE, true); d.setUint32(28, RATE * 2, true);
    d.setUint16(32, 2, true); d.setUint16(34, 16, true); put(36, 'data'); d.setUint32(40, x.length * 2, true);
    x.forEach((v, i) => d.setInt16(44 + i * 2, v * 32767, true));
    return new Blob([d], { type: 'audio/wav' });
  }
  const made = [];
  // 아무 방귀 소리 하나의 주소. 한 번 만든 것은 다시 쓴다
  function url(kind = Math.floor(Math.random() * KINDS.length)) { return made[kind] ||= URL.createObjectURL(wav(wave(KINDS[kind]))); }
  return { url, count: KINDS.length };
})();
