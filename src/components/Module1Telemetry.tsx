import React from 'react';
import { Lang, WorkScenario } from '../types';
import { DICTIONARY, formatNum } from '../i18n';

interface Module1TelemetryProps {
  lang: Lang;
  force: number;
  angle: number;
  displacement: number;
  scenario: WorkScenario;
}

export const Module1Telemetry: React.FC<Module1TelemetryProps> = ({
  lang,
  force,
  angle,
  displacement,
  scenario,
}) => {
  const t = DICTIONARY[lang];
  const rad = (angle * Math.PI) / 180;
  const cosVal = Math.abs(angle - 90) < 0.01 ? 0 : Math.cos(rad);
  const sinVal = Math.sin(rad);

  const effForce = force * cosVal;
  const perpForce = force * sinVal;
  const work = scenario === 'lifting' ? force * displacement : force * displacement * cosVal;

  const isPositive = scenario !== 'lifting' && cosVal > 0.001;
  const isNegative = scenario !== 'lifting' && cosVal < -0.001;
  const isZero = scenario !== 'lifting' && Math.abs(cosVal) <= 0.001;

  // Mini SVG W(θ) cosine curve points (0°..180°)
  const svgW = 264;
  const svgH = 96;
  const padX = 24;
  const padY = 14;
  const plotW = svgW - padX * 2;
  const plotH = svgH - padY * 2;
  const midY = padY + plotH / 2;

  const curvePts: string[] = [];
  for (let d = 0; d <= 180; d += 4) {
    const x = padX + (d / 180) * plotW;
    const y = midY - Math.cos((d * Math.PI) / 180) * (plotH * 0.44);
    curvePts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }

  const posFillPts = [`${padX},${midY}`];
  for (let d = 0; d <= 90; d += 4) {
    const x = padX + (d / 180) * plotW;
    const y = midY - Math.cos((d * Math.PI) / 180) * (plotH * 0.44);
    posFillPts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  posFillPts.push(`${padX + plotW / 2},${midY}`);

  const negFillPts = [`${padX + plotW / 2},${midY}`];
  for (let d = 90; d <= 180; d += 4) {
    const x = padX + (d / 180) * plotW;
    const y = midY - Math.cos((d * Math.PI) / 180) * (plotH * 0.44);
    negFillPts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  negFillPts.push(`${padX + plotW},${midY}`);

  const dotX = padX + (angle / 180) * plotW;
  const dotY = midY - cosVal * (plotH * 0.44);

  return (
    <div className="space-y-5">
      {/* Primary Joule Readout */}
      <div>
        <div className="text-xs font-semibold text-slate-500">{t.m1.workDone}</div>
        {scenario === 'lifting' ? (
          <div className="mt-1.5 space-y-1.5">
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-semibold text-emerald-700">{t.m1.handWork}</span>
              <span className="font-mono-num text-xl font-extrabold text-emerald-700">
                +{formatNum(work, 1)} J
              </span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-semibold text-rose-700">{t.m1.gravityWork}</span>
              <span className="font-mono-num text-xl font-extrabold text-rose-700">
                −{formatNum(work, 1)} J
              </span>
            </div>
          </div>
        ) : (
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <div
              className={`font-mono-num text-3xl font-extrabold tracking-tight ${
                isPositive ? 'text-emerald-700' : isNegative ? 'text-rose-600' : 'text-slate-900'
              }`}
            >
              {work > 0 ? '+' : ''}
              {formatNum(work, 1)} <span className="text-lg font-bold">J</span>
            </div>
            <span className="font-mono-num text-xs font-semibold text-slate-500">
              {formatNum(work / 1000, 3)} kJ
            </span>
          </div>
        )}

        {/* Explicit Classification Line */}
        {scenario !== 'lifting' && (
          <div
            className={`mt-2.5 text-xs font-semibold px-3 py-2 rounded-xl border ${
              isPositive
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : isNegative
                  ? 'bg-rose-50 border-rose-200 text-rose-900'
                  : 'bg-slate-100 border-slate-200 text-slate-800'
            }`}
          >
            {isPositive && `+ ${t.m1.statusPositiveTitle}`}
            {isZero && `0 ${t.m1.statusZeroTitle}`}
            {isNegative && `− ${t.m1.statusNegativeTitle}`}
          </div>
        )}
      </div>

      {/* Hairline Divider */}
      <hr className="border-sky-100" />

      {/* Live Equation Substitution */}
      <div className="space-y-2">
        <h3 className="text-xs font-bold text-slate-700">{t.m1.equationTitle}</h3>
        <div className="bg-sky-50/75 border border-sky-200/80 rounded-xl p-3 font-mono-num text-xs space-y-1.5 text-slate-900">
          <div className="text-slate-500">W = F · s · cos θ</div>
          <div className="font-semibold">
            W = {formatNum(force, 0)} × {formatNum(displacement, 1)} × cos({angle}°)
          </div>
          <div className="font-semibold text-sky-900">
            W = {formatNum(force * displacement, 1)} × ({cosVal >= 0 ? '' : '−'}
            {formatNum(Math.abs(cosVal), 3)}) ={' '}
            <span className={isNegative ? 'text-rose-600' : 'text-emerald-700'}>
              {work > 0 ? '+' : ''}
              {formatNum(work, 1)} J
            </span>
          </div>
        </div>
      </div>

      {/* Component Readout Grid */}
      <div className="grid grid-cols-2 gap-3 pt-1">
        <div>
          <div className="text-[11px] font-medium text-slate-500">{t.m1.effectiveForce}</div>
          <div
            className={`font-mono-num text-base font-bold mt-0.5 ${
              effForce > 0.01 ? 'text-emerald-700' : effForce < -0.01 ? 'text-rose-600' : 'text-slate-800'
            }`}
          >
            {effForce > 0 ? '+' : ''}
            {formatNum(effForce, 1)} N
          </div>
        </div>
        <div>
          <div className="text-[11px] font-medium text-slate-500">{t.m1.perpForce}</div>
          <div className="font-mono-num text-base font-bold text-sky-700 mt-0.5">
            {formatNum(perpForce, 1)} N
          </div>
        </div>
      </div>

      <hr className="border-sky-100" />

      {/* Mini Work vs Angle Cosine Curve */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-700">{t.m1.workAngleCurve}</h3>
          <span className="font-mono-num text-[11px] text-slate-500">cos {angle}° = {formatNum(cosVal, 2)}</span>
        </div>
        <div className="bg-sky-50/60 border border-sky-200/80 rounded-xl p-2">
          <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-auto block">
            {/* Positive & Negative Shaded Lobes */}
            <polygon points={posFillPts.join(' ')} fill="rgba(5, 150, 105, 0.18)" />
            <polygon points={negFillPts.join(' ')} fill="rgba(225, 29, 72, 0.16)" />

            {/* Axes */}
            <line x1={padX} y1={midY} x2={padX + plotW} y2={midY} stroke="#94a3b8" strokeWidth="1" />
            <line
              x1={padX + plotW / 2}
              y1={padY}
              x2={padX + plotW / 2}
              y2={svgH - padY}
              stroke="#94a3b8"
              strokeDasharray="3 3"
              strokeWidth="1"
            />

            {/* Curve */}
            <polyline
              fill="none"
              stroke="#0284c7"
              strokeWidth="2.2"
              points={curvePts.join(' ')}
            />

            {/* Axis labels */}
            <text x={padX} y={svgH - 2} fontSize="9" fill="#64748b" textAnchor="middle" fontFamily="IBM Plex Mono, monospace">
              0°
            </text>
            <text x={padX + plotW / 2} y={svgH - 2} fontSize="9" fill="#0369a1" textAnchor="middle" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
              90°
            </text>
            <text x={padX + plotW} y={svgH - 2} fontSize="9" fill="#64748b" textAnchor="middle" fontFamily="IBM Plex Mono, monospace">
              180°
            </text>
            <text x={padX - 6} y={padY + 6} fontSize="9" fill="#059669" textAnchor="end" fontFamily="IBM Plex Mono, monospace">
              +Fs
            </text>
            <text x={padX - 6} y={svgH - padY} fontSize="9" fill="#e11d48" textAnchor="end" fontFamily="IBM Plex Mono, monospace">
              −Fs
            </text>

            {/* Live Marker */}
            <circle cx={dotX} cy={dotY} r="5.5" fill={isNegative ? '#e11d48' : isZero ? '#0f172a' : '#059669'} stroke="#ffffff" strokeWidth="2" />
          </svg>
        </div>
      </div>

      <hr className="border-sky-100" />

      {/* SI Unit & Dimension Readout */}
      <div className="space-y-1.5">
        <h3 className="text-xs font-bold text-slate-700">{t.m1.unitDimTitle}</h3>
        <div className="flex items-center justify-between text-xs py-1">
          <span className="text-slate-600">{t.m1.siUnit}</span>
          <span className="font-mono-num font-bold text-slate-950">1 J = 1 N·m = 1 kg·m²s⁻²</span>
        </div>
        <div className="flex items-center justify-between text-xs py-1">
          <span className="text-slate-600">{t.m1.dimension}</span>
          <span className="font-mono-num font-bold text-sky-800">[M L² T⁻²]</span>
        </div>
      </div>
    </div>
  );
};
