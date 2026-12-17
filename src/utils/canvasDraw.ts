export function drawGrid(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  spacing = 32,
  color = 'rgba(14, 165, 233, 0.08)'
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = spacing; x < w; x += spacing) {
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, h);
  }
  for (let y = spacing; y < h; y += spacing) {
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(w, y + 0.5);
  }
  ctx.stroke();
  ctx.restore();
}

export function drawArrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  lineWidth = 3,
  headLength = 12,
  dashed = false
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 2) return;

  const angle = Math.atan2(dy, dx);
  const actualHead = Math.min(headLength, len * 0.45);
  const endX = x2 - Math.cos(angle) * (actualHead * 0.72);
  const endY = y2 - Math.sin(angle) * (actualHead * 0.72);

  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (dashed) {
    ctx.setLineDash([6, 5]);
  }

  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(endX, endY);
  ctx.stroke();

  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(
    x2 - actualHead * Math.cos(angle - Math.PI / 6.5),
    y2 - actualHead * Math.sin(angle - Math.PI / 6.5)
  );
  ctx.lineTo(
    x2 - actualHead * Math.cos(angle + Math.PI / 6.5),
    y2 - actualHead * Math.sin(angle + Math.PI / 6.5)
  );
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function drawLabelPill(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  bgColor: string,
  borderColor: string,
  textColor: string,
  font = '600 12px "IBM Plex Mono", "Plus Jakarta Sans", "Hind Siliguri", sans-serif'
) {
  ctx.save();
  ctx.font = font;
  const metrics = ctx.measureText(text);
  const padX = 8;
  const boxH = 24;
  const boxW = metrics.width + padX * 2;
  const x = cx - boxW / 2;
  const y = cy - boxH / 2;

  drawRoundedRect(ctx, x, y, boxW, boxH, 7);
  ctx.fillStyle = bgColor;
  ctx.fill();
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, cy + 0.5);
  ctx.restore();
}

export function drawRightAngleSymbol(
  ctx: CanvasRenderingContext2D,
  originX: number,
  originY: number,
  ux: number,
  uy: number,
  vx: number,
  vy: number,
  size = 14,
  color = '#0284c7'
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.8;
  const p1x = originX + ux * size;
  const p1y = originY + uy * size;
  const p2x = originX + (ux + vx) * size;
  const p2y = originY + (uy + vy) * size;
  const p3x = originX + vx * size;
  const p3y = originY + vy * size;

  ctx.beginPath();
  ctx.moveTo(p1x, p1y);
  ctx.lineTo(p2x, p2y);
  ctx.lineTo(p3x, p3y);
  ctx.stroke();
  ctx.restore();
}
