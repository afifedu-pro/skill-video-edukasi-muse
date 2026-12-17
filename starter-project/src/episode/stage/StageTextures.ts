import * as THREE from 'three';

/** Wajib font sistem Linux di dalam CanvasTexture agar bebas 2-font flicker di Chromium headless. */
export const LINUX_CANVAS_MONO =
  '"DejaVu Sans Mono", "Liberation Mono", "Noto Sans Mono", monospace';
export const LINUX_CANVAS_SANS =
  '"DejaVu Sans", "Liberation Sans", "Noto Sans", Arial, sans-serif';

function finishTexture(
  canvas: HTMLCanvasElement,
  repeat?: [number, number]
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
  }
  tex.needsUpdate = true;
  return tex;
}

/** Tekstur lantai & dinding Studio Teknis Blueprint (#08162B bergrid tipis). */
export function makeBlueprintGridTexture(repeat: [number, number] = [8, 6]): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#091A34';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(125, 211, 252, 0.09)';
  ctx.lineWidth = 1;
  const step = size / 8;
  for (let i = 0; i <= 8; i++) {
    const p = i * step;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(125, 211, 252, 0.22)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, size - 2, size - 2);

  return finishTexture(canvas, repeat);
}

/** Tekstur dial manometer tekanan bulat dengan font sistem Linux. */
export function makePressureDialTexture(unit = 'N/cm²'): THREE.CanvasTexture {
  const size = 256;
  const cx = size / 2;
  const cy = size / 2;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.arc(cx, cy, 122, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, 114, 0, Math.PI * 2);
  ctx.stroke();

  const start = (135 * Math.PI) / 180;
  const sweep = (270 * Math.PI) / 180;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let i = 0; i <= 20; i += 2) {
    const frac = i / 30;
    const ang = start + frac * sweep;
    const major = i % 10 === 0;
    const rOut = 102;
    const rIn = major ? 84 : 92;
    ctx.strokeStyle = major ? '#0F172A' : '#64748B';
    ctx.lineWidth = major ? 3.5 : 1.6;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * rIn, cy + Math.sin(ang) * rIn);
    ctx.lineTo(cx + Math.cos(ang) * rOut, cy + Math.sin(ang) * rOut);
    ctx.stroke();

    if (major) {
      ctx.fillStyle = '#0F172A';
      ctx.font = `700 18px ${LINUX_CANVAS_MONO}`;
      ctx.fillText(String(i), cx + Math.cos(ang) * 66, cy + Math.sin(ang) * 66);
    }
  }

  ctx.fillStyle = '#0284C7';
  ctx.font = `700 18px ${LINUX_CANVAS_SANS}`;
  ctx.fillText(unit, cx, cy + 48);

  return finishTexture(canvas);
}
