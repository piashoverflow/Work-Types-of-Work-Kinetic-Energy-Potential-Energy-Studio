import React, { useState } from 'react';
import {
  ArrowUpDown,
  Compass,
  Crosshair,
  Globe,
  Pause,
  Play,
  RotateCcw,
  Sliders,
  Zap,
} from 'lucide-react';
import {
  DatumMode,
  LabModule,
  Lang,
  PotentialMode,
  WorkScenario,
} from './types';
import { DICTIONARY } from './i18n';
import { EmeraldSlider } from './components/EmeraldSlider';
import { Module1WorkCanvas } from './components/Module1WorkCanvas';
import { Module2KineticCanvas } from './components/Module2KineticCanvas';
import { Module3PotentialCanvas } from './components/Module3PotentialCanvas';
import { Module1Telemetry } from './components/Module1Telemetry';
import { Module2Telemetry } from './components/Module2Telemetry';
import { Module3Telemetry } from './components/Module3Telemetry';

export default function App() {
  const [lang, setLang] = useState<Lang>('bn');
  const [activeModule, setActiveModule] = useState<LabModule>('work');

  // Module 1 State
  const [m1Force, setM1Force] = useState<number>(80);
  const [m1Angle, setM1Angle] = useState<number>(35);
  const [m1Disp, setM1Disp] = useState<number>(10);
  const [m1Scenario, setM1Scenario] = useState<WorkScenario>('free');
  const [m1Playing, setM1Playing] = useState<boolean>(true);

  // Module 2 State
  const [m2Mass, setM2Mass] = useState<number>(1.0);
  const [m2Velocity, setM2Velocity] = useState<number>(20);
  const [m2LaunchCount, setM2LaunchCount] = useState<number>(1);
  const [m2Baseline, setM2Baseline] = useState<{ mass: number; velocity: number } | null>({
    mass: 1.0,
    velocity: 20,
  });

  // Module 3 State
  const [m3Mode, setM3Mode] = useState<PotentialMode>('gravitational');
  const [m3Mass, setM3Mass] = useState<number>(10);
  const [m3Height, setM3Height] = useState<number>(12);
  const [m3RampAngle, setM3RampAngle] = useState<number>(30);
  const [m3Datum, setM3Datum] = useState<DatumMode>('ground');
  const [m3LiftTrigger, setM3LiftTrigger] = useState<number>(0);
  const [m3SpringK, setM3SpringK] = useState<number>(200);
  const [m3SpringX, setM3SpringX] = useState<number>(0.3);
  const [m3Oscillating, setM3Oscillating] = useState<boolean>(false);

  const t = DICTIONARY[lang];

  const handleResetActive = () => {
    if (activeModule === 'work') {
      setM1Force(80);
      setM1Angle(35);
      setM1Disp(10);
      setM1Scenario('free');
      setM1Playing(true);
    } else if (activeModule === 'kinetic') {
      setM2Mass(1.0);
      setM2Velocity(20);
      setM2Baseline({ mass: 1.0, velocity: 20 });
      setM2LaunchCount((c) => c + 1);
    } else {
      setM3Mass(10);
      setM3Height(12);
      setM3RampAngle(30);
      setM3Datum('ground');
      setM3LiftTrigger((c) => c + 1);
      setM3SpringK(200);
      setM3SpringX(0.3);
      setM3Oscillating(false);
    }
  };

  const applyWorkScenario = (sc: WorkScenario) => {
    setM1Scenario(sc);
    setM1Playing(true);
    if (sc === 'free') {
      setM1Angle(35);
      setM1Force(80);
      setM1Disp(10);
    } else if (sc === 'load_head') {
      setM1Angle(90);
      setM1Force(100);
      setM1Disp(12);
    } else if (sc === 'circular') {
      setM1Angle(90);
      setM1Force(90);
      setM1Disp(10);
    } else if (sc === 'lifting') {
      setM1Angle(0);
      setM1Force(100);
      setM1Disp(8);
    } else if (sc === 'friction') {
      setM1Angle(180);
      setM1Force(60);
      setM1Disp(10);
    }
  };

  const handleDoubleVelocity = () => {
    setM2Baseline({ mass: m2Mass, velocity: m2Velocity });
    const nextV = Math.min(100, Math.round(m2Velocity * 2));
    setM2Velocity(nextV);
    setM2LaunchCount((c) => c + 1);
  };

  const handleTripleVelocity = () => {
    setM2Baseline({ mass: m2Mass, velocity: m2Velocity });
    const nextV = Math.min(100, Math.round(m2Velocity * 3));
    setM2Velocity(nextV);
    setM2LaunchCount((c) => c + 1);
  };

  const handleDoubleMass = () => {
    setM2Baseline({ mass: m2Mass, velocity: m2Velocity });
    const nextM = Math.min(50, Math.round(m2Mass * 2 * 100) / 100);
    setM2Mass(nextM);
    setM2LaunchCount((c) => c + 1);
  };

  return (
    <div className="min-h-screen flex flex-col bg-sky-50 text-slate-950">
      {/* Top Navigation & Branding Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-sky-200 shadow-xs">
        <div className="max-w-[1640px] mx-auto px-4 lg:px-6 h-16 flex items-center justify-between gap-4">
          {/* Left: Dynamic Studio Title */}
          <div className="flex items-center gap-2.5 min-w-0">
            <h1 className="text-sm sm:text-base xl:text-lg font-extrabold tracking-tight text-slate-950 truncate">
              <span className="hidden 2xl:inline">{t.studioTitle}</span>
              <span className="2xl:hidden">{t.studioShortTitle}</span>
            </h1>
          </div>

          {/* Center: 3 Interactive Lab Mode Tabs (Pill Navigation) */}
          <nav
            aria-label="Simulation Modules"
            className="hidden md:flex items-center gap-1 p-1 bg-sky-50 border border-sky-200 rounded-full shrink-0"
          >
            <button
              type="button"
              onClick={() => setActiveModule('work')}
              className={`px-3.5 py-1.5 rounded-full text-xs xl:text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                activeModule === 'work'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-700 hover:text-slate-950 hover:bg-white/80'
              }`}
            >
              <span className="hidden xl:inline">{t.tabs.work}</span>
              <span className="xl:hidden">{t.tabs.workShort}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveModule('kinetic')}
              className={`px-3.5 py-1.5 rounded-full text-xs xl:text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                activeModule === 'kinetic'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-700 hover:text-slate-950 hover:bg-white/80'
              }`}
            >
              <span className="hidden xl:inline">{t.tabs.kinetic}</span>
              <span className="xl:hidden">{t.tabs.kineticShort}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveModule('potential')}
              className={`px-3.5 py-1.5 rounded-full text-xs xl:text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                activeModule === 'potential'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-700 hover:text-slate-950 hover:bg-white/80'
              }`}
            >
              <span className="hidden xl:inline">{t.tabs.potential}</span>
              <span className="xl:hidden">{t.tabs.potentialShort}</span>
            </button>
          </nav>

          {/* Right: Language Toggle, Reset, and Bold Red Institution Badge */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setLang((prev) => (prev === 'bn' ? 'en' : 'bn'))}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-xs font-bold text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title="Toggle Language"
            >
              <Globe className="w-3.5 h-3.5 text-sky-700" />
              <span>{lang === 'bn' ? 'English' : 'বাংলা'}</span>
            </button>

            <button
              type="button"
              onClick={handleResetActive}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-sky-200 text-xs font-bold text-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-600" />
              <span className="hidden sm:inline">{t.reset}</span>
            </button>

            <span className="bg-rose-50 border border-rose-300 text-rose-600 font-extrabold px-3 py-1 rounded-full text-sm whitespace-nowrap shrink-0">
              উদ্ভাস
            </span>
          </div>
        </div>

        {/* Mobile/Tablet Module Tab Row */}
        <div className="md:hidden px-3 pb-2.5 flex items-center gap-1.5 overflow-x-auto">
          {(['work', 'kinetic', 'potential'] as LabModule[]).map((mod) => (
            <button
              key={mod}
              type="button"
              onClick={() => setActiveModule(mod)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                activeModule === mod
                  ? 'bg-emerald-600 text-white'
                  : 'bg-sky-50 text-slate-700 border border-sky-200'
              }`}
            >
              {mod === 'work'
                ? t.tabs.workShort
                : mod === 'kinetic'
                  ? t.tabs.kineticShort
                  : t.tabs.potentialShort}
            </button>
          ))}
        </div>
      </header>

      {/* Global 3-Column Scientific Studio Workspace */}
      <main className="flex-1 w-full max-w-[1640px] mx-auto p-4 lg:p-5 flex flex-col lg:flex-row gap-4 lg:gap-5 items-stretch">
        {/* LEFT VERTICAL SIDEBAR (Fixed 340px on xl, 310px on lg) */}
        <aside className="w-full lg:w-[310px] xl:w-[340px] shrink-0 bg-white/95 backdrop-blur-sm border border-sky-200 shadow-sm rounded-2xl p-5 flex flex-col gap-5 studio-scroll lg:max-h-[calc(100vh-104px)] lg:overflow-y-auto">
          <div className="flex items-center justify-between border-b border-sky-100 pb-3">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-emerald-600" />
              <h2 className="text-sm font-extrabold text-slate-950">{t.controlsHeader}</h2>
            </div>
          </div>

          {/* MODULE 1 CONTROLS */}
          {activeModule === 'work' && (
            <div className="space-y-5">
              {/* Positive / Zero / Negative Work Quick Selector */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-700">{t.m1.workTypeTitle}</div>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setM1Scenario('free');
                      setM1Angle(35);
                      setM1Playing(true);
                    }}
                    className={`flex flex-col items-center justify-center px-2 py-2 rounded-xl border text-center transition-all cursor-pointer ${
                      m1Scenario !== 'lifting' && m1Angle < 90
                        ? 'bg-emerald-600 border-emerald-700 text-white shadow-xs'
                        : 'bg-emerald-50/70 border-emerald-200 text-emerald-900 hover:bg-emerald-100/80'
                    }`}
                  >
                    <span className="text-xs font-bold leading-tight">{t.m1.typePositive}</span>
                    <span
                      className={`font-mono-num text-[10px] mt-0.5 ${
                        m1Scenario !== 'lifting' && m1Angle < 90 ? 'text-emerald-100' : 'text-emerald-700'
                      }`}
                    >
                      + (0°–89°)
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setM1Scenario('free');
                      setM1Angle(90);
                      setM1Playing(true);
                    }}
                    className={`flex flex-col items-center justify-center px-2 py-2 rounded-xl border text-center transition-all cursor-pointer ${
                      m1Scenario !== 'lifting' && m1Angle === 90
                        ? 'bg-slate-800 border-slate-900 text-white shadow-xs'
                        : 'bg-slate-100/80 border-slate-200 text-slate-800 hover:bg-slate-200/70'
                    }`}
                  >
                    <span className="text-xs font-bold leading-tight">{t.m1.typeZero}</span>
                    <span
                      className={`font-mono-num text-[10px] mt-0.5 ${
                        m1Scenario !== 'lifting' && m1Angle === 90 ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      0 (90°)
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setM1Scenario('free');
                      setM1Angle(145);
                      setM1Playing(true);
                    }}
                    className={`flex flex-col items-center justify-center px-2 py-2 rounded-xl border text-center transition-all cursor-pointer ${
                      m1Scenario !== 'lifting' && m1Angle > 90
                        ? 'bg-rose-600 border-rose-700 text-white shadow-xs'
                        : 'bg-rose-50/70 border-rose-200 text-rose-900 hover:bg-rose-100/80'
                    }`}
                  >
                    <span className="text-xs font-bold leading-tight">{t.m1.typeNegative}</span>
                    <span
                      className={`font-mono-num text-[10px] mt-0.5 ${
                        m1Scenario !== 'lifting' && m1Angle > 90 ? 'text-rose-100' : 'text-rose-700'
                      }`}
                    >
                      − (91°–180°)
                    </span>
                  </button>
                </div>
              </div>

              <EmeraldSlider
                id="m1-force"
                label={t.m1.forceLabel}
                value={m1Force}
                min={10}
                max={200}
                step={5}
                unit="N"
                onChange={setM1Force}
              />

              <EmeraldSlider
                id="m1-angle"
                label={t.m1.angleLabel}
                value={m1Angle}
                min={0}
                max={180}
                step={1}
                unit="°"
                disabled={m1Scenario !== 'free'}
                onChange={(val) => {
                  setM1Scenario('free');
                  setM1Angle(val);
                }}
              />

              <EmeraldSlider
                id="m1-disp"
                label={t.m1.displacementLabel}
                value={m1Disp}
                min={1}
                max={20}
                step={0.5}
                decimals={1}
                unit="m"
                onChange={setM1Disp}
              />

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setM1Playing((p) => !p)}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  {m1Playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{m1Playing ? t.m1.pauseMotion : t.m1.animateMotion}</span>
                </button>
              </div>

              <hr className="border-sky-100" />

              {/* Classic Scenarios */}
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                  <Compass className="w-3.5 h-3.5 text-sky-600" />
                  <span>{t.m1.scenariosTitle}</span>
                </div>

                <div className="space-y-1.5">
                  {(
                    [
                      ['free', t.m1.scenarioFree],
                      ['load_head', t.m1.scenarioLoadHead],
                      ['circular', t.m1.scenarioCircular],
                      ['lifting', t.m1.scenarioLifting],
                      ['friction', t.m1.scenarioFriction],
                    ] as [WorkScenario, string][]
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => applyWorkScenario(id)}
                      className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold leading-snug transition-all border cursor-pointer ${
                        m1Scenario === id
                          ? 'bg-sky-50 border-sky-400 text-sky-950 shadow-2xs'
                          : 'bg-white border-sky-100 text-slate-700 hover:bg-sky-50/50 hover:border-sky-200'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* MODULE 2 CONTROLS */}
          {activeModule === 'kinetic' && (
            <div className="space-y-5">
              <EmeraldSlider
                id="m2-mass"
                label={t.m2.massLabel}
                value={m2Mass}
                min={0.02}
                max={50}
                step={0.02}
                decimals={2}
                unit="kg"
                onChange={(val) => {
                  setM2Mass(val);
                  setM2LaunchCount((c) => c + 1);
                }}
              />

              <EmeraldSlider
                id="m2-velocity"
                label={t.m2.velocityLabel}
                value={m2Velocity}
                min={5}
                max={100}
                step={1}
                unit="m/s"
                onChange={(val) => {
                  setM2Velocity(val);
                  setM2LaunchCount((c) => c + 1);
                }}
              />

              <button
                type="button"
                onClick={() => setM2LaunchCount((c) => c + 1)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition-colors cursor-pointer"
              >
                <Crosshair className="w-4 h-4" />
                <span>{t.m2.fireProjectile}</span>
              </button>

              <hr className="border-sky-100" />

              {/* Quick Comparison Buttons */}
              <div className="space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                  <Zap className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{t.m2.quickCompareTitle}</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleDoubleVelocity}
                    className="px-3 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 text-xs font-bold transition-colors cursor-pointer"
                  >
                    {t.m2.doubleVelocity}
                  </button>
                  <button
                    type="button"
                    onClick={handleDoubleMass}
                    className="px-3 py-2.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-900 text-xs font-bold transition-colors cursor-pointer"
                  >
                    {t.m2.doubleMass}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleTripleVelocity}
                  className="w-full px-3 py-2 rounded-xl bg-white hover:bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold transition-colors cursor-pointer"
                >
                  {t.m2.tripleVelocity} (9× Eₖ)
                </button>
              </div>

              <hr className="border-sky-100" />

              {/* Object Presets */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-700">{t.m2.presetsTitle}</div>
                <div className="space-y-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setM2Mass(1.0);
                      setM2Velocity(20);
                      setM2Baseline({ mass: 1.0, velocity: 20 });
                      setM2LaunchCount((c) => c + 1);
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl bg-white hover:bg-sky-50 border border-sky-100 text-xs font-semibold text-slate-800 transition-colors cursor-pointer"
                  >
                    {t.m2.presetStandard}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setM2Mass(0.05);
                      setM2Velocity(80);
                      setM2Baseline({ mass: 0.05, velocity: 40 });
                      setM2LaunchCount((c) => c + 1);
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl bg-white hover:bg-sky-50 border border-sky-100 text-xs font-semibold text-slate-800 transition-colors cursor-pointer"
                  >
                    {t.m2.presetBullet}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setM2Mass(4.0);
                      setM2Velocity(20);
                      setM2Baseline({ mass: 1.0, velocity: 20 });
                      setM2LaunchCount((c) => c + 1);
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl bg-white hover:bg-sky-50 border border-sky-100 text-xs font-semibold text-slate-800 transition-colors cursor-pointer"
                  >
                    {t.m2.presetHeavy}
                  </button>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed pt-1">{t.m2.baselineNote}</p>
              </div>
            </div>
          )}

          {/* MODULE 3 CONTROLS */}
          {activeModule === 'potential' && (
            <div className="space-y-5">
              {/* Dual Mode Switcher */}
              <div className="grid grid-cols-2 gap-1 p-1 bg-sky-50 border border-sky-200 rounded-xl">
                <button
                  type="button"
                  onClick={() => {
                    setM3Mode('gravitational');
                    setM3Oscillating(false);
                  }}
                  className={`px-2.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    m3Mode === 'gravitational'
                      ? 'bg-emerald-600 text-white shadow-2xs'
                      : 'text-slate-700 hover:bg-white'
                  }`}
                >
                  {t.m3.modeGravity}
                </button>
                <button
                  type="button"
                  onClick={() => setM3Mode('elastic')}
                  className={`px-2.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    m3Mode === 'elastic'
                      ? 'bg-emerald-600 text-white shadow-2xs'
                      : 'text-slate-700 hover:bg-white'
                  }`}
                >
                  {t.m3.modeElastic}
                </button>
              </div>

              {m3Mode === 'gravitational' ? (
                <div className="space-y-5">
                  <EmeraldSlider
                    id="m3-mass"
                    label={t.m3.massLabel}
                    value={m3Mass}
                    min={1}
                    max={50}
                    step={1}
                    unit="kg"
                    onChange={setM3Mass}
                  />

                  <EmeraldSlider
                    id="m3-height"
                    label={t.m3.heightLabel}
                    value={m3Height}
                    min={0}
                    max={30}
                    step={0.5}
                    decimals={1}
                    unit="m"
                    onChange={setM3Height}
                  />

                  <EmeraldSlider
                    id="m3-ramp"
                    label={t.m3.rampAngleLabel}
                    value={m3RampAngle}
                    min={15}
                    max={75}
                    step={1}
                    unit="°"
                    onChange={setM3RampAngle}
                  />

                  <hr className="border-sky-100" />

                  {/* Reference Datum Switcher */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                      <ArrowUpDown className="w-3.5 h-3.5 text-sky-600" />
                      <span>{t.m3.datumTitle}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setM3Datum('ground')}
                        className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                          m3Datum === 'ground'
                            ? 'bg-sky-50 border-sky-400 text-sky-950'
                            : 'bg-white border-sky-100 text-slate-600 hover:bg-sky-50/50'
                        }`}
                      >
                        {t.m3.datumGround}
                      </button>
                      <button
                        type="button"
                        onClick={() => setM3Datum('table')}
                        className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                          m3Datum === 'table'
                            ? 'bg-amber-50 border-amber-400 text-amber-950'
                            : 'bg-white border-sky-100 text-slate-600 hover:bg-amber-50/40'
                        }`}
                      >
                        {t.m3.datumTable}
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setM3LiftTrigger((c) => c + 1)}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Play className="w-4 h-4" />
                    <span>{t.m3.animateLift}</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-5">
                  <EmeraldSlider
                    id="m3-spring-k"
                    label={t.m3.springConstLabel}
                    value={m3SpringK}
                    min={50}
                    max={500}
                    step={10}
                    unit="N/m"
                    onChange={setM3SpringK}
                  />

                  <EmeraldSlider
                    id="m3-spring-x"
                    label={t.m3.springDispLabel}
                    value={m3SpringX}
                    min={-0.5}
                    max={0.5}
                    step={0.01}
                    decimals={2}
                    unit="m"
                    onChange={(val) => {
                      setM3Oscillating(false);
                      setM3SpringX(val);
                    }}
                  />

                  <div className="flex flex-col gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setM3Oscillating((o) => !o)}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      {m3Oscillating ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      <span>{m3Oscillating ? t.m3.stopOsc : t.m3.releaseOsc}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setM3Oscillating(false);
                        setM3SpringX(0);
                      }}
                      className="w-full px-4 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-900 text-xs font-bold transition-colors cursor-pointer"
                    >
                      {t.m3.setEquilibrium}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </aside>

        {/* CENTER CANVAS STAGE (Flexible Width) */}
        <section className="flex-1 min-w-0 bg-white/95 backdrop-blur-sm border border-sky-200 shadow-sm rounded-2xl overflow-hidden flex flex-col min-h-[520px] lg:max-h-[calc(100vh-104px)]">
          {activeModule === 'work' && (
            <Module1WorkCanvas
              lang={lang}
              force={m1Force}
              angle={m1Angle}
              displacement={m1Disp}
              scenario={m1Scenario}
              isPlaying={m1Playing}
              onAngleChange={(deg) => {
                setM1Scenario('free');
                setM1Angle(deg);
              }}
            />
          )}

          {activeModule === 'kinetic' && (
            <Module2KineticCanvas
              lang={lang}
              mass={m2Mass}
              velocity={m2Velocity}
              launchTrigger={m2LaunchCount}
              compareBaseline={m2Baseline}
              onVelocitySelect={(v) => {
                setM2Velocity(v);
                setM2LaunchCount((c) => c + 1);
              }}
            />
          )}

          {activeModule === 'potential' && (
            <Module3PotentialCanvas
              lang={lang}
              mode={m3Mode}
              mass={m3Mass}
              height={m3Height}
              rampAngle={m3RampAngle}
              datum={m3Datum}
              liftAnimTrigger={m3LiftTrigger}
              springK={m3SpringK}
              springX={m3SpringX}
              isOscillating={m3Oscillating}
              onHeightChange={setM3Height}
              onSpringXChange={setM3SpringX}
              onStopOscillation={() => setM3Oscillating(false)}
            />
          )}
        </section>

        {/* RIGHT TELEMETRY PANEL (Fixed 330px on xl, 300px on lg) */}
        <aside className="w-full lg:w-[300px] xl:w-[330px] shrink-0 bg-white/95 backdrop-blur-sm border border-sky-200 shadow-sm rounded-2xl p-5 flex flex-col gap-4 studio-scroll lg:max-h-[calc(100vh-104px)] lg:overflow-y-auto">
          <div className="border-b border-sky-100 pb-3">
            <h2 className="text-sm font-extrabold text-slate-950">{t.telemetryHeader}</h2>
          </div>

          {activeModule === 'work' && (
            <Module1Telemetry
              lang={lang}
              force={m1Force}
              angle={m1Angle}
              displacement={m1Disp}
              scenario={m1Scenario}
            />
          )}

          {activeModule === 'kinetic' && (
            <Module2Telemetry
              lang={lang}
              mass={m2Mass}
              velocity={m2Velocity}
              compareBaseline={m2Baseline}
            />
          )}

          {activeModule === 'potential' && (
            <Module3Telemetry
              lang={lang}
              mode={m3Mode}
              mass={m3Mass}
              height={m3Height}
              rampAngle={m3RampAngle}
              datum={m3Datum}
              springK={m3SpringK}
              springX={m3SpringX}
            />
          )}
        </aside>
      </main>
    </div>
  );
}
