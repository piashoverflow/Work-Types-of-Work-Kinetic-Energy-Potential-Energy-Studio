import React from 'react';
import { Lang, PLANK_ENERGY_J, PLANK_RESIST_FORCE_N, PLANK_THICKNESS_M } from '../types';
import { DICTIONARY, formatNum } from '../i18n';

interface Module2TelemetryProps {
  lang: Lang;
  mass: number;
  velocity: number;
  compareBaseline: { mass: number; velocity: number } | null;
}

export const Module2Telemetry: React.FC<Module2TelemetryProps> = ({
  lang,
  mass,
  velocity,
  compareBaseline,
}) => {
  const t = DICTIONARY[lang];
  const ek = 0.5 * mass * velocity * velocity;
  const ekKJ = ek / 1000;
  const momentum = mass * velocity;
  const planks = ek / PLANK_ENERGY_J;
  const stoppingDistM = ek / PLANK_RESIST_FORCE_N; // meters (= planks * 0.05)

  // Ratios relative to baseline (if user clicked 2v, 3v, or 2m)
  const baseEk = compareBaseline
    ? 0.5 * compareBaseline.mass * compareBaseline.velocity * compareBaseline.velocity
    : 200;
  const baseP = compareBaseline ? compareBaseline.mass * compareBaseline.velocity : 20;

  const ekRatio = baseEk > 0 ? ek / baseEk : 1;
  const pRatio = baseP > 0 ? momentum / baseP : 1;

  // Normalized bar widths for Kinetic-to-Momentum visual gauge
  const maxBarRatio = Math.max(4, ekRatio, pRatio);
  const ekBarPct = Math.min(100, (ekRatio / maxBarRatio) * 100);
  const pBarPct = Math.min(100, (pRatio / maxBarRatio) * 100);

  return (
    <div className="space-y-5">
      {/* Primary Kinetic Energy Readout */}
      <div>
        <div className="text-xs font-semibold text-slate-500">{t.m2.kineticEnergy}</div>
        <div className="mt-1 flex items-baseline justify-between gap-2">
          <div className="font-mono-num text-3xl font-extrabold text-emerald-700 tracking-tight">
            {formatNum(ek, ek < 10 ? 2 : 1)} <span className="text-lg font-bold">J</span>
          </div>
          <span className="font-mono-num text-xs font-semibold text-sky-700">
            {formatNum(ekKJ, 3)} kJ
          </span>
        </div>

        {/* Planks & Stopping Distance Pair */}
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-2.5">
            <div className="text-[11px] font-semibold text-emerald-900">{t.m2.planksPenetrated}</div>
            <div className="font-mono-num text-xl font-extrabold text-emerald-700 mt-0.5">
              {formatNum(planks, 2)}
            </div>
            <div className="text-[10px] text-emerald-800">{t.m2.planksUnit}</div>
          </div>

          <div className="bg-sky-50/80 border border-sky-200 rounded-xl p-2.5">
            <div className="text-[11px] font-semibold text-sky-900">{t.m2.stoppingDistance}</div>
            <div className="font-mono-num text-xl font-extrabold text-sky-700 mt-0.5">
              {formatNum(stoppingDistM, 3)} <span className="text-xs font-bold">m</span>
            </div>
            <div className="font-mono-num text-[10px] text-sky-800">
              {formatNum(stoppingDistM * 100, 1)} cm
            </div>
          </div>
        </div>
      </div>

      <hr className="border-sky-100" />

      {/* Live Kinetic Energy & Work-Energy Theorem Card */}
      <div className="space-y-2">
        <h3 className="text-xs font-bold text-slate-700">{t.m2.ekFormulaTitle}</h3>
        <div className="bg-sky-50/75 border border-sky-200/80 rounded-xl p-3 font-mono-num text-xs space-y-1.5 text-slate-900">
          <div className="text-slate-500">Eₖ = ½ m v² = p² / (2m)</div>
          <div className="font-semibold">
            Eₖ = 0.5 × {formatNum(mass, 2)} × ({velocity})² ={' '}
            <span className="text-emerald-700">{formatNum(ek, 1)} J</span>
          </div>
          <div className="pt-1 border-t border-sky-200/70 text-[11px] text-slate-700">
            W_resist = −F_resist · s = −{PLANK_RESIST_FORCE_N} × {formatNum(stoppingDistM, 3)} = −{formatNum(ek, 1)} J
          </div>
        </div>
      </div>

      <hr className="border-sky-100" />

      {/* Linear Momentum & Kinetic-to-Momentum Scaling Gauge */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-700">{t.m2.momentumCompareTitle}</h3>
          <span className="font-mono-num text-xs font-bold text-slate-900">
            p = {formatNum(momentum, 2)} kg·m/s
          </span>
        </div>

        <div className="space-y-2.5 bg-slate-50/80 border border-slate-200 rounded-xl p-3">
          <div>
            <div className="flex items-center justify-between text-[11px] mb-1">
              <span className="font-semibold text-sky-800">Momentum (p ∝ v)</span>
              <span className="font-mono-num font-bold text-sky-800">{formatNum(pRatio, 2)}×</span>
            </div>
            <div className="h-2.5 w-full bg-sky-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-sky-600 rounded-full transition-all duration-200"
                style={{ width: `${Math.max(4, pBarPct)}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-[11px] mb-1">
              <span className="font-semibold text-emerald-800">Kinetic Energy (Eₖ ∝ v²)</span>
              <span className="font-mono-num font-bold text-emerald-700">{formatNum(ekRatio, 2)}×</span>
            </div>
            <div className="h-2.5 w-full bg-emerald-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-600 rounded-full transition-all duration-200"
                style={{ width: `${Math.max(4, ekBarPct)}%` }}
              />
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed">{t.m2.quadrupleRule}</p>
      </div>

      <hr className="border-sky-100" />

      {/* Plank Material Specs */}
      <div className="space-y-1 text-xs">
        <div className="flex items-center justify-between py-0.5">
          <span className="text-slate-600">{t.m2.resistForceLabel}</span>
          <span className="font-mono-num font-semibold text-slate-900">{PLANK_RESIST_FORCE_N} N</span>
        </div>
        <div className="flex items-center justify-between py-0.5">
          <span className="text-slate-600">{t.m2.energyPerPlankLabel}</span>
          <span className="font-mono-num font-semibold text-slate-900">
            {PLANK_ENERGY_J} J ({PLANK_THICKNESS_M * 100} cm)
          </span>
        </div>
      </div>
    </div>
  );
};
