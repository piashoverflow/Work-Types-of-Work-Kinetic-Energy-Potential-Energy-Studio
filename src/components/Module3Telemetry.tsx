import React from 'react';
import { DatumMode, GRAVITY, Lang, PotentialMode, TABLE_HEIGHT_M } from '../types';
import { DICTIONARY, formatNum } from '../i18n';

interface Module3TelemetryProps {
  lang: Lang;
  mode: PotentialMode;
  mass: number;
  height: number;
  rampAngle: number;
  datum: DatumMode;
  springK: number;
  springX: number;
}

export const Module3Telemetry: React.FC<Module3TelemetryProps> = ({
  lang,
  mode,
  mass,
  height,
  rampAngle,
  datum,
  springK,
  springX,
}) => {
  const t = DICTIONARY[lang];

  if (mode === 'gravitational') {
    const datumH = datum === 'table' ? TABLE_HEIGHT_M : 0;
    const relH = height - datumH;
    const epRel = mass * GRAVITY * relH;
    const epGround = mass * GRAVITY * height;

    const rad = (rampAngle * Math.PI) / 180;
    const sinTheta = Math.sin(rad);
    const craneForce = mass * GRAVITY;
    const rampForce = mass * GRAVITY * sinTheta;
    const rampLength = height / sinTheta;

    return (
      <div className="space-y-5">
        {/* Primary Gravitational Ep Readout */}
        <div>
          <div className="text-xs font-semibold text-slate-500">{t.m3.relPotential}</div>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <div
              className={`font-mono-num text-3xl font-extrabold tracking-tight ${
                epRel < -0.01 ? 'text-rose-600' : 'text-emerald-700'
              }`}
            >
              {epRel < 0 ? '−' : ''}
              {formatNum(Math.abs(epRel), 1)} <span className="text-lg font-bold">J</span>
            </div>
            <span className="font-mono-num text-xs font-semibold text-sky-700">
              {formatNum(epRel / 1000, 3)} kJ
            </span>
          </div>

          <div className="mt-2 flex items-center justify-between text-xs bg-sky-50/80 border border-sky-200 rounded-xl px-3 py-2">
            <span className="text-slate-600">{t.m3.workFromGround}</span>
            <span className="font-mono-num font-bold text-slate-950">{formatNum(epGround, 1)} J</span>
          </div>
        </div>

        <hr className="border-sky-100" />

        {/* Live Equation Card */}
        <div className="bg-sky-50/75 border border-sky-200/80 rounded-xl p-3 font-mono-num text-xs space-y-1.5 text-slate-900">
          <div className="text-slate-500">Eₚ = m · g · (h − h₀)</div>
          <div className="font-semibold">
            Eₚ = {formatNum(mass, 1)} × {GRAVITY} × ({formatNum(height, 1)} − {datumH})
          </div>
          <div className="font-bold text-emerald-700">
            Eₚ = {epRel < 0 ? '−' : ''}
            {formatNum(Math.abs(epRel), 1)} J
          </div>
        </div>

        <hr className="border-sky-100" />

        {/* Path Independence Comparison */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-bold text-slate-700">{t.m3.pathCompareTitle}</h3>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-2.5 space-y-1">
              <div className="text-[11px] font-bold text-emerald-900">{t.m3.verticalCrane}</div>
              <div className="font-mono-num text-xs text-slate-700">
                F₁ = {formatNum(craneForce, 1)} N
              </div>
              <div className="font-mono-num text-xs text-slate-700">
                d₁ = {formatNum(height, 1)} m
              </div>
              <div className="pt-1 border-t border-emerald-200 font-mono-num text-xs font-extrabold text-emerald-700">
                W₁ = {formatNum(epGround, 0)} J
              </div>
            </div>

            <div className="bg-sky-50/70 border border-sky-200 rounded-xl p-2.5 space-y-1">
              <div className="text-[11px] font-bold text-sky-900">{t.m3.inclinedRamp}</div>
              <div className="font-mono-num text-xs text-slate-700">
                F₂ = {formatNum(rampForce, 1)} N
              </div>
              <div className="font-mono-num text-xs text-slate-700">
                L = {formatNum(rampLength, 1)} m
              </div>
              <div className="pt-1 border-t border-sky-200 font-mono-num text-xs font-extrabold text-sky-700">
                W₂ = {formatNum(epGround, 0)} J
              </div>
            </div>
          </div>

          <p className="text-xs font-semibold text-emerald-800">{t.m3.sameHeightProof}</p>
        </div>

        <hr className="border-sky-100" />

        {/* Datum Principle */}
        <div className="space-y-1">
          <h3 className="text-xs font-bold text-slate-700">{t.m3.datumInsightTitle}</h3>
          <p className="text-xs text-slate-600 leading-relaxed">{t.m3.datumInsightBody}</p>
        </div>
      </div>
    );
  }

  // ---------------- Mode B: Elastic Spring Telemetry ----------------
  const epSpring = 0.5 * springK * springX * springX;
  const fApp = springK * springX;
  const fRestore = -fApp;
  const springStateLabel =
    springX > 0.005
      ? t.m3.stateStretched
      : springX < -0.005
        ? t.m3.stateCompressed
        : t.m3.stateEquilibrium;

  return (
    <div className="space-y-5">
      {/* Stored Elastic Energy */}
      <div>
        <div className="text-xs font-semibold text-slate-500">{t.m3.storedElasticTitle}</div>
        <div className="mt-1 flex items-baseline justify-between gap-2">
          <div className="font-mono-num text-3xl font-extrabold text-emerald-700 tracking-tight">
            {formatNum(epSpring, 2)} <span className="text-lg font-bold">J</span>
          </div>
          <span className="text-xs font-semibold text-sky-800">{springStateLabel}</span>
        </div>
      </div>

      <hr className="border-sky-100" />

      {/* Force Readouts */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="bg-rose-50/75 border border-rose-200 rounded-xl p-2.5">
          <div className="text-[11px] font-semibold text-rose-900">{t.m3.restoringForce}</div>
          <div className="font-mono-num text-lg font-extrabold text-rose-700 mt-0.5">
            {fRestore > 0 ? '+' : fRestore < 0 ? '−' : ''}
            {formatNum(Math.abs(fRestore), 1)} N
          </div>
        </div>

        <div className="bg-sky-50/75 border border-sky-200 rounded-xl p-2.5">
          <div className="text-[11px] font-semibold text-sky-900">{t.m3.externalForce}</div>
          <div className="font-mono-num text-lg font-extrabold text-sky-700 mt-0.5">
            {fApp > 0 ? '+' : fApp < 0 ? '−' : ''}
            {formatNum(Math.abs(fApp), 1)} N
          </div>
        </div>
      </div>

      <hr className="border-sky-100" />

      {/* Triangular Area Formula Breakdown */}
      <div className="space-y-2">
        <h3 className="text-xs font-bold text-slate-700">{t.m3.areaFormulaTitle}</h3>
        <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3 font-mono-num text-xs space-y-1.5 text-slate-900">
          <div className="text-slate-600">Eₚ = Area = ½ × |x| × (k|x|) = ½ k x²</div>
          <div className="font-semibold">
            Eₚ = 0.5 × {springK} × ({springX >= 0 ? '+' : '−'}
            {formatNum(Math.abs(springX), 2)})²
          </div>
          <div className="font-extrabold text-emerald-700">
            Eₚ = +{formatNum(epSpring, 2)} J
          </div>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">
          {lang === 'bn'
            ? 'সরণ x ধনাত্মক (প্রসারণ) বা ঋণাত্মক (সংকোচন) যাই হোক না কেন, x² সর্বদা ধনাত্মক হওয়ায় সঞ্চিত স্প্রিং বিভব শক্তি সর্বদা ধনাত্মক (Eₚ ≥ 0)।'
            : 'Because x² is always non-negative, both stretching (+x) and compression (−x) store positive elastic potential energy (Eₚ ≥ 0).'}
        </p>
      </div>
    </div>
  );
};
