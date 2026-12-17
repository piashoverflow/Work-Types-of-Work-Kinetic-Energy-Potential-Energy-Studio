import React, { useEffect, useRef, useState } from 'react';
import { DatumMode, GRAVITY, Lang, PotentialMode, TABLE_HEIGHT_M } from '../types';
import { DICTIONARY, formatNum } from '../i18n';
import { drawArrow, drawGrid, drawLabelPill, drawRoundedRect } from '../utils/canvasDraw';

interface Module3PotentialCanvasProps {
  lang: Lang;
  mode: PotentialMode;
  mass: number;
  height: number;
  rampAngle: number;
  datum: DatumMode;
  liftAnimTrigger: number;
  springK: number;
  springX: number;
  isOscillating: boolean;
  onHeightChange: (h: number) => void;
  onSpringXChange: (x: number) => void;
  onStopOscillation: () => void;
}

export const Module3PotentialCanvas: React.FC<Module3PotentialCanvasProps> = ({
  lang,
  mode,
  mass,
  height,
  rampAngle,
  datum,
  liftAnimTrigger,
  springK,
  springX,
  isOscillating,
  onHeightChange,
  onSpringXChange,
  onStopOscillation,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const stateRef = useRef({
    lang,
    mode,
    mass,
    height,
    rampAngle,
    datum,
    springK,
    springX,
    isOscillating,
  });
  stateRef.current = {
    lang,
    mode,
    mass,
    height,
    rampAngle,
    datum,
    springK,
    springX,
    isOscillating,
  };

  // Interactive hit bounds stored each frame
  const hitRef = useRef({
    groundY: 360,
    topY: 70,
    eqX: 300,
    pxPerMeterX: 280,
    benchY: 130,
  });

  // Animation refs
  const liftAnimRef = useRef({ active: false, progress: 1 });
  const oscRef = useRef({ amplitude: 0.3, phase: 0, liveX: springX, liveV: 0 });

  useEffect(() => {
    if (liftAnimTrigger > 0) {
      liftAnimRef.current = { active: true, progress: 0 };
    }
  }, [liftAnimTrigger]);

  useEffect(() => {
    if (isOscillating) {
      const amp = Math.abs(springX) < 0.04 ? 0.35 : Math.abs(springX);
      oscRef.current = {
        amplitude: amp,
        phase: springX < 0 ? Math.PI : 0,
        liveX: springX < 0 ? -amp : amp,
        liveV: 0,
      };
    } else {
      oscRef.current.liveX = springX;
      oscRef.current.liveV = 0;
    }
  }, [isOscillating, springX]);

  const updateFromPointer = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;

    if (stateRef.current.mode === 'gravitational') {
      const { groundY, topY } = hitRef.current;
      const ratio = Math.max(0, Math.min(1, (groundY - py) / Math.max(1, groundY - topY)));
      onHeightChange(Math.round(ratio * 30 * 2) / 2);
    } else {
      if (stateRef.current.isOscillating) {
        onStopOscillation();
      }
      const { eqX, pxPerMeterX } = hitRef.current;
      const meters = (px - eqX) / Math.max(40, pxPerMeterX);
      const clamped = Math.max(-0.5, Math.min(0.5, meters));
      const snapped = Math.abs(clamped) < 0.015 ? 0 : Math.round(clamped * 100) / 100;
      onSpringXChange(snapped);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setDragging(true);
    canvas.setPointerCapture(e.pointerId);
    updateFromPointer(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragging) return;
    updateFromPointer(e.clientX, e.clientY);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (dragging) {
      setDragging(false);
      try {
        canvasRef.current?.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    let rafId = 0;
    let lastTime = performance.now();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = container.getBoundingClientRect();
      const w = Math.max(320, Math.floor(rect.width));
      const h = Math.max(460, Math.floor(rect.height));
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
        canvas.style.width = `${w}px`;
        canvas.style.height = `${h}px`;
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const s = stateRef.current;
      const t = DICTIONARY[s.lang];
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;

      ctx.save();
      ctx.scale(dpr, dpr);

      const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
      bgGrad.addColorStop(0, '#f8fcff');
      bgGrad.addColorStop(1, '#eef7ff');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      drawGrid(ctx, w, h, 32, 'rgba(14, 165, 233, 0.085)');

      if (s.mode === 'gravitational') {
        if (liftAnimRef.current.active) {
          liftAnimRef.current.progress = Math.min(1, liftAnimRef.current.progress + dt * 0.65);
          if (liftAnimRef.current.progress >= 1) {
            liftAnimRef.current.active = false;
          }
        }
        const effectiveH = s.height * (liftAnimRef.current.active ? easeOutCubic(liftAnimRef.current.progress) : 1);
        drawGravitationalStage(ctx, w, h, s.mass, effectiveH, s.rampAngle, s.datum, hitRef, t);
      } else {
        let displayX = s.springX;
        let liveEk = 0;
        if (s.isOscillating) {
          // Simple Harmonic Motion with visual mass m = 2 kg for smooth pleasant cadence
          const omega = Math.sqrt(s.springK / 12);
          oscRef.current.phase += omega * dt;
          displayX = oscRef.current.amplitude * Math.cos(oscRef.current.phase);
          const totalE = 0.5 * s.springK * oscRef.current.amplitude * oscRef.current.amplitude;
          const curEp = 0.5 * s.springK * displayX * displayX;
          liveEk = Math.max(0, totalE - curEp);
        }
        drawElasticStage(ctx, w, h, s.springK, displayX, s.isOscillating, liveEk, hitRef, t);
      }

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  const t = DICTIONARY[lang];

  return (
    <div className="flex flex-col h-full">
      <div ref={containerRef} className="relative flex-1 min-h-[480px] select-none overflow-hidden">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`block w-full h-full touch-none ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        />

        <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-slate-700 bg-white/88 backdrop-blur-sm border border-sky-200 rounded-xl px-3.5 py-2">
          <span className="font-medium">
            {mode === 'gravitational' ? t.m3.dragHeightHint : t.m3.dragSpringHint}
          </span>
          <span className="font-mono-num font-bold text-emerald-700 whitespace-nowrap ml-2">
            {mode === 'gravitational' ? `h = ${formatNum(height, 1)} m` : `x = ${springX > 0 ? '+' : ''}${formatNum(springX, 2)} m`}
          </span>
        </div>
      </div>
    </div>
  );
};

function easeOutCubic(x: number): number {
  return 1 - Math.pow(1 - x, 3);
}

// ---------------- Mode A: Gravitational Potential Energy ----------------

function drawGravitationalStage(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  mass: number,
  height: number,
  rampAngle: number,
  datum: DatumMode,
  hitRef: React.MutableRefObject<{
    groundY: number;
    topY: number;
    eqX: number;
    pxPerMeterX: number;
    benchY: number;
  }>,
  t: (typeof DICTIONARY)['bn']
) {
  const groundY = h - 78;
  const topY = 66;
  const maxHeightM = 30;
  const pxPerMeter = (groundY - topY) / maxHeightM;
  hitRef.current.groundY = groundY;
  hitRef.current.topY = topY;

  const blockElevY = groundY - height * pxPerMeter;
  const datumH = datum === 'table' ? TABLE_HEIGHT_M : 0;
  const datumY = groundY - datumH * pxPerMeter;

  // Ground Slab
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(0, groundY, w, h - groundY);
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(20, groundY);
  ctx.lineTo(w - 20, groundY);
  ctx.stroke();

  // Left Vertical Ruler (0..30 m)
  const rulerX = 48;
  ctx.save();
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(rulerX, groundY);
  ctx.lineTo(rulerX, topY);
  ctx.stroke();
  ctx.font = '500 10px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#475569';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let m = 0; m <= 30; m += 5) {
    const ry = groundY - m * pxPerMeter;
    ctx.beginPath();
    ctx.moveTo(rulerX - 6, ry);
    ctx.lineTo(rulerX + 4, ry);
    ctx.stroke();
    ctx.fillText(`${m}m`, rulerX - 9, ry);
  }
  ctx.restore();

  // Table Top Reference Datum Line if enabled
  if (datum === 'table') {
    ctx.save();
    ctx.fillStyle = 'rgba(217, 119, 6, 0.08)';
    ctx.fillRect(rulerX + 6, datumY, w - rulerX - 24, groundY - datumY);
    ctx.setLineDash([7, 5]);
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(rulerX + 6, datumY);
    ctx.lineTo(w - 18, datumY);
    ctx.stroke();
    ctx.restore();

    drawLabelPill(
      ctx,
      'Eₚ = 0 (Table Datum, h₀ = 5 m)',
      w - 122,
      datumY - 14,
      '#fffbeb',
      '#fcd34d',
      '#92400e'
    );
  } else {
    drawLabelPill(
      ctx,
      'Eₚ = 0 (Ground Datum, h₀ = 0 m)',
      w - 124,
      groundY + 18,
      '#f0f9ff',
      '#7dd3fc',
      '#0369a1'
    );
  }

  // Horizontal Iso-Potential Elevation Line connecting Crane Block & Ramp Block
  ctx.save();
  ctx.setLineDash([6, 5]);
  ctx.strokeStyle = '#059669';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(rulerX + 6, blockElevY);
  ctx.lineTo(w - 22, blockElevY);
  ctx.stroke();
  ctx.restore();

  // ---- LEFT SIDE: VERTICAL CRANE ----
  const craneX = Math.max(132, w * 0.25);
  const blockW = 54;
  const blockH = 40;

  // Crane Tower & Boom
  ctx.save();
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(craneX - 58, groundY);
  ctx.lineTo(craneX - 58, 34);
  ctx.lineTo(craneX + 26, 34);
  ctx.stroke();

  // Diagonal boom strut
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = '#64748b';
  ctx.beginPath();
  ctx.moveTo(craneX - 58, 62);
  ctx.lineTo(craneX - 20, 34);
  ctx.stroke();

  // Pulley wheel
  ctx.beginPath();
  ctx.arc(craneX, 38, 7, 0, Math.PI * 2);
  ctx.fillStyle = '#0284c7';
  ctx.fill();

  // Crane hoisting cable
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(craneX, 45);
  ctx.lineTo(craneX, blockElevY - blockH);
  ctx.stroke();
  ctx.restore();

  // Crane Block 1
  const b1X = craneX - blockW / 2;
  const b1Y = blockElevY - blockH;
  ctx.save();
  drawRoundedRect(ctx, b1X, b1Y, blockW, blockH, 7);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#059669';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#0f172a';
  ctx.font = '700 12px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${mass} kg`, craneX, b1Y + blockH / 2);
  ctx.restore();

  // Upward lift force vector F1 = mg
  drawArrow(ctx, craneX, b1Y, craneX, Math.max(50, b1Y - 42), '#059669', 3.2, 10);

  // Crane Label
  drawLabelPill(
    ctx,
    `${t.m3.verticalCrane}: F = mg = ${formatNum(mass * GRAVITY, 0)} N`,
    craneX,
    24,
    '#ecfdf5',
    '#6ee7b7',
    '#065f46'
  );

  // ---- RIGHT SIDE: SMOOTH INCLINED RAMP ----
  const rampApexX = Math.min(w - 58, Math.max(w * 0.78, craneX + 200));
  const rad = (rampAngle * Math.PI) / 180;
  const rampElevPx = Math.max(8, height * pxPerMeter);
  // Clamp visual base width so ramp stays comfortably inside stage
  const rawBasePx = rampElevPx / Math.tan(rad);
  const maxBasePx = Math.max(90, rampApexX - (craneX + 78));
  const basePx = Math.min(maxBasePx, rawBasePx);
  const rampBaseX = rampApexX - basePx;
  const actualVisAngle = Math.atan2(rampElevPx, basePx);

  // Ramp Triangle Structure
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(rampBaseX, groundY);
  ctx.lineTo(rampApexX, groundY);
  ctx.lineTo(rampApexX, blockElevY);
  ctx.closePath();
  const rampGrad = ctx.createLinearGradient(rampBaseX, blockElevY, rampApexX, groundY);
  rampGrad.addColorStop(0, '#dbeafe');
  rampGrad.addColorStop(1, '#bae6fd');
  ctx.fillStyle = rampGrad;
  ctx.fill();
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Angle arc at base of ramp
  ctx.beginPath();
  ctx.arc(rampBaseX, groundY, 28, -actualVisAngle, 0);
  ctx.strokeStyle = '#0369a1';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = '#0369a1';
  ctx.font = '700 11px "IBM Plex Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`θ=${rampAngle}°`, rampBaseX + 34, groundY - 8);
  ctx.restore();

  // Block 2 resting smoothly at top of ramp at exact elevation blockElevY
  ctx.save();
  const block2CenterX = rampApexX - Math.cos(actualVisAngle) * 26;
  const block2CenterY = blockElevY + Math.sin(actualVisAngle) * 26;
  ctx.translate(block2CenterX, block2CenterY);
  ctx.rotate(-actualVisAngle);
  drawRoundedRect(ctx, -blockW / 2, -blockH, blockW, blockH, 7);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#0f172a';
  ctx.font = '700 12px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${mass} kg`, 0, -blockH / 2);

  // Applied force along incline F2 = mg sin θ
  drawArrow(ctx, 0, -blockH / 2, 46, -blockH / 2, '#059669', 3.2, 10);
  ctx.restore();

  // Ramp summary pill
  const rampForce = mass * GRAVITY * Math.sin(rad);
  const rampLen = height / Math.sin(rad);
  drawLabelPill(
    ctx,
    `${t.m3.inclinedRamp}: F = ${formatNum(rampForce, 0)} N · L = ${formatNum(rampLen, 1)} m`,
    Math.min(w - 140, Math.max(craneX + 160, (rampBaseX + rampApexX) / 2)),
    24,
    '#e0f2fe',
    '#7dd3fc',
    '#0369a1'
  );

  // Proof badge along the iso-potential elevation line
  const relEp = mass * GRAVITY * (height - datumH);
  drawLabelPill(
    ctx,
    `h = ${formatNum(height, 1)} m  ⇒  Eₚ = ${relEp >= 0 ? '' : '−'}${formatNum(Math.abs(relEp), 0)} J`,
    (craneX + rampApexX) * 0.48,
    Math.max(54, blockElevY - 18),
    '#ecfdf5',
    '#059669',
    '#065f46'
  );
}

// ---------------- Mode B: Elastic Spring Potential Energy & F-x Graph ----------------

function drawElasticStage(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  k: number,
  x: number,
  isOscillating: boolean,
  liveEk: number,
  hitRef: React.MutableRefObject<{
    groundY: number;
    topY: number;
    eqX: number;
    pxPerMeterX: number;
    benchY: number;
  }>,
  t: (typeof DICTIONARY)['bn']
) {
  const splitY = Math.round(h * 0.46);

  // Divider
  ctx.strokeStyle = '#bae6fd';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(16, splitY);
  ctx.lineTo(w - 16, splitY);
  ctx.stroke();

  // ================= TOP HALF: PRECISION COIL SPRING BENCH =================
  ctx.fillStyle = '#0f172a';
  ctx.font = '700 13px "Plus Jakarta Sans", "Hind Siliguri", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(t.m3.springBenchTitle, 20, 24);

  const wallX = 48;
  const benchY = splitY * 0.68;
  const maxTravelHalf = Math.min(140, (w - wallX - 130) * 0.34);
  const pxPerMeterX = maxTravelHalf / 0.5;
  const eqX = wallX + Math.max(120, (w - wallX - 60) * 0.5);

  hitRef.current.eqX = eqX;
  hitRef.current.pxPerMeterX = pxPerMeterX;
  hitRef.current.benchY = benchY;

  const blockW = 58;
  const blockH = 52;
  const wheelR = 5;
  const blockCenterX = eqX + x * pxPerMeterX;
  const blockLeftX = blockCenterX - blockW / 2;
  const blockTopY = benchY - blockH - wheelR * 1.4;
  const springY = blockTopY + blockH * 0.5;

  // Floor bench with subtle depth & calibrated ruler ticks
  ctx.save();
  const benchGrad = ctx.createLinearGradient(0, benchY, 0, benchY + 18);
  benchGrad.addColorStop(0, '#bae6fd');
  benchGrad.addColorStop(1, '#e0f2fe');
  ctx.fillStyle = benchGrad;
  ctx.fillRect(wallX, benchY, w - wallX - 24, 16);
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(wallX, benchY);
  ctx.lineTo(w - 24, benchY);
  ctx.stroke();

  // Calibrated displacement ticks along bench (-0.5m to +0.5m)
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 1.1;
  ctx.font = '500 9.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#475569';
  ctx.textAlign = 'center';
  for (let step = -5; step <= 5; step++) {
    const mv = step * 0.1;
    const tx = eqX + mv * pxPerMeterX;
    if (tx > wallX + 8 && tx < w - 32) {
      const major = step === 0 || Math.abs(step) === 5;
      ctx.beginPath();
      ctx.moveTo(tx, benchY);
      ctx.lineTo(tx, benchY + (major ? 10 : 5));
      ctx.stroke();
      if (Math.abs(step) === 5) {
        ctx.fillText(`${mv > 0 ? '+' : ''}${mv.toFixed(1)}m`, tx, benchY + 22);
      }
    }
  }
  ctx.restore();

  // Rigid Hatched Left Wall with machined steel mounting flange
  ctx.save();
  const wallGrad = ctx.createLinearGradient(wallX - 20, 0, wallX, 0);
  wallGrad.addColorStop(0, '#94a3b8');
  wallGrad.addColorStop(1, '#cbd5e1');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(wallX - 20, benchY - 98, 20, 114);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(wallX, benchY - 98);
  ctx.lineTo(wallX, benchY + 16);
  ctx.stroke();
  ctx.lineWidth = 1.2;
  for (let wy = benchY - 92; wy < benchY + 12; wy += 12) {
    ctx.beginPath();
    ctx.moveTo(wallX - 18, wy + 8);
    ctx.lineTo(wallX - 2, wy);
    ctx.stroke();
  }

  // Wall steel bracket plate & rivets
  drawRoundedRect(ctx, wallX - 2, springY - 22, 10, 44, 3);
  ctx.fillStyle = '#475569';
  ctx.fill();
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  [springY - 14, springY + 14].forEach((ry) => {
    ctx.beginPath();
    ctx.arc(wallX + 3, ry, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = '#cbd5e1';
    ctx.fill();
  });
  ctx.restore();

  // Equilibrium vertical dashed line (x = 0)
  ctx.save();
  ctx.setLineDash([5, 4]);
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(eqX, benchY - 88);
  ctx.lineTo(eqX, benchY + 24);
  ctx.stroke();
  ctx.fillStyle = '#0369a1';
  ctx.font = '700 11px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('x = 0', eqX, benchY + 37);
  ctx.restore();

  // ---------------- REALISTIC 3D METALLIC HELICAL COIL SPRING ----------------
  const numCoils = 10;
  const hookLead = 18;
  const springStart = wallX + 8;
  const springEnd = blockLeftX - 6;
  const coilStart = springStart + hookLead;
  const coilEnd = Math.max(coilStart + 36, springEnd - hookLead);
  const coilSpan = coilEnd - coilStart;
  const coilRadius = 17.5;
  // Perspective foreshortening ellipse horizontal offset (adapts smoothly to compression)
  const pitch = coilSpan / numCoils;
  const depthX = Math.min(7.5, Math.max(2.8, pitch * 0.28));
  // Wire thickness scales authentically with Spring Constant k (50..500 N/m)
  const wireThickness = 3.8 + ((k - 50) / 450) * 3.8;
  const strain = Math.min(1, Math.abs(x) / 0.5);

  // Soft cast shadow on bench beneath spring coils
  ctx.save();
  const shadowGrad = ctx.createRadialGradient(
    (coilStart + coilEnd) / 2,
    benchY - 2,
    10,
    (coilStart + coilEnd) / 2,
    benchY - 2,
    coilSpan * 0.56
  );
  shadowGrad.addColorStop(0, 'rgba(15, 23, 42, 0.16)');
  shadowGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = shadowGrad;
  ctx.beginPath();
  ctx.ellipse((coilStart + coilEnd) / 2, benchY - 2, coilSpan * 0.54, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Helper to evaluate 3D helix projected to 2D: t in [0, numCoils * 2 * PI]
  const evalHelix = (tVal: number) => {
    const progress = tVal / (numCoils * Math.PI * 2);
    const hx = coilStart + progress * coilSpan - Math.sin(tVal) * depthX;
    const hy = springY - Math.cos(tVal) * coilRadius;
    return { x: hx, y: hy };
  };

  // Helper to stroke a metallic cylindrical wire path
  const strokeMetallicWire = (
    drawPath: () => void,
    isBack: boolean
  ) => {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (isBack) {
      // Back coil: darker shaded steel receding into depth
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = wireThickness + 1.8;
      drawPath();
      ctx.stroke();

      const backGrad = ctx.createLinearGradient(0, springY - coilRadius, 0, springY + coilRadius);
      backGrad.addColorStop(0, '#334155');
      backGrad.addColorStop(0.5, '#64748b');
      backGrad.addColorStop(1, '#1e293b');
      ctx.strokeStyle = backGrad;
      ctx.lineWidth = wireThickness * 0.88;
      drawPath();
      ctx.stroke();
    } else {
      // Front coil: crisp dark outline -> brushed metallic gradient -> bright specular ridge
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = wireThickness + 2.2;
      drawPath();
      ctx.stroke();

      const frontGrad = ctx.createLinearGradient(0, springY - coilRadius, 0, springY + coilRadius);
      if (strain > 0.12) {
        // Subtle emerald tension/compression sheen blended into polished spring steel
        frontGrad.addColorStop(0, '#64748b');
        frontGrad.addColorStop(0.28, '#e2e8f0');
        frontGrad.addColorStop(0.55, '#10b981');
        frontGrad.addColorStop(0.85, '#047857');
        frontGrad.addColorStop(1, '#1e293b');
      } else {
        frontGrad.addColorStop(0, '#475569');
        frontGrad.addColorStop(0.28, '#f8fafc');
        frontGrad.addColorStop(0.58, '#94a3b8');
        frontGrad.addColorStop(0.88, '#334155');
        frontGrad.addColorStop(1, '#0f172a');
      }
      ctx.strokeStyle = frontGrad;
      ctx.lineWidth = wireThickness;
      drawPath();
      ctx.stroke();

      // Specular metallic highlight ridge along front wire
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = Math.max(1.1, wireThickness * 0.26);
      ctx.translate(-0.6, -0.8);
      drawPath();
      ctx.stroke();
    }
    ctx.restore();
  };

  // PASS 1: Draw all BACK half-turns (from bottom -> top behind axis: PI to 2*PI per coil)
  const segSteps = 14;
  for (let c = 0; c < numCoils; c++) {
    const tStart = c * Math.PI * 2 + Math.PI;
    const tEnd = (c + 1) * Math.PI * 2;
    strokeMetallicWire(() => {
      ctx.beginPath();
      for (let s = 0; s <= segSteps; s++) {
        const pt = evalHelix(tStart + (s / segSteps) * (tEnd - tStart));
        if (s === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
    }, true);
  }

  // Left & Right End Hook Stems connecting seamlessly into the coil ends
  const firstPt = evalHelix(0);
  const lastPt = evalHelix(numCoils * Math.PI * 2);

  strokeMetallicWire(() => {
    ctx.beginPath();
    ctx.moveTo(springStart, springY);
    ctx.lineTo(springStart + 7, springY);
    ctx.quadraticCurveTo(coilStart - 4, springY, firstPt.x, firstPt.y);
  }, false);

  strokeMetallicWire(() => {
    ctx.beginPath();
    ctx.moveTo(lastPt.x, lastPt.y);
    ctx.quadraticCurveTo(coilEnd + 5, springY, springEnd - 6, springY);
    ctx.lineTo(springEnd + 6, springY);
  }, false);

  // PASS 2: Draw all FRONT half-turns (from top -> bottom in front of axis: 0 to PI per coil)
  for (let c = 0; c < numCoils; c++) {
    const tStart = c * Math.PI * 2;
    const tEnd = c * Math.PI * 2 + Math.PI;
    strokeMetallicWire(() => {
      ctx.beginPath();
      for (let s = 0; s <= segSteps; s++) {
        const pt = evalHelix(tStart + (s / segSteps) * (tEnd - tStart));
        if (s === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
    }, false);
  }

  // Machined eyelet rings at wall attachment & block attachment
  ctx.save();
  [springStart + 2, blockLeftX - 2].forEach((ex) => {
    ctx.beginPath();
    ctx.arc(ex, springY, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#e2e8f0';
    ctx.fill();
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(ex, springY, 2, 0, Math.PI * 2);
    ctx.fillStyle = '#334155';
    ctx.fill();
  });
  ctx.restore();

  // Draggable Mass Block with low-friction bearings & subtle bench shadow
  const blockBodyTopY = blockTopY;
  ctx.save();
  // Contact shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
  ctx.beginPath();
  ctx.ellipse(blockCenterX, benchY - 1, blockW * 0.48, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Precision steel bearings under block
  [blockLeftX + 13, blockLeftX + blockW - 13].forEach((wx) => {
    ctx.beginPath();
    ctx.arc(wx, benchY - wheelR, wheelR, 0, Math.PI * 2);
    ctx.fillStyle = '#1e293b';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(wx, benchY - wheelR, 2, 0, Math.PI * 2);
    ctx.fillStyle = '#7dd3fc';
    ctx.fill();
  });

  // Block metallic body
  const blockGrad = ctx.createLinearGradient(blockLeftX, blockBodyTopY, blockLeftX, benchY - wheelR * 1.6);
  blockGrad.addColorStop(0, '#ffffff');
  blockGrad.addColorStop(0.55, '#e0f2fe');
  blockGrad.addColorStop(1, '#bae6fd');
  drawRoundedRect(ctx, blockLeftX, blockBodyTopY, blockW, blockH, 8);
  ctx.fillStyle = blockGrad;
  ctx.fill();
  ctx.strokeStyle = '#0369a1';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Knurled grip ribs on draggable block
  ctx.strokeStyle = 'rgba(3, 105, 161, 0.42)';
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  [-7, 0, 7].forEach((dx) => {
    ctx.beginPath();
    ctx.moveTo(blockCenterX + dx, blockBodyTopY + 17);
    ctx.lineTo(blockCenterX + dx, blockBodyTopY + 37);
    ctx.stroke();
  });
  ctx.restore();

  // Restoring Force Vector Fs = -kx (points back toward equilibrium)
  const fRestoring = -k * x;
  if (Math.abs(x) > 0.01) {
    const arrowLen = Math.min(105, 28 + (Math.abs(fRestoring) / 250) * 75);
    const dir = fRestoring > 0 ? 1 : -1;
    drawArrow(
      ctx,
      blockCenterX,
      blockTopY - 12,
      blockCenterX + dir * arrowLen,
      blockTopY - 12,
      '#e11d48',
      3.5,
      11
    );
    drawLabelPill(
      ctx,
      `Fₛ = ${fRestoring > 0 ? '+' : '−'}${formatNum(Math.abs(fRestoring), 1)} N`,
      Math.min(w - 86, Math.max(86, blockCenterX + dir * (arrowLen * 0.55))),
      blockTopY - 34,
      '#fff1f2',
      '#fda4af',
      '#9f1239'
    );
  }

  // Live SHM Energy bar indicator in top-right when oscillating
  if (isOscillating) {
    const curEp = 0.5 * k * x * x;
    const totalE = Math.max(0.01, curEp + liveEk);
    const barW = 140;
    const bx = w - barW - 22;
    const by = 14;
    ctx.save();
    drawRoundedRect(ctx, bx, by, barW, 14, 7);
    ctx.fillStyle = '#e0f2fe';
    ctx.fill();
    const epW = (curEp / totalE) * barW;
    drawRoundedRect(ctx, bx, by, Math.max(4, epW), 14, 7);
    ctx.fillStyle = '#059669';
    ctx.fill();
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 1;
    drawRoundedRect(ctx, bx, by, barW, 14, 7);
    ctx.stroke();
    ctx.font = '600 10px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#065f46';
    ctx.textAlign = 'left';
    ctx.fillText(`Eₚ ${formatNum(curEp, 1)}J`, bx, by + 26);
    ctx.fillStyle = '#0369a1';
    ctx.textAlign = 'right';
    ctx.fillText(`Eₖ ${formatNum(liveEk, 1)}J`, bx + barW, by + 26);
    ctx.restore();
  }

  // ================= BOTTOM HALF: REAL-TIME SHADED F vs x GRAPH =================
  ctx.fillStyle = '#0f172a';
  ctx.font = '700 13px "Plus Jakarta Sans", "Hind Siliguri", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(t.m3.fxGraphTitle, 20, splitY + 24);

  const gTop = splitY + 38;
  const gLeft = 64;
  const gRight = w - 26;
  const gBottom = h - 62;
  const gW = Math.max(180, gRight - gLeft);
  const gH = Math.max(110, gBottom - gTop);
  const cx = gLeft + gW / 2;
  const cy = gTop + gH / 2;

  // Plot frame
  drawRoundedRect(ctx, gLeft, gTop, gW, gH, 8);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.fill();
  ctx.strokeStyle = '#bae6fd';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Axes (centered at x = 0, F = 0)
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(gLeft, cy);
  ctx.lineTo(gRight, cy);
  ctx.moveTo(cx, gTop);
  ctx.lineTo(cx, gBottom);
  ctx.stroke();

  const maxF = 260; // Covers k=500 * 0.5 = 250 N cleanly
  const mapX = (xv: number) => cx + (xv / 0.5) * (gW * 0.45);
  const mapF = (fv: number) => cy - (fv / maxF) * (gH * 0.44);

  // Subtle tick labels on X and F axes
  ctx.font = '500 10px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#64748b';
  ctx.textAlign = 'center';
  [-0.5, -0.25, 0.25, 0.5].forEach((xv) => {
    const px = mapX(xv);
    ctx.beginPath();
    ctx.moveTo(px, cy - 4);
    ctx.lineTo(px, cy + 4);
    ctx.stroke();
    ctx.fillText(`${xv > 0 ? '+' : ''}${xv}`, px, cy + 16);
  });

  ctx.textAlign = 'right';
  ctx.fillText('+250 N', gLeft - 6, mapF(250) + 3);
  ctx.fillText('0', gLeft - 6, cy + 3);
  ctx.fillText('−250 N', gLeft - 6, mapF(-250) + 3);

  // Shaded Emerald Triangle between 0 and x (Area = 1/2 k x^2)
  const curPx = mapX(x);
  const curPy = mapF(k * x);
  if (Math.abs(x) > 0.005) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(curPx, cy);
    ctx.lineTo(curPx, curPy);
    ctx.closePath();
    ctx.fillStyle = 'rgba(5, 150, 105, 0.28)';
    ctx.fill();
    ctx.strokeStyle = '#059669';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  // Linear Hooke's Law Line F_app = k x
  ctx.save();
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(mapX(-0.5), mapF(-k * 0.5));
  ctx.lineTo(mapX(0.5), mapF(k * 0.5));
  ctx.stroke();
  ctx.restore();

  // Active point on F-x line
  ctx.save();
  ctx.beginPath();
  ctx.arc(curPx, curPy, 6, 0, Math.PI * 2);
  ctx.fillStyle = '#059669';
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // Area Readout Pill inside graph
  const ep = 0.5 * k * x * x;
  drawLabelPill(
    ctx,
    `Area = ½·|x|·(k|x|) = ½kx² = ${formatNum(ep, 2)} J`,
    x >= 0 ? gLeft + gW * 0.27 : gLeft + gW * 0.73,
    gTop + 22,
    '#ecfdf5',
    '#6ee7b7',
    '#065f46'
  );
}
