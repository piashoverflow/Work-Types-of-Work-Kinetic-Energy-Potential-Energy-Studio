import React, { useEffect, useRef, useState } from 'react';
import { Lang, WorkScenario } from '../types';
import { DICTIONARY, formatNum } from '../i18n';
import {
  drawArrow,
  drawGrid,
  drawLabelPill,
  drawRightAngleSymbol,
  drawRoundedRect,
} from '../utils/canvasDraw';

interface Module1WorkCanvasProps {
  lang: Lang;
  force: number;
  angle: number;
  displacement: number;
  scenario: WorkScenario;
  isPlaying: boolean;
  onAngleChange: (angle: number) => void;
}

export const Module1WorkCanvas: React.FC<Module1WorkCanvasProps> = ({
  lang,
  force,
  angle,
  displacement,
  scenario,
  isPlaying,
  onAngleChange,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Refs synced for 60 FPS loop without tearing down RAF
  const stateRef = useRef({
    lang,
    force,
    angle,
    displacement,
    scenario,
    isPlaying,
  });
  stateRef.current = { lang, force, angle, displacement, scenario, isPlaying };

  const dragOriginRef = useRef<{ x: number; y: number; handleX: number; handleY: number }>({
    x: 0,
    y: 0,
    handleX: 0,
    handleY: 0,
  });

  const animRef = useRef({
    progress: 0.45,
    orbitAngle: 0,
    walkPhase: 0,
    liftPhase: 0.5,
  });

  // Pointer drag interaction for the rotatable Force vector (only active in free scenario)
  const updateAngleFromPointer = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    const { x: ox, y: oy } = dragOriginRef.current;

    const dx = px - ox;
    const dy = oy - py; // upward is positive y in physics coordinates
    let deg = (Math.atan2(Math.max(0, dy), dx) * 180) / Math.PI;
    deg = Math.max(0, Math.min(180, deg));
    // Gentle snap to 0, 90, 180 for effortless Zero Work / exact alignment
    if (Math.abs(deg - 90) < 2.5) deg = 90;
    else if (deg < 2) deg = 0;
    else if (deg > 178) deg = 180;
    onAngleChange(Math.round(deg));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (scenario !== 'free') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const { x: ox, y: oy, handleX, handleY } = dragOriginRef.current;

    const distToTip = Math.hypot(px - handleX, py - handleY);
    const distToOrigin = Math.hypot(px - ox, py - oy);
    if (distToTip <= 36 || (distToOrigin <= 190 && py <= oy + 20)) {
      setIsDragging(true);
      canvas.setPointerCapture(e.pointerId);
      updateAngleFromPointer(e.clientX, e.clientY);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDragging || scenario !== 'free') return;
    updateAngleFromPointer(e.clientX, e.clientY);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isDragging) {
      setIsDragging(false);
      try {
        canvasRef.current?.releasePointerCapture(e.pointerId);
      } catch {
        // ignore if already released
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
      const h = Math.max(420, Math.floor(rect.height));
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

      // Clear & subtle scientific studio gradient
      const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
      bgGrad.addColorStop(0, '#f8fcff');
      bgGrad.addColorStop(1, '#eef7ff');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      drawGrid(ctx, w, h, 32, 'rgba(14, 165, 233, 0.085)');

      // Update animation timers
      if (s.isPlaying) {
        const cosVal = Math.cos((s.angle * Math.PI) / 180);
        // Subtle speed modulation to reflect positive/zero/negative work visually
        const baseRate = 0.22;
        const speedFactor =
          s.scenario === 'free'
            ? 0.55 + Math.max(0.15, 0.5 + 0.45 * cosVal * animRef.current.progress)
            : s.scenario === 'friction'
              ? Math.max(0.2, 1.15 - 0.9 * animRef.current.progress)
              : 0.75;
        animRef.current.progress = (animRef.current.progress + dt * baseRate * speedFactor) % 1;
        animRef.current.orbitAngle = (animRef.current.orbitAngle + dt * 1.35) % (Math.PI * 2);
        animRef.current.walkPhase = (animRef.current.walkPhase + dt * 5.2) % (Math.PI * 2);
        animRef.current.liftPhase = (animRef.current.liftPhase + dt * 0.32) % 1;
      }

      if (s.scenario === 'circular') {
        drawCircularScenario(ctx, w, h, s.force, s.displacement, animRef.current.orbitAngle, t);
      } else if (s.scenario === 'load_head') {
        drawLoadHeadScenario(
          ctx,
          w,
          h,
          s.force,
          s.displacement,
          animRef.current.progress,
          animRef.current.walkPhase,
          t
        );
      } else if (s.scenario === 'lifting') {
        drawLiftingScenario(
          ctx,
          w,
          h,
          s.force,
          s.displacement,
          animRef.current.liftPhase,
          t
        );
      } else {
        drawPrimaryRig(
          ctx,
          w,
          h,
          s.force,
          s.angle,
          s.displacement,
          s.scenario === 'friction',
          animRef.current.progress,
          dragOriginRef,
          t
        );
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

  // Determine live work sign for top contextual status banner
  const rad = (angle * Math.PI) / 180;
  const cosVal = Math.abs(angle - 90) < 0.01 ? 0 : Math.cos(rad);
  const work = scenario === 'lifting' ? force * displacement : force * displacement * cosVal;
  const workState =
    scenario === 'lifting'
      ? 'dual'
      : cosVal > 0.001
        ? 'positive'
        : cosVal < -0.001
          ? 'negative'
          : 'zero';

  const t = DICTIONARY[lang];

  return (
    <div className="flex flex-col h-full">
      {/* Live Status Banner */}
      <div
        className={`px-4 py-3 border-b flex items-center justify-between gap-3 transition-colors ${
          workState === 'positive'
            ? 'bg-emerald-50/90 border-emerald-200 text-emerald-950'
            : workState === 'negative'
              ? 'bg-rose-50/90 border-rose-200 text-rose-950'
              : workState === 'dual'
                ? 'bg-sky-50/90 border-sky-200 text-slate-950'
                : 'bg-slate-100/90 border-slate-200 text-slate-950'
        }`}
      >
        <div className="flex items-start gap-3 min-w-0">
          <div
            className={`w-8 h-8 rounded-xl flex items-center justify-center font-mono-num font-bold text-base shrink-0 border ${
              workState === 'positive'
                ? 'bg-emerald-600 text-white border-emerald-700'
                : workState === 'negative'
                  ? 'bg-rose-600 text-white border-rose-700'
                  : workState === 'dual'
                    ? 'bg-sky-600 text-white border-sky-700'
                    : 'bg-slate-700 text-white border-slate-800'
            }`}
          >
            {workState === 'positive' ? '+' : workState === 'negative' ? '−' : workState === 'dual' ? '±' : '0'}
          </div>
          <div className="min-w-0">
            <div className="text-sm font-bold leading-snug truncate">
              {workState === 'positive' && t.m1.statusPositiveTitle}
              {workState === 'zero' && t.m1.statusZeroTitle}
              {workState === 'negative' && t.m1.statusNegativeTitle}
              {workState === 'dual' &&
                `${t.m1.handWork}: +${formatNum(force * displacement, 0)} J · ${t.m1.gravityWork}: −${formatNum(force * displacement, 0)} J`}
            </div>
            <p className="text-xs text-slate-700 leading-snug mt-0.5">
              {workState === 'positive' && t.m1.statusPositiveDesc}
              {workState === 'zero' && t.m1.statusZeroDesc}
              {workState === 'negative' && t.m1.statusNegativeDesc}
              {workState === 'dual' &&
                (lang === 'bn'
                  ? 'উপরে তোলার সময় হাতের বল সরণের দিকে (+mgh) এবং অভিকর্ষ বল বিপরীতে (−mgh) কাজ করে।'
                  : 'While lifting, the upward hand force does positive work (+mgh) while downward gravity does negative work (−mgh).')}
            </p>
          </div>
        </div>
        <div className="hidden sm:block text-right shrink-0">
          <div className="font-mono-num text-base font-extrabold text-slate-950">
            {workState === 'dual' ? `±${formatNum(force * displacement, 1)} J` : `${work > 0 ? '+' : ''}${formatNum(work, 1)} J`}
          </div>
        </div>
      </div>

      {/* Interactive 60 FPS Canvas Stage */}
      <div ref={containerRef} className="relative flex-1 min-h-[430px] select-none overflow-hidden">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`block w-full h-full touch-none ${
            scenario === 'free' ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-default'
          }`}
        />

        {/* Contextual Hint Footer Strip */}
        {scenario === 'free' && (
          <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-slate-600 bg-white/85 backdrop-blur-sm border border-sky-200 rounded-xl px-3.5 py-2">
            <span className="font-medium text-slate-800">{t.m1.dragHint}</span>
            <span className="font-mono-num font-semibold text-emerald-700 whitespace-nowrap ml-2">
              θ = {angle}°
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

// ---------------- Canvas Sub-Renderers ----------------

function drawPrimaryRig(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  force: number,
  angle: number,
  displacement: number,
  isFriction: boolean,
  progress: number,
  dragOriginRef: React.MutableRefObject<{ x: number; y: number; handleX: number; handleY: number }>,
  t: (typeof DICTIONARY)['bn']
) {
  const trackY = h * 0.72;
  const padX = Math.max(54, w * 0.1);
  const trackStartX = padX;
  const trackEndX = w - padX;
  const trackWidth = Math.max(200, trackEndX - trackStartX);
  const pxPerMeter = trackWidth / 20;

  // Ground / Track Surface
  ctx.save();
  ctx.fillStyle = isFriction ? '#f1f5f9' : '#e0f2fe';
  ctx.fillRect(0, trackY, w, h - trackY);

  // Calibrated ruler bar
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(trackStartX - 16, trackY);
  ctx.lineTo(trackEndX + 16, trackY);
  ctx.stroke();

  // Rough texture teeth if friction scenario
  if (isFriction) {
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let x = trackStartX - 12; x < trackEndX + 12; x += 10) {
      ctx.moveTo(x, trackY);
      ctx.lineTo(x - 5, trackY + 7);
    }
    ctx.stroke();
  }

  // Ruler ticks (0 to 20 m)
  ctx.font = '500 11px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#475569';
  ctx.textAlign = 'center';
  for (let m = 0; m <= 20; m++) {
    const x = trackStartX + m * pxPerMeter;
    const major = m % 5 === 0;
    ctx.strokeStyle = major ? '#0369a1' : '#94a3b8';
    ctx.lineWidth = major ? 1.8 : 1;
    ctx.beginPath();
    ctx.moveTo(x, trackY);
    ctx.lineTo(x, trackY + (major ? 14 : 8));
    ctx.stroke();
    if (major) {
      ctx.fillText(`${m}m`, x, trackY + 28);
    }
  }
  ctx.restore();

  // Compute crate position smoothly along [0, displacement]
  const startCrateX = trackStartX + 16;
  const maxTravelPx = Math.min(displacement * pxPerMeter, trackWidth - 90);
  const currentTravelPx = maxTravelPx * progress;
  const crateW = 82;
  const crateH = 54;
  const wheelR = isFriction ? 0 : 8;
  const crateX = startCrateX + currentTravelPx;
  const crateY = trackY - crateH - wheelR * 2;
  const anchorX = crateX + crateW * 0.52;
  const anchorY = crateY + crateH * 0.45;

  // Ghost starting outline showing origin position x = 0
  ctx.save();
  ctx.setLineDash([5, 4]);
  ctx.strokeStyle = 'rgba(2, 132, 199, 0.35)';
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, startCrateX, crateY, crateW, crateH, 8);
  ctx.stroke();
  ctx.restore();

  // Calibrated Displacement Vector s (Sky Blue) below the track
  const dispArrowY = trackY + 48;
  const dispX1 = startCrateX + crateW / 2;
  const dispX2 = startCrateX + crateW / 2 + Math.max(24, maxTravelPx);
  drawArrow(ctx, dispX1, dispArrowY, dispX2, dispArrowY, '#0284c7', 3.5, 13);
  drawLabelPill(
    ctx,
    `${t.m1.displacementVec} = ${formatNum(displacement, 1)} m`,
    (dispX1 + dispX2) / 2,
    dispArrowY + 24,
    '#e0f2fe',
    '#7dd3fc',
    '#0369a1'
  );

  // Subtle horizontal reference line from anchor to right (direction of displacement)
  const rad = (angle * Math.PI) / 180;
  const cosVal = Math.abs(angle - 90) < 0.01 ? 0 : Math.cos(rad);
  const sinVal = Math.sin(rad);

  // Protractor Arc centered on anchor
  const protRadius = Math.min(118, Math.max(84, h * 0.24));
  ctx.save();
  // Soft glass semicircle
  ctx.beginPath();
  ctx.arc(anchorX, anchorY, protRadius, Math.PI, 0, false);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.76)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(14, 165, 233, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Angle wedge highlight
  const wedgeColor =
    cosVal > 0.001
      ? 'rgba(5, 150, 105, 0.16)'
      : cosVal < -0.001
        ? 'rgba(225, 29, 72, 0.15)'
        : 'rgba(2, 132, 199, 0.14)';
  ctx.beginPath();
  ctx.moveTo(anchorX, anchorY);
  ctx.arc(anchorX, anchorY, protRadius * 0.64, 0, -rad, true);
  ctx.closePath();
  ctx.fillStyle = wedgeColor;
  ctx.fill();

  // Protractor degree ticks
  for (let d = 0; d <= 180; d += 15) {
    const r = (d * Math.PI) / 180;
    const isMajor = d % 30 === 0;
    const rInner = protRadius - (isMajor ? 10 : 5);
    ctx.strokeStyle = d === 90 ? '#0284c7' : isMajor ? '#64748b' : '#cbd5e1';
    ctx.lineWidth = d === 90 ? 2 : 1;
    ctx.beginPath();
    ctx.moveTo(anchorX + Math.cos(r) * rInner, anchorY - Math.sin(r) * rInner);
    ctx.lineTo(anchorX + Math.cos(r) * protRadius, anchorY - Math.sin(r) * protRadius);
    ctx.stroke();

    if (d % 45 === 0 || d === 90) {
      const labelR = protRadius + 15;
      ctx.font = '600 10px "IBM Plex Mono", monospace';
      ctx.fillStyle = d === 90 ? '#0369a1' : '#64748b';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${d}°`, anchorX + Math.cos(r) * labelR, anchorY - Math.sin(r) * labelR);
    }
  }
  ctx.restore();

  // Draw Crate Body
  ctx.save();
  const crateGrad = ctx.createLinearGradient(crateX, crateY, crateX, crateY + crateH);
  crateGrad.addColorStop(0, '#ffffff');
  crateGrad.addColorStop(1, '#dbeafe');
  drawRoundedRect(ctx, crateX, crateY, crateW, crateH, 8);
  ctx.fillStyle = crateGrad;
  ctx.fill();
  ctx.strokeStyle = '#0369a1';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Structural cross-brace details on crate
  ctx.strokeStyle = 'rgba(3, 105, 161, 0.2)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(crateX + 10, crateY + 10);
  ctx.lineTo(crateX + crateW - 10, crateY + crateH - 10);
  ctx.moveTo(crateX + crateW - 10, crateY + 10);
  ctx.lineTo(crateX + 10, crateY + crateH - 10);
  ctx.stroke();

  // Wheels (when low-friction cart) or heat friction shimmer (when friction)
  if (!isFriction) {
    [crateX + 18, crateX + crateW - 18].forEach((wx) => {
      const wy = trackY - wheelR;
      ctx.beginPath();
      ctx.arc(wx, wy, wheelR, 0, Math.PI * 2);
      ctx.fillStyle = '#0f172a';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(wx, wy, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#38bdf8';
      ctx.fill();
    });
  } else {
    // Friction heat ripples under the sliding box
    ctx.strokeStyle = 'rgba(225, 29, 72, 0.55)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 4; i++) {
      const hx = crateX + 12 + i * 19;
      ctx.beginPath();
      ctx.moveTo(hx, trackY - 2);
      ctx.quadraticCurveTo(hx - 4, trackY - 7, hx + 2, trackY - 11);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Direction of motion vector right from anchor (dashed sky guide)
  drawArrow(ctx, anchorX, anchorY, anchorX + protRadius * 0.92, anchorY, '#0284c7', 2.2, 9, true);

  // Force vector length scales smoothly with F (10..200 N)
  const vecLen = 68 + ((force - 10) / 190) * Math.min(108, protRadius * 0.95);
  const fxEnd = anchorX + Math.cos(rad) * vecLen;
  const fyEnd = anchorY - Math.sin(rad) * vecLen;

  // Store handle for drag hit-test
  dragOriginRef.current = { x: anchorX, y: anchorY, handleX: fxEnd, handleY: fyEnd };

  // Component projections
  const compXEnd = anchorX + cosVal * vecLen;
  if (Math.abs(cosVal) > 0.02) {
    // Vertical drop dashed guide
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(fxEnd, fyEnd);
    ctx.lineTo(compXEnd, anchorY);
    ctx.stroke();
    ctx.restore();

    // Horizontal effective component F cos θ
    const effColor = cosVal > 0 ? '#059669' : '#e11d48';
    drawArrow(ctx, anchorX, anchorY, compXEnd, anchorY, effColor, 3, 10, true);
    drawLabelPill(
      ctx,
      `F cos θ = ${formatNum(force * cosVal, 1)} N`,
      (anchorX + compXEnd) / 2,
      anchorY + 26,
      cosVal > 0 ? '#ecfdf5' : '#fff1f2',
      cosVal > 0 ? '#6ee7b7' : '#fda4af',
      cosVal > 0 ? '#065f46' : '#9f1239'
    );
  } else {
    // Exact 90° right-angle marker
    drawRightAngleSymbol(ctx, anchorX, anchorY, 1, 0, 0, -1, 16, '#0284c7');
  }

  // Subtle vertical component guide when sin θ > 0.1
  if (sinVal > 0.1 && Math.abs(cosVal) > 0.02) {
    ctx.save();
    ctx.setLineDash([3, 4]);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(anchorX, anchorY);
    ctx.lineTo(anchorX, fyEnd);
    ctx.stroke();
    ctx.restore();
  }

  // Main Applied Force Vector (Emerald Green, or Rose for friction)
  const mainForceColor = isFriction ? '#e11d48' : '#059669';
  drawArrow(ctx, anchorX, anchorY, fxEnd, fyEnd, mainForceColor, 4, 14);

  // Interactive Drag Handle on Force tip (only in free mode)
  if (!isFriction) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(fxEnd, fyEnd, 11, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(5, 150, 105, 0.18)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(fxEnd, fyEnd, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#059669';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
  }

  // Anchor pivot dot
  ctx.save();
  ctx.beginPath();
  ctx.arc(anchorX, anchorY, 5, 0, Math.PI * 2);
  ctx.fillStyle = '#0f172a';
  ctx.fill();
  ctx.restore();

  // Force label near tip
  const labelOffsetX = Math.cos(rad) * 28;
  const labelOffsetY = -Math.sin(rad) * 24 - 14;
  drawLabelPill(
    ctx,
    isFriction
      ? `${t.m1.frictionForce} = ${formatNum(force, 0)} N`
      : `F = ${formatNum(force, 0)} N (${angle}°)`,
    Math.min(w - 80, Math.max(80, fxEnd + labelOffsetX)),
    Math.max(28, fyEnd + labelOffsetY),
    isFriction ? '#fff1f2' : '#ecfdf5',
    isFriction ? '#fda4af' : '#6ee7b7',
    isFriction ? '#9f1239' : '#065f46'
  );
}

function drawLoadHeadScenario(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  force: number,
  displacement: number,
  progress: number,
  walkPhase: number,
  t: (typeof DICTIONARY)['bn']
) {
  const groundY = h * 0.76;
  const startX = Math.max(70, w * 0.14);
  const travelW = Math.max(180, w - startX * 2 - 40);
  const px = startX + travelW * progress;

  // Ground line
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(0, groundY, w, h - groundY);
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(30, groundY);
  ctx.lineTo(w - 30, groundY);
  ctx.stroke();

  // Stylized scientific walking figure
  const hipY = groundY - 58;
  const shoulderY = hipY - 52;
  const headY = shoulderY - 22;
  const stride = Math.sin(walkPhase) * 18;
  const armSwing = Math.cos(walkPhase) * 12;

  ctx.save();
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Legs
  ctx.beginPath();
  ctx.moveTo(px, hipY);
  ctx.lineTo(px + stride * 0.5, groundY - 28);
  ctx.lineTo(px + stride, groundY - 2);
  ctx.moveTo(px, hipY);
  ctx.lineTo(px - stride * 0.5, groundY - 28);
  ctx.lineTo(px - stride, groundY - 2);
  ctx.stroke();

  // Torso
  ctx.beginPath();
  ctx.moveTo(px, hipY);
  ctx.lineTo(px, shoulderY);
  ctx.stroke();

  // Arms raised supporting the load
  ctx.beginPath();
  ctx.moveTo(px, shoulderY + 6);
  ctx.lineTo(px + 22, shoulderY - 12);
  ctx.lineTo(px + 18, headY - 18);
  ctx.moveTo(px, shoulderY + 6);
  ctx.lineTo(px - 22, shoulderY - 12 + armSwing * 0.08);
  ctx.lineTo(px - 18, headY - 18);
  ctx.stroke();

  // Head
  ctx.beginPath();
  ctx.arc(px, headY, 15, 0, Math.PI * 2);
  ctx.fillStyle = '#f8fafc';
  ctx.fill();
  ctx.stroke();

  // Heavy Load Box on Head
  const boxW = 68;
  const boxH = 38;
  const boxX = px - boxW / 2;
  const boxY = headY - 16 - boxH;
  drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 7);
  ctx.fillStyle = '#dbeafe';
  ctx.fill();
  ctx.strokeStyle = '#0369a1';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.restore();

  // Force Vector (Upward 90°) & Displacement Vector (Horizontal Right)
  const originX = px;
  const originY = boxY + boxH / 2;
  const forceLen = Math.min(110, Math.max(68, 55 + force * 0.28));
  drawArrow(ctx, originX, originY, originX, originY - forceLen, '#059669', 4, 13);
  drawArrow(ctx, originX, originY, originX + 120, originY, '#0284c7', 4, 13);
  drawRightAngleSymbol(ctx, originX, originY, 1, 0, 0, -1, 18, '#0284c7');

  drawLabelPill(
    ctx,
    `${t.m1.normalForce} = ${formatNum(force, 0)} N (↑)`,
    originX,
    Math.max(26, originY - forceLen - 18),
    '#ecfdf5',
    '#6ee7b7',
    '#065f46'
  );
  drawLabelPill(
    ctx,
    `${t.m1.displacementVec} = ${formatNum(displacement, 1)} m (→)`,
    Math.min(w - 95, originX + 128),
    originY + 26,
    '#e0f2fe',
    '#7dd3fc',
    '#0369a1'
  );
  drawLabelPill(
    ctx,
    'θ = 90° ⇒ W = Fs cos 90° = 0 J',
    w / 2,
    groundY + 42,
    '#ffffff',
    '#94a3b8',
    '#0f172a'
  );
}

function drawCircularScenario(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  force: number,
  displacement: number,
  orbitAngle: number,
  t: (typeof DICTIONARY)['bn']
) {
  const cx = w * 0.5;
  const cy = h * 0.5;
  const R = Math.min(w, h) * 0.31;

  // Circular path
  ctx.save();
  ctx.setLineDash([7, 5]);
  ctx.strokeStyle = 'rgba(2, 132, 199, 0.55)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Center pivot
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 8, 0, Math.PI * 2);
  ctx.fillStyle = '#0f172a';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy, 3, 0, Math.PI * 2);
  ctx.fillStyle = '#38bdf8';
  ctx.fill();
  ctx.restore();

  // Orbiting mass position
  const mx = cx + Math.cos(orbitAngle) * R;
  const my = cy + Math.sin(orbitAngle) * R;

  // String / Radius line
  ctx.save();
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(mx, my);
  ctx.stroke();
  ctx.restore();

  // Unit vectors: inward radial (u) and tangent (v)
  const ux = -Math.cos(orbitAngle);
  const uy = -Math.sin(orbitAngle);
  const vx = -Math.sin(orbitAngle);
  const vy = Math.cos(orbitAngle);

  const fcLen = Math.min(R * 0.78, 56 + force * 0.25);
  const dsLen = 84;

  // Centripetal Force Vector Fc (Emerald, toward center)
  drawArrow(ctx, mx, my, mx + ux * fcLen, my + uy * fcLen, '#059669', 4, 13);
  // Tangential Infinitesimal Displacement Vector ds (Sky Blue)
  drawArrow(ctx, mx, my, mx + vx * dsLen, my + vy * dsLen, '#0284c7', 4, 13);
  // Right-angle square rotating live with mass!
  drawRightAngleSymbol(ctx, mx, my, ux, uy, vx, vy, 16, '#0284c7');

  // Orbiting Mass Sphere
  ctx.save();
  ctx.beginPath();
  ctx.arc(mx, my, 15, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#0369a1';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#0f172a';
  ctx.font = '700 11px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('m', mx, my + 0.5);
  ctx.restore();

  // Vector labels
  drawLabelPill(
    ctx,
    `${t.m1.centripetalForce} = ${formatNum(force, 0)} N`,
    cx + (mx - cx) * 0.42,
    cy + (my - cy) * 0.42 - 18,
    '#ecfdf5',
    '#6ee7b7',
    '#065f46'
  );
  drawLabelPill(
    ctx,
    `${t.m1.velocityTangent} (s = ${formatNum(displacement, 1)} m)`,
    Math.min(w - 86, Math.max(86, mx + vx * (dsLen + 26))),
    Math.min(h - 32, Math.max(30, my + vy * (dsLen + 22))),
    '#e0f2fe',
    '#7dd3fc',
    '#0369a1'
  );
  drawLabelPill(
    ctx,
    'Fc ⊥ ds (θ = 90°) ⇒ W = 0 J',
    cx,
    h - 26,
    '#ffffff',
    '#94a3b8',
    '#0f172a'
  );
}

function drawLiftingScenario(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  force: number,
  displacement: number,
  liftPhase: number,
  t: (typeof DICTIONARY)['bn']
) {
  const groundY = h * 0.84;
  const topY = h * 0.2;
  const cx = w * 0.5;
  const liftRange = groundY - topY - 70;
  const scaledLift = Math.min(liftRange, (displacement / 20) * liftRange + 35);
  const currentLift = scaledLift * liftPhase;

  // Ground
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(0, groundY, w, h - groundY);
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(40, groundY);
  ctx.lineTo(w - 40, groundY);
  ctx.stroke();

  // Vertical ruler on left of object
  const rulerX = cx - 125;
  ctx.save();
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(rulerX, groundY);
  ctx.lineTo(rulerX, groundY - scaledLift - 30);
  ctx.stroke();
  drawArrow(ctx, rulerX, groundY - 4, rulerX, groundY - scaledLift, '#0284c7', 3.5, 12);
  drawLabelPill(
    ctx,
    `h = ${formatNum(displacement, 1)} m ↑`,
    rulerX,
    groundY - scaledLift / 2,
    '#e0f2fe',
    '#7dd3fc',
    '#0369a1'
  );
  ctx.restore();

  // Lifted Mass Block
  const boxW = 78;
  const boxH = 54;
  const boxX = cx - boxW / 2;
  const boxY = groundY - boxH - currentLift;
  const centerY = boxY + boxH / 2;

  // Ghost at ground
  ctx.save();
  ctx.setLineDash([5, 4]);
  ctx.strokeStyle = 'rgba(2, 132, 199, 0.35)';
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, boxX, groundY - boxH, boxW, boxH, 8);
  ctx.stroke();
  ctx.restore();

  // Lift cable from top
  ctx.save();
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(cx, 18);
  ctx.lineTo(cx, boxY);
  ctx.stroke();
  ctx.restore();

  // Box body
  ctx.save();
  drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 8);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#0369a1';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.fillStyle = '#0f172a';
  ctx.font = '700 13px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('mg', cx, centerY);
  ctx.restore();

  const vecLen = Math.min(82, 46 + force * 0.2);

  // Upward Applied Hand Force (+mgh, θ = 0°)
  drawArrow(ctx, cx, boxY, cx, boxY - vecLen, '#059669', 4, 13);
  drawLabelPill(
    ctx,
    `F_hand = ${formatNum(force, 0)} N (θ = 0°)`,
    cx + 120,
    Math.max(28, boxY - vecLen * 0.55),
    '#ecfdf5',
    '#6ee7b7',
    '#065f46'
  );

  // Downward Gravity Force (-mgh, θ = 180°)
  drawArrow(ctx, cx, boxY + boxH, cx, Math.min(h - 24, boxY + boxH + vecLen), '#e11d48', 4, 13);
  drawLabelPill(
    ctx,
    `F_g = mg = ${formatNum(force, 0)} N (θ = 180°)`,
    cx + 128,
    Math.min(h - 30, boxY + boxH + vecLen * 0.55),
    '#fff1f2',
    '#fda4af',
    '#9f1239'
  );

  const workMag = force * displacement;
  drawLabelPill(
    ctx,
    `W_hand = +${formatNum(workMag, 0)} J   |   W_gravity = −${formatNum(workMag, 0)} J`,
    cx,
    groundY + 34,
    '#ffffff',
    '#7dd3fc',
    '#0f172a'
  );
}
