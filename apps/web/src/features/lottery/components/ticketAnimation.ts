import type { Prize } from '../../../types/types';

export function mountTicket(
  canvas: HTMLCanvasElement,
  flash: HTMLCanvasElement,
  onOpen: () => Promise<Prize | undefined>,
  onReveal: (prize: Prize) => void,
) {
  const ctx = canvas.getContext('2d')!;
  const ink = '#111928',
    blue = '#00acca';
  function label(
    c: CanvasRenderingContext2D,
    s: string,
    x: number,
    y: number,
    font: string,
    color: string,
  ) {
    c.fillStyle = color;
    c.font = font;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(s, x, y, 470);
  }
  function sheet() {
    const el = document.createElement('canvas');
    el.width = 1040;
    el.height = 632;
    const c = el.getContext('2d')!;
    c.scale(2, 2);
    return c;
  }
  const front = sheet(),
    back = sheet(),
    pulp = sheet();
  const grain = document.createElement('canvas');
  grain.width = grain.height = 256;
  const g = grain.getContext('2d')!,
    pixels = g.createImageData(256, 256);
  for (let i = 0; i < pixels.data.length; i += 4) {
    pixels.data[i + 3] = Math.random() * 27;
    pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = Math.random() > 0.5 ? 255 : 0;
  }
  g.putImageData(pixels, 0, 0);
  const texture = ctx.createPattern(grain, 'repeat')!;
  pulp.fillStyle = '#d1c7b9';
  pulp.fillRect(0, 0, 520, 316);
  for (let i = 0; i < 18000; i++) {
    pulp.fillStyle = i % 2 ? '#60482b20' : '#fffaf42e';
    pulp.fillRect(Math.random() * 520, Math.random() * 316, Math.random() * 3, Math.random() * 1.4);
  }
  front.fillStyle = '#fffefd';
  front.fillRect(0, 0, 520, 316);
  front.fillStyle = blue;
  front.fill(new Path2D('M26 134 L71 158 L26 182 L33 158 Z'));
  front.save();
  front.translate(278, 88);
  front.transform(1, 0, -0.12, 1, 0, 0);
  front.font = '1000 70px Arial Black,Arial';
  front.textAlign = 'center';
  front.textBaseline = 'middle';
  front.lineWidth = 6;
  front.strokeStyle = ink;
  front.strokeText('KUZI', 3, 5);
  front.strokeText('KUZI', 0, 0);
  front.fillStyle = blue;
  front.fillText('KUZI', 0, 0);
  front.restore();
  label(front, '왼쪽 화살표를 잡고', 276, 160, '800 23px system-ui', ink);
  label(front, '오른쪽으로 천천히 뜯어주세요', 276, 194, '800 23px system-ui', ink);
  label(front, 'S N O W   •   2 0 2 6', 276, 253, 'bold 15px Arial', ink);
  front.fillStyle = texture;
  front.fillRect(0, 0, 520, 316);
  let prize: Prize | undefined;
  let p = 0,
    tilt = 0,
    busy = false,
    disposed = false;
  let drag: { x: number; y: number; id: number } | null = null;
  function printPrize() {
    back.fillStyle = '#dcf5fa';
    back.fillRect(0, 0, 520, 316);
    back.fillStyle = blue;
    back.fillRect(0, 0, 520, 57);
    back.fillStyle = ink;
    back.fillRect(0, 93, 520, 171);
    label(back, 'KUZI', 260, 32, '1000 26px Arial', ink);
    label(back, 'KUZI LOTTERY', 260, 76, 'bold 17px system-ui', '#09768b');
    label(back, prize?.grade ?? '', 108, 184, '1000 129px Arial', '#e3faff');
    if (prize) {
      label(back, '상', 186, 202, '900 54px system-ui', '#e3faff');
    }
    label(back, '축하합니다!', 349, 193, '900 41px system-ui', '#fff');
    label(back, prize?.name ?? '', 260, 288, '800 20px system-ui', ink);
    back.fillStyle = texture;
    back.fillRect(0, 0, 520, 316);
  }
  printPrize();
  function render(fade = 0) {
    const c = ctx,
      s = 1 - 0.18 * p;
    c.setTransform(2, 0, 0, 2, 0, 0);
    c.clearRect(0, 0, 1000, 760);
    c.translate(0, 130);
    c.translate(193 - 172 * p, 250 - 213 * s);
    c.scale(s, s);
    c.save();
    c.shadowColor = '#001c1c99';
    c.shadowBlur = 38;
    c.shadowOffsetY = 22;
    c.fillStyle = '#faf9f7';
    c.fillRect(0, 0, 614, 426);
    c.restore();
    c.fillStyle = texture;
    c.fillRect(0, 0, 614, 426);
    c.translate(47, 55);
    c.drawImage(pulp.canvas, 0, 0, 520, 316);
    c.save();
    c.lineWidth = 2;
    c.strokeStyle = '#b7b4af';
    c.setLineDash([12, 5]);
    c.strokeRect(0, 0, 520, 316);
    c.restore();
    const edge = 520 * p,
      r = Math.min(25, edge / Math.PI, 84 * (1 - p)),
      width = edge - Math.PI * r;
    c.save();
    c.transform(1, 0, tilt, 1, -158 * tilt, 0);
    c.save();
    c.beginPath();
    c.rect(edge, 0, 550, 316);
    c.clip();
    c.transform(1, 0, -tilt, 1, 158 * tilt, 0);
    c.drawImage(front.canvas, 0, 0, 520, 316);
    c.restore();
    if (width > 0) {
      c.save();
      c.shadowColor = '#15100844';
      c.shadowBlur = 12;
      c.shadowOffsetY = 7;
      c.drawImage(back.canvas, 2 * (520 - width), 0, 2 * width, 632, edge, 0, width, 316);
      c.restore();
    }
    if (r > 0) {
      for (let i = 0; i < 72; i++) {
        const a = (i * Math.PI) / 144,
          b = ((i + 1) * Math.PI) / 144;
        const x = edge - r * Math.sin(b),
          w = r * (Math.sin(b) - Math.sin(a)) + 0.55;
        c.drawImage(front.canvas, 2 * (edge - r * b), 0, 2 * r * (b - a), 632, x, 0, w, 316);
        c.drawImage(back.canvas, 2 * (520 - width - r * b), 0, 2 * r * (b - a), 632, x, 0, w, 316);
      }
    }
    if (p > 0) {
      const shade = c.createLinearGradient(edge - r - 1, 0, edge + 62, 0);
      shade.addColorStop(0, '#0008');
      shade.addColorStop(0.32, '#ffffff3b');
      shade.addColorStop(1, '#fff0');
      c.fillStyle = shade;
      c.fillRect(edge - r, 0, r + Math.min(width, 62), 316);
    }
    c.restore();
    lightOrigin = (193 - 172 * p + (47 + edge - r) * s) / 1000;
    lightAt(lightOrigin, fade);
  }
  let lightOrigin = 0,
    lightFrame = 0;
  const fx = flash.getContext('2d')!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function lightAt(origin: number, fade: number) {
    const W = innerWidth,
      H = innerHeight,
      dpr = Math.min(devicePixelRatio, 1.5);
    if (flash.width !== Math.round(W * dpr) || flash.height !== Math.round(H * dpr)) {
      flash.width = Math.round(W * dpr);
      flash.height = Math.round(H * dpr);
    }
    fx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fx.clearRect(0, 0, W, H);
    if (!p || fade >= 1 || reduced.matches) {
      return;
    }
    const box = canvas.getBoundingClientRect(),
      unit = box.width / 1000;
    const x = box.left + box.width * origin,
      y = box.top + box.height / 2;
    const gold = prize?.grade === 'A' || prize?.grade === 'B';
    const color = !prize ? '#e1e1e1' : gold ? '#ff9b16' : '#97bcf4',
      soft = !prize ? '#ffffff' : gold ? '#ffe399' : '#e4f3ff';
    const strength = Math.min(1, p * 6) * (1 - fade);
    const burst = Math.pow(Math.max(0, (p - 0.77) / 0.23), 2) * (1 - Math.min(1, fade * 1.65)) ** 2;
    const reach = Math.hypot(Math.max(x, W - x), Math.max(y, H - y));
    const size = reach / unit;
    fx.save();
    fx.globalAlpha = strength * 0.58 * (1 - burst);
    fx.fillStyle = '#040818';
    fx.fillRect(0, 0, W, H);
    fx.translate(x, y);
    fx.scale(unit, unit);
    function glow(
      dx: number,
      dy: number,
      rx: number,
      ry: number,
      hue: string,
      alpha: number,
      rotation = 0,
    ) {
      fx.save();
      fx.translate(dx, dy);
      fx.rotate(rotation);
      fx.scale(rx, ry);
      const g = fx.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, hue);
      g.addColorStop(0.32, hue + '85');
      g.addColorStop(0.68, hue + '22');
      g.addColorStop(1, hue + '00');
      fx.globalAlpha = alpha;
      fx.fillStyle = g;
      fx.fillRect(-1, -1, 2, 2);
      fx.restore();
    }
    const half = 158 * (1 - 0.18 * p);
    const left = 193 - 172 * p + 47 * (1 - 0.18 * p) - origin * 1000;
    if (left < 0 && fade < 0.5) {
      fx.save();
      fx.globalAlpha = Math.min(1, p * 18) * (1 - 2 * fade) ** 2;
      const surface = fx.createLinearGradient(left, 0, 0, 0);
      surface.addColorStop(0, soft);
      surface.addColorStop(0.52, !prize ? '#ffffff' : gold ? '#fff4bc' : '#f6fbff');
      surface.addColorStop(1, '#ffffff');
      fx.fillStyle = surface;
      fx.shadowColor = color;
      fx.shadowBlur = 32 * unit * dpr;
      fx.beginPath();
      fx.moveTo(left, -half);
      fx.lineTo(Math.max(left, -half * tilt), -half);
      fx.lineTo(Math.max(left, half * tilt), half);
      fx.lineTo(left, half);
      fx.closePath();
      fx.fill();
      fx.restore();
    }
    if (burst > 0) {
      const radius = size * burst * 1.38;
      const wash = fx.createRadialGradient(0, 0, 0, 0, 0, radius);
      wash.addColorStop(0, '#fff');
      wash.addColorStop(0.36, soft);
      wash.addColorStop(0.76, color);
      wash.addColorStop(1, color + '00');
      fx.globalAlpha = Math.min(1, burst * 4);
      fx.fillStyle = wash;
      fx.fillRect(-radius, -radius, radius * 2, radius * 2);
    }
    fx.globalCompositeOperation = 'lighter';
    const t = p + fade * 0.48 + performance.now() * 0.00014;
    const a = strength * (1 - fade);
    glow(-30, 0, 290 + 120 * p, 360, color, a * 0.58);
    for (let i = 0; i < 17; i++) {
      const angle = 2.36 * Math.sin(i * 47.27) + 0.22 * Math.sin(7 * t + i);
      const len = (170 + 260 * (0.5 + 0.5 * Math.sin(i * 13.7))) * (p + 0.45) + burst * size;
      const h = 95 * Math.sin(i * 37) * (1 - burst);
      glow(
        -Math.cos(angle) * len * 0.31,
        h - Math.sin(angle) * len * 0.31,
        len * 0.74,
        5 + (i % 5) * 6 + burst * 32,
        soft,
        a * (0.14 + 0.13 * Math.cos(i * 5 + t * 8)),
        angle,
      );
    }
    const slit = a * (1 - Math.min(1, fade * 3));
    glow(0, 0, 87, 295, color, slit);
    glow(0, 0, 21, 235, soft, slit);
    glow(0, 0, 5, 201, '#ffffff', slit);
    for (const side of [-1, 1]) {
      const h = side * 139 * (1 - 0.18 * p);
      glow(0, h, 110, 66, color, slit * 0.86);
      glow(0, h, 190, 3, soft, slit * 0.8, -0.06);
      glow(0, h, 24, 26, '#ffffff', slit);
    }
    for (let i = 0; i < 96; i++) {
      const u = (i * 0.618034 + t * 0.77) % 1,
        angle = i * 1.73451;
      const distance = u * u * (220 + 330 * p) + fade * 420;
      const dx = Math.cos(angle) * distance - 55 * u;
      const dy = Math.sin(angle) * distance + 140 * Math.sin(i * 34) - u * 68;
      const k = Math.sin(Math.PI * u) * strength;
      const r = 1.2 + 2.6 * Math.sin(i * 77) ** 4;
      glow(dx, dy, r * 5, r * 5, color, k * 0.42);
      glow(dx, dy, r * (1 + burst * 9 + fade * 3), r, '#ffffff', k, angle);
      if (i % 9 === 0) {
        glow(dx, dy, 15, 1.5, soft, k);
        glow(dx, dy, 1.5, 12, soft, k);
      }
    }
    fx.restore();
  }
  async function settle(end: number) {
    busy = true;
    if (end) {
      prize = await onOpen();
      if (disposed || !prize) {
        return;
      }
      printPrize();
    }
    const start = p,
      angle = tilt,
      t = performance.now(),
      duration = reduced.matches ? 0 : end ? (p ? 650 : 1000) : 185;
    function frame(now: number) {
      const q = duration ? Math.min(1, (now - t) / duration) : 1;
      const ease = end ? (start === 0 ? q * q : q) : 1 - (1 - q) ** 3;
      p = start + (end - start) * ease;
      tilt = angle * (1 - ease);
      if (q < 1) {
        render();
        lightFrame = requestAnimationFrame(frame);
        return;
      }
      const reveal = end && duration ? 800 : 0;
      render(reveal ? 0 : 1);
      function clearLight(time: number) {
        const f = reveal ? Math.max(0, Math.min(1, (time - now - 65) / reveal)) : 1;
        if (reveal) {
          lightAt(lightOrigin, f);
        }
        if (f < 1) {
          lightFrame = requestAnimationFrame(clearLight);
          return;
        }
        busy = false;
        if (prize) {
          onReveal(prize);
        }
      }
      clearLight(now);
    }
    lightFrame = requestAnimationFrame(frame);
  }
  function position(e: PointerEvent) {
    const b = canvas.getBoundingClientRect();
    return [((e.clientX - b.left) * 1000) / b.width, ((e.clientY - b.top) * 760) / b.height - 130];
  }
  function tab(x: number, y: number) {
    return x >= 220 && x <= 355 && y >= 122 && y <= 378;
  }
  function shimmer() {
    if (!drag || !p || reduced.matches) {
      return;
    }
    lightAt(lightOrigin, 0);
    lightFrame = requestAnimationFrame(shimmer);
  }
  canvas.onpointerdown = (e) => {
    const [x, y] = position(e);
    if (busy || prize || drag || e.button !== 0 || !tab(x, y)) {
      return;
    }
    canvas.setPointerCapture(e.pointerId);
    drag = { x, y, id: e.pointerId };
    canvas.style.cursor = 'grabbing';
  };
  canvas.onpointermove = (e) => {
    const [x, y] = position(e);
    if (!drag) {
      canvas.style.cursor = !busy && !prize && tab(x, y) ? 'grab' : 'default';
      return;
    }
    if (e.pointerId !== drag.id) {
      return;
    }
    const d = Math.max(0, x - drag.x);
    const curl = Math.min(d, Math.PI * 25);
    p = Math.min(0.72, (d + curl + Math.sin(d * 0.16) * 2) / 885);
    tilt = Math.max(-0.17, Math.min(0.17, (y - drag.y) / 470)) * Math.min(1, p * 10);
    render();
    cancelAnimationFrame(lightFrame);
    if (d >= 560) {
      finish(e, true);
    } else {
      lightFrame = requestAnimationFrame(shimmer);
    }
  };
  function finish(e: PointerEvent, end: boolean) {
    if (drag?.id !== e.pointerId) {
      return;
    }
    cancelAnimationFrame(lightFrame);
    drag = null;
    canvas.style.cursor = 'default';
    void settle(end ? 1 : 0);
  }
  canvas.onpointerup =
    canvas.onpointercancel =
    canvas.onlostpointercapture =
      (e) => finish(e, false);

  render();
  return {
    open() {
      if (!busy && !drag && !prize) {
        void settle(1);
      }
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(lightFrame);
      canvas.onpointerdown =
        canvas.onpointermove =
        canvas.onpointerup =
        canvas.onpointercancel =
        canvas.onlostpointercapture =
          null;
    },
  };
}
