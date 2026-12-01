import { useState } from 'react';
import { ChevronDown, ChevronUp, Info } from 'lucide-react';

export function MapLegend() {
  const [expanded, setExpanded] = useState(true);

  return (
    <section
      aria-label="Map legend"
      className="rounded-xl border border-slate-200 bg-white/95 p-3 shadow-md backdrop-blur-xs"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-navy-900">
          <Info className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
          <span>Map Legend</span>
        </div>
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          aria-label={expanded ? 'Collapse map legend' : 'Expand map legend'}
          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 cursor-pointer"
        >
          {expanded ? (
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          ) : (
            <ChevronUp className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {expanded && (
        <ul className="mt-2.5 space-y-2 text-xs text-slate-700">
          <li className="flex items-center gap-2.5">
            <span className="inline-block h-1.5 w-7 rounded-full bg-emerald-600 shrink-0" aria-hidden="true" />
            <span>Open pathway (solid green)</span>
          </li>
          <li className="flex items-center gap-2.5">
            <span
              className="inline-block h-0 w-7 border-t-[3px] border-dashed border-red-600 shrink-0"
              aria-hidden="true"
            />
            <span>Blocked pathway (dashed red)</span>
          </li>
          <li className="flex items-center gap-2.5">
            <span
              className="inline-block h-0 w-7 border-t-[3px] border-dotted border-amber-600 shrink-0"
              aria-hidden="true"
            />
            <span>Under repair (dotted amber)</span>
          </li>
          <li className="flex items-center gap-2.5">
            <span
              className="inline-block h-2 w-7 rounded-full border-2 border-navy-950 bg-sky-400 shrink-0"
              aria-hidden="true"
            />
            <span>Recommended route</span>
          </li>
          <li className="flex items-center gap-2.5">
            <span
              className="inline-flex h-4 w-4 items-center justify-center rounded-sm bg-red-600 text-[10px] font-bold text-white shrink-0"
              aria-hidden="true"
            >
              !
            </span>
            <span>Reported barrier (! verified, ? pending)</span>
          </li>
        </ul>
      )}
    </section>
  );
}
