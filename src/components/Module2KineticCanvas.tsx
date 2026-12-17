import React, { useEffect, useRef } from 'react';
import { Lang, PLANK_ENERGY_J, PLANK_RESIST_FORCE_N } from '../types';
import { DICTIONARY, formatNum } from '../i18n';
import { drawArrow, drawGrid, drawLabelPill, drawRoundedRect } from '../utils/canvasDraw';

interface Splinter {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  size: number;
  rot: number;
}

interface Module2KineticCanvasProps {
  lang: Lang;
  mass: number;
  velocity: number;
  launchTrigger: number;
  compareBaseline: { mass: number; velocity: number } | null;
  onVelocitySelect: (v: number) => void;
}

export const Module2KineticCanvas: React.FC<Module2KineticCanvasProps> = ({
  lang,
  mass,
  velocity,
  launchTrigger,
  compareBaseline,
  onVelocitySelect,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const stateRef = useRef({
    lang,
    mass,
    velocity,
    compareBaseline,
  });
  stateRef.current = { lang, mass, velocity, compareBaseline };

  const graphBoundsRef = useRef({ x: 60, y: 260, w: 400, h: 150 });

  const simRef = useRef({
    phase: 'flying' as 'flying' | 'penetrating' | 'stopped',
    projX: 0,
    planksCleared: 0,
    targetPlanks: 1,
    splinters: [] as Splinter[],
    lastPlankSpawned: 0,
    currentFrac: 0,
  });

  // Trigger a fresh ballistic shot whenever launchTrigger increments or mass/velocity shifts
  useEffect(() => {
    const ek = 0.5 * mass * velocity * velocity;
    const targetPlanks = ek / PLANK_ENERGY_J;
    simRef.current = {
      phase: 'flying',
      projX: 0,
      planksCleared: 0,
      targetPlanks,
      splinters: [],
      lastPlankSpawned: 0,
      currentFrac: 0,
    };
  }, [launchTrigger, mass, velocity]);

  const handleCanvasPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const gb = graphBoundsRef.current;
    // Allow clicking/dragging along the bottom Ek vs v parabola graph to scrub velocity directly!
    if (px >= gb.x && px <= gb.x + gb.w && py >= gb.y - 12 && py <= gb.y + gb.h + 18) {
      const ratio = Math.max(0, Math.min(1, (px - gb.x) / gb.w));
      const newV = Math.round(Math.max(5, Math.min(100, ratio * 100)));
      onVelocitySelect(newV);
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
      const h = Math.max(480, Math.floor(rect.height));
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

      drawGrid(ctx, w, h, 32, 'rgba(14, 165, 233, 0.08)');

      const splitY = Math.round(h * 0.54);

      // Divider line between Top Ballistic Rig & Bottom Parabolic Graph
      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(16, splitY);
      ctx.lineTo(w - 16, splitY);
      ctx.stroke();

      // ================= TOP HALF: BALLISTIC PLANK PENETRATION =================
      const ek = 0.5 * s.mass * s.velocity * s.velocity;
      const totalPlanks = ek / PLANK_ENERGY_J;
      const maxVisiblePlanks = 12;
      const visibleTarget = Math.min(totalPlanks, maxVisiblePlanks);

      // Title
      ctx.fillStyle = '#0f172a';
      ctx.font = '700 13px "Plus Jakarta Sans", "Hind Siliguri", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(t.m2.plankRigTitle, 20, 24);

      const railY = splitY * 0.56;
      const barrelX = 24;
      const barrelW = 72;
      const firstPlankX = Math.max(150, w * 0.25);
      const rightMargin = 28;
      const availPlankW = Math.max(180, w - firstPlankX - rightMargin);
      const plankSlotW = availPlankW / maxVisiblePlanks;
      const plankDrawW = Math.max(12, plankSlotW * 0.66);
      const plankH = Math.min(120, splitY * 0.52);
      const plankTop = railY - plankH / 2;

      // Advance projectile physics cleanly
      const sim = simRef.current;
      const muzzleX = barrelX + barrelW;

      if (sim.phase === 'flying') {
        const flySpeed = 240 + s.velocity * 5.2;
        sim.projX += flySpeed * dt;
        if (muzzleX + sim.projX >= firstPlankX) {
          sim.phase = 'penetrating';
          sim.currentFrac = 0;
        }
      } else if (sim.phase === 'penetrating') {
        const remaining = Math.max(0, visibleTarget - sim.currentFrac);
        // Smooth deceleration proportional to sqrt(remaining energy) -> true v(x) physics!
        const speedPlanksPerSec = Math.max(0.65, Math.sqrt(remaining) * 4.4);
        sim.currentFrac = Math.min(visibleTarget, sim.currentFrac + speedPlanksPerSec * dt);
        sim.planksCleared = sim.currentFrac;

        // Spawn wood splinters as each plank is punctured
        const crossed = Math.floor(sim.currentFrac + 0.15);
        while (sim.lastPlankSpawned < crossed && sim.lastPlankSpawned < maxVisiblePlanks) {
          const sx = firstPlankX + sim.lastPlankSpawned * plankSlotW + plankDrawW;
          for (let i = 0; i < 6; i++) {
            sim.splinters.push({
              x: sx,
              y: railY + (Math.random() - 0.5) * 18,
              vx: 60 + Math.random() * 140,
              vy: (Math.random() - 0.5) * 140,
              life: 1,
              size: 3 + Math.random() * 4,
              rot: Math.random() * Math.PI,
            });
          }
          sim.lastPlankSpawned++;
        }

        if (sim.currentFrac >= visibleTarget - 0.002) {
          sim.currentFrac = visibleTarget;
          sim.phase = 'stopped';
        }
      }

      // Update wood splinters
      for (let i = sim.splinters.length - 1; i >= 0; i--) {
        const p = sim.splinters[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 320 * dt;
        p.life -= dt * 1.9;
        if (p.life <= 0) sim.splinters.splice(i, 1);
      }

      // Draw Bench Base under planks
      ctx.fillStyle = '#e2e8f0';
      drawRoundedRect(ctx, firstPlankX - 10, plankTop + plankH, availPlankW + 16, 12, 4);
      ctx.fill();

      // Draw Wooden Planks (1..12)
      for (let i = 0; i < maxVisiblePlanks; i++) {
        const px = firstPlankX + i * plankSlotW;
        const penAmount = Math.max(0, Math.min(1, sim.currentFrac - i));

        // Wood plank gradient
        const woodGrad = ctx.createLinearGradient(px, plankTop, px + plankDrawW, plankTop);
        woodGrad.addColorStop(0, '#fde68a');
        woodGrad.addColorStop(0.5, '#f59e0b');
        woodGrad.addColorStop(1, '#d97706');

        ctx.save();
        drawRoundedRect(ctx, px, plankTop, plankDrawW, plankH, 3);
        ctx.fillStyle = woodGrad;
        ctx.fill();
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Subtle wood grain lines
        ctx.strokeStyle = 'rgba(146, 64, 14, 0.22)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(px + plankDrawW * 0.35, plankTop + 6);
        ctx.lineTo(px + plankDrawW * 0.35, plankTop + plankH - 6);
        ctx.moveTo(px + plankDrawW * 0.7, plankTop + 10);
        ctx.lineTo(px + plankDrawW * 0.7, plankTop + plankH - 10);
        ctx.stroke();

        // Bore tunnel cut through penetrated plank
        if (penAmount > 0.02) {
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(px - 0.5, railY - 5, plankDrawW * penAmount + 1, 10);
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(px - 0.5, railY - 1.5, plankDrawW * penAmount + 1, 3);
        }

        // Plank number below bench
        ctx.fillStyle = penAmount >= 0.99 ? '#059669' : '#475569';
        ctx.font = '700 10px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`${i + 1}`, px + plankDrawW / 2, plankTop + plankH + 24);

        // Highlight classic quadratic milestones: 1 (v), 4 (2v), 9 (3v)
        if (i === 0 || i === 3 || i === 8) {
          const tag = i === 0 ? '1× (v)' : i === 3 ? '4× (2v)' : '9× (3v)';
          ctx.fillStyle = penAmount >= 0.99 ? '#059669' : '#0284c7';
          ctx.font = '600 10px "IBM Plex Mono", monospace';
          ctx.fillText(tag, px + plankDrawW / 2, plankTop - 8);
        }
        ctx.restore();
      }

      // Draw Launcher Barrel on left
      ctx.save();
      const barrelGrad = ctx.createLinearGradient(0, railY - 16, 0, railY + 16);
      barrelGrad.addColorStop(0, '#334155');
      barrelGrad.addColorStop(0.5, '#0f172a');
      barrelGrad.addColorStop(1, '#1e293b');
      drawRoundedRect(ctx, barrelX, railY - 15, barrelW, 30, 6);
      ctx.fillStyle = barrelGrad;
      ctx.fill();
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Launcher mount
      ctx.fillStyle = '#64748b';
      drawRoundedRect(ctx, barrelX + 10, railY + 15, 42, 22, 4);
      ctx.fill();
      ctx.restore();

      // Compute projectile x coordinate
      let bulletX = muzzleX + sim.projX;
      if (sim.phase !== 'flying') {
        const whole = Math.floor(sim.currentFrac);
        const rem = sim.currentFrac - whole;
        bulletX = firstPlankX + whole * plankSlotW + rem * plankDrawW;
        if (sim.currentFrac >= maxVisiblePlanks) {
          bulletX = firstPlankX + maxVisiblePlanks * plankSlotW + 8;
        }
      }

      // Velocity / trajectory streak behind bullet
      ctx.save();
      const streakGrad = ctx.createLinearGradient(muzzleX, railY, bulletX, railY);
      streakGrad.addColorStop(0, 'rgba(5, 150, 105, 0.05)');
      streakGrad.addColorStop(1, 'rgba(5, 150, 105, 0.65)');
      ctx.strokeStyle = streakGrad;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(muzzleX, railY);
      ctx.lineTo(bulletX, railY);
      ctx.stroke();
      ctx.restore();

      // Draw Projectile
      ctx.save();
      ctx.fillStyle = '#059669';
      ctx.strokeStyle = '#064e3b';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(bulletX + 12, railY);
      ctx.quadraticCurveTo(bulletX + 6, railY - 7, bulletX - 10, railY - 6);
      ctx.lineTo(bulletX - 10, railY + 6);
      ctx.quadraticCurveTo(bulletX + 6, railY + 7, bulletX + 12, railY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Draw Wood Splinters
      sim.splinters.forEach((p) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = '#b45309';
        ctx.fillRect(-p.size, -p.size * 0.35, p.size * 2, p.size * 0.7);
        ctx.restore();
      });

      // Live Remaining Kinetic Energy Pill & Overflow Badge
      const remRatio =
        totalPlanks <= 0
          ? 0
          : sim.phase === 'flying'
            ? 1
            : Math.max(0, 1 - sim.currentFrac / Math.max(totalPlanks, 0.0001));
      const remEk = ek * remRatio;

      drawLabelPill(
        ctx,
        sim.phase === 'stopped'
          ? `${t.m2.stoppedAt}: ${formatNum(totalPlanks, 2)} ${t.m2.planksUnit}`
          : `${t.m2.remainingEk}: ${formatNum(remEk, 0)} J`,
        Math.min(w - 110, Math.max(125, bulletX)),
        plankTop + plankH + 45,
        sim.phase === 'stopped' ? '#ecfdf5' : '#e0f2fe',
        sim.phase === 'stopped' ? '#6ee7b7' : '#7dd3fc',
        sim.phase === 'stopped' ? '#065f46' : '#0369a1'
      );

      if (totalPlanks > maxVisiblePlanks) {
        drawLabelPill(
          ctx,
          `+${formatNum(totalPlanks - maxVisiblePlanks, 1)} → (${formatNum(totalPlanks, 1)} total)`,
          w - 108,
          26,
          '#ecfdf5',
          '#6ee7b7',
          '#065f46'
        );
      }

      // ================= BOTTOM HALF: LIVE Ek vs v PARABOLIC GRAPH =================
      const gTop = splitY + 34;
      const gLeft = 68;
      const gRight = w - 28;
      const gBottom = h - 38;
      const gW = Math.max(160, gRight - gLeft);
      const gH = Math.max(100, gBottom - gTop);
      graphBoundsRef.current = { x: gLeft, y: gTop, w: gW, h: gH };

      ctx.fillStyle = '#0f172a';
      ctx.font = '700 13px "Plus Jakarta Sans", "Hind Siliguri", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(t.m2.graphTitle, 20, splitY + 22);

      // Graph Plot Background
      drawRoundedRect(ctx, gLeft, gTop, gW, gH, 8);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.fill();
      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Dynamic Y max scales cleanly with current mass so parabola uses full vertical space
      const maxEkAxis = Math.max(100, 0.5 * s.mass * 100 * 100);

      // Horizontal grid lines & Y-axis labels
      ctx.font = '500 10px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#475569';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      for (let step = 0; step <= 4; step++) {
        const y = gBottom - (step / 4) * gH;
        const val = (step / 4) * maxEkAxis;
        ctx.strokeStyle = 'rgba(14, 165, 233, 0.14)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(gLeft, y);
        ctx.lineTo(gRight, y);
        ctx.stroke();

        const label = val >= 1000 ? `${(val / 1000).toFixed(1)}k` : `${Math.round(val)}`;
        ctx.fillText(label, gLeft - 8, y);
      }

      // Vertical grid lines & X-axis labels (0..100 m/s)
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      for (let vTick = 0; vTick <= 100; vTick += 20) {
        const x = gLeft + (vTick / 100) * gW;
        ctx.strokeStyle = 'rgba(14, 165, 233, 0.14)';
        ctx.beginPath();
        ctx.moveTo(x, gTop);
        ctx.lineTo(x, gBottom);
        ctx.stroke();
        ctx.fillStyle = '#475569';
        ctx.fillText(`${vTick}`, x, gBottom + 7);
      }

      // Axis Titles
      ctx.fillStyle = '#0369a1';
      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText('v (m/s)', gRight, gBottom + 21);
      ctx.textAlign = 'left';
      ctx.fillText('Eₖ (J)', gLeft + 6, gTop + 12);

      // Shaded area under parabola up to current v
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(gLeft, gBottom);
      const samples = 60;
      for (let i = 0; i <= samples; i++) {
        const vv = (i / samples) * s.velocity;
        const ee = 0.5 * s.mass * vv * vv;
        const px = gLeft + (vv / 100) * gW;
        const py = gBottom - (ee / maxEkAxis) * gH;
        ctx.lineTo(px, py);
      }
      ctx.lineTo(gLeft + (s.velocity / 100) * gW, gBottom);
      ctx.closePath();
      const areaGrad = ctx.createLinearGradient(0, gTop, 0, gBottom);
      areaGrad.addColorStop(0, 'rgba(5, 150, 105, 0.24)');
      areaGrad.addColorStop(1, 'rgba(5, 150, 105, 0.03)');
      ctx.fillStyle = areaGrad;
      ctx.fill();
      ctx.restore();

      // Parabolic Curve Ek = 1/2 m v^2
      ctx.save();
      ctx.strokeStyle = '#059669';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i <= 100; i++) {
        const vv = i;
        const ee = 0.5 * s.mass * vv * vv;
        const px = gLeft + (vv / 100) * gW;
        const py = gBottom - (ee / maxEkAxis) * gH;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();

      // Ghost Baseline Comparison Marker (when user pressed 2v, 3v, or 2m)
      if (s.compareBaseline) {
        const bv = s.compareBaseline.velocity;
        const be = 0.5 * s.compareBaseline.mass * bv * bv;
        const bx = gLeft + (bv / 100) * gW;
        const by = Math.max(gTop, gBottom - (be / maxEkAxis) * gH);
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(bx, gBottom);
        ctx.lineTo(bx, by);
        ctx.lineTo(gLeft, by);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(bx, by, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }

      // Active Glowing Tracking Dot
      const curX = gLeft + (s.velocity / 100) * gW;
      const curY = gBottom - (ek / maxEkAxis) * gH;

      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(5, 150, 105, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(curX, gBottom);
      ctx.lineTo(curX, curY);
      ctx.lineTo(gLeft, curY);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.beginPath();
      ctx.arc(curX, curY, 11, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(5, 150, 105, 0.22)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(curX, curY, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#059669';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.restore();

      // Floating coordinate tag on active dot
      const tagX = Math.min(gRight - 82, Math.max(gLeft + 84, curX));
      const tagY = curY < gTop + 34 ? curY + 26 : curY - 22;
      drawLabelPill(
        ctx,
        `v=${s.velocity} m/s · Eₖ=${ek >= 1000 ? `${(ek / 1000).toFixed(2)} kJ` : `${formatNum(ek, 0)} J`}`,
        tagX,
        tagY,
        '#ecfdf5',
        '#6ee7b7',
        '#065f46'
      );

      // Subtle arrow noting Work-Energy relation
      drawArrow(ctx, barrelX + 18, plankTop - 6, barrelX + 86, plankTop - 6, '#0284c7', 2.4, 8);
      ctx.fillStyle = '#0369a1';
      ctx.font = '600 10px "IBM Plex Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`v = ${s.velocity} m/s`, barrelX + 18, plankTop - 16);

      // Resistive force legend top-right
      ctx.fillStyle = '#64748b';
      ctx.font = '500 11px "IBM Plex Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`F_resist = ${PLANK_RESIST_FORCE_N} N`, w - 20, splitY + 22);

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  return (
    <div ref={containerRef} className="relative flex-1 min-h-[500px] select-none overflow-hidden">
      <canvas
        ref={canvasRef}
        onPointerDown={handleCanvasPointer}
        className="block w-full h-full cursor-pointer touch-none"
      />
    </div>
  );
};
