// A small dependency free line chart. Given points of (age in months, value) it
// draws a smooth-ish polyline with a soft fill, labelled axes at the extremes.
// Deliberately simple: growth trend at a glance, not a clinical percentile plot.

export interface Point {
  x: number; // age in months
  y: number;
}

export function GrowthChart({
  title,
  unit,
  color,
  points,
}: {
  title: string;
  unit: string;
  color: string;
  points: Point[];
}) {
  if (points.length === 0) return null;

  const W = 320;
  const H = 140;
  const pad = { l: 34, r: 12, t: 12, b: 22 };
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs, minX + 1);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys, minY + 1);
  const padY = (maxY - minY) * 0.15 || 1;
  const loY = minY - padY;
  const hiY = maxY + padY;

  const sx = (x: number) => pad.l + ((x - minX) / (maxX - minX)) * (W - pad.l - pad.r);
  const sy = (y: number) => H - pad.b - ((y - loY) / (hiY - loY)) * (H - pad.t - pad.b);

  const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${sx(p.x)},${sy(p.y)}`).join(' ');
  const area = `${line} L${sx(maxX)},${H - pad.b} L${sx(minX)},${H - pad.b} Z`;
  const last = points[points.length - 1];

  return (
    <div className="card p-4">
      <div className="flex items-baseline justify-between">
        <h3 className="text-sm font-bold text-ink">{title}</h3>
        <span className="text-sm font-semibold" style={{ color }}>
          {last.y}
          {unit}
        </span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 w-full" role="img" aria-label={`${title} over time`}>
        <line x1={pad.l} y1={H - pad.b} x2={W - pad.r} y2={H - pad.b} stroke="#FED7AA" />
        <path d={area} fill={color} opacity={0.1} />
        <path d={line} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        {points.map((p, i) => (
          <circle key={i} cx={sx(p.x)} cy={sy(p.y)} r={2.5} fill={color} />
        ))}
        <text x={pad.l} y={H - 6} fontSize="9" fill="#94A3B8">{minX}mo</text>
        <text x={W - pad.r} y={H - 6} fontSize="9" fill="#94A3B8" textAnchor="end">{maxX}mo</text>
        <text x={4} y={pad.t + 4} fontSize="9" fill="#94A3B8">{hiY.toFixed(0)}</text>
        <text x={4} y={H - pad.b} fontSize="9" fill="#94A3B8">{loY.toFixed(0)}</text>
      </svg>
    </div>
  );
}
