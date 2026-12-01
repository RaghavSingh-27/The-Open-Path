import { Footprints } from 'lucide-react';

export function RouteSteps({ steps = [] }) {
  if (!Array.isArray(steps) || steps.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2.5">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-600">
        <Footprints className="h-4 w-4 text-teal-700" aria-hidden="true" />
        <h3>Step-by-step directions ({steps.length})</h3>
      </div>

      <ol className="space-y-2" aria-label="Accessible route directions">
        {steps.map((step, index) => (
          <li
            key={`${index}-${step.slice(0, 20)}`}
            className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-800"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy-900 text-xs font-bold text-white">
              {index + 1}
            </span>
            <span className="leading-relaxed">{step}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
