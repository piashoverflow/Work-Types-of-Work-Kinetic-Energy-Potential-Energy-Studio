import React from 'react';

interface EmeraldSliderProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit: string;
  decimals?: number;
  onChange: (value: number) => void;
  minLabel?: string;
  maxLabel?: string;
  disabled?: boolean;
}

export const EmeraldSlider: React.FC<EmeraldSliderProps> = ({
  id,
  label,
  value,
  min,
  max,
  step = 1,
  unit,
  decimals = 0,
  onChange,
  minLabel,
  maxLabel,
  disabled = false,
}) => {
  const clamped = Math.min(max, Math.max(min, value));
  const pct = max === min ? 0 : ((clamped - min) / (max - min)) * 100;

  return (
    <div className={`space-y-2 ${disabled ? 'opacity-55 pointer-events-none' : ''}`}>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-semibold text-slate-900 leading-tight">
          {label}
        </label>
        <span className="font-mono-num text-sm font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-lg whitespace-nowrap">
          {clamped.toFixed(decimals)} {unit}
        </span>
      </div>

      <div className="relative flex items-center py-1">
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={clamped}
          disabled={disabled}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="emerald-slider"
          style={{
            background: `linear-gradient(to right, #059669 0%, #059669 ${pct}%, #d1fae5 ${pct}%, #d1fae5 100%)`,
          }}
        />
      </div>

      <div className="flex items-center justify-between text-[11px] font-mono-num text-slate-500">
        <span>{minLabel ?? `${min} ${unit}`}</span>
        <span>{maxLabel ?? `${max} ${unit}`}</span>
      </div>
    </div>
  );
};
