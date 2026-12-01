import { useId } from 'react';

const CHECKBOX_OPTIONS = [
  {
    key: 'wheelchair',
    label: 'Wheelchair user',
    description: 'Prioritize step-free routes with sufficient clear width.',
  },
  {
    key: 'avoidStairs',
    label: 'Avoid stairs',
    description: 'Exclude pathways containing steps or staircases.',
  },
  {
    key: 'requireRamps',
    label: 'Require ramps',
    description: 'Require ramp or lift access where elevation changes.',
  },
  {
    key: 'avoidSteep',
    label: 'Avoid steep slopes',
    description: 'Filter out uphill gradients steeper than your limit.',
  },
];

export function AccessibilityOptions({ profile, onChange, disabled = false }) {
  const sliderId = useId();

  const toggleFlag = (key) => {
    onChange({
      ...profile,
      [key]: !profile[key],
    });
  };

  return (
    <fieldset disabled={disabled} className="space-y-3">
      <legend className="text-sm font-semibold text-navy-900">
        Accessibility Preferences
      </legend>

      <div className="space-y-2">
        {CHECKBOX_OPTIONS.map((opt) => {
          const checked = Boolean(profile[opt.key]);
          return (
            <label
              key={opt.key}
              className={`flex min-h-[44px] cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors ${
                checked
                  ? 'border-navy-700 bg-navy-50/70'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => toggleFlag(opt.key)}
                className="mt-0.5 h-5 w-5 rounded border-slate-300 text-navy-900 accent-navy-900 cursor-pointer"
              />
              <span className="min-w-0">
                <span className="block text-sm font-medium text-slate-900">{opt.label}</span>
                <span className="block text-xs text-slate-500">{opt.description}</span>
              </span>
            </label>
          );
        })}
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor={sliderId} className="text-sm font-medium text-slate-800">
            Maximum slope percentage
          </label>
          <span className="rounded-md bg-navy-900 px-2 py-0.5 text-xs font-bold text-white">
            {profile.maxSlopePercent ?? 5}%
          </span>
        </div>
        <input
          id={sliderId}
          type="range"
          min={1}
          max={15}
          step={0.5}
          value={profile.maxSlopePercent ?? 5}
          onChange={(e) =>
            onChange({
              ...profile,
              maxSlopePercent: Number(e.target.value),
            })
          }
          className="mt-2.5 h-2 w-full cursor-pointer accent-teal-700"
        />
        <div className="mt-1 flex justify-between text-[11px] text-slate-500">
          <span>1% (Very gentle)</span>
          <span>5% (Default)</span>
          <span>15% (Steep)</span>
        </div>
      </div>
    </fieldset>
  );
}
