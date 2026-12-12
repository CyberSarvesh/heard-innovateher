import { PLOT, painBars, type PainDay } from "@/lib/painPicture";

const MUTED = "#6e6170", LINE = "#eadfd6", BAR = "#7a3e65", TERRA = "#e07a5f";
export const shortDay = (iso: string) => new Date(iso + "T00:00:00").toLocaleDateString(undefined, { month: "short", day: "numeric" });

/** The five-second picture for a doctor: pain for every day, with period starts marked. Drawn for white paper. */
export default function PainStrip({ days, dates = true }: { days: PainDay[]; dates?: boolean }) {
  const bars = painBars(days);
  const logged = days.filter((d) => d.pain != null).length;
  return (
    // Dates are ordinary text, not SVG text, so they stay readable when the chart shrinks on a phone.
    <div>
      <svg viewBox={`0 0 ${PLOT.w} ${PLOT.base + 12}`} className="w-full" role="img" aria-label={`Pain by day across ${days.length} days, ${logged} of them logged. Taller bar means more pain.`}>
        {[0, 5, 10].map((v) => {
          const y = PLOT.base - (v / 10) * (PLOT.base - PLOT.top);
          return <line key={v} x1={PLOT.left} x2={PLOT.w} y1={y} y2={y} stroke={LINE} />;
        })}
        {bars.map((b) => (
          <g key={b.day.date}>
            {b.h > 0 && <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={Math.min(2, b.w / 2)} fill={BAR}><title>{`${shortDay(b.day.date)}: pain ${b.day.pain} of 10`}</title></rect>}
            {b.day.periodStart && <path d={`M${b.x + b.w / 2} ${PLOT.base + 3} l4 7 h-8 z`} fill={TERRA}><title>{`Period started ${shortDay(b.day.date)}`}</title></path>}
          </g>
        ))}
      </svg>
      {dates && days.length > 0 && <p className="num flex justify-between text-xs" style={{ color: MUTED }}><span>{shortDay(days[0].date)}</span><span>{shortDay(days[days.length - 1].date)}</span></p>}
    </div>
  );
}
