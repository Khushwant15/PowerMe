import { WORKOUT_LIFTS } from "../data/workout";

export default function WorkoutProgressChart({ points = [] }) {
  const validPoints = points.filter((point) => Number.isFinite(Number(point.estimatedOneRepMaxKg)) && point.trainingDate);
  if (validPoints.length === 0) {
    return <div className="workout-chart-empty"><span aria-hidden="true">⌁</span><strong>Your progress chart will appear here</strong><p>Log a few training sets to see your estimated one rep max over time.</p></div>;
  }

  const timestamps = validPoints.map((point) => new Date(`${point.trainingDate}T00:00:00`).getTime());
  const minTime = Math.min(...timestamps);
  const maxTime = Math.max(...timestamps);
  const maxValue = Math.max(...validPoints.map((point) => Number(point.estimatedOneRepMaxKg)), 10);
  const chartTop = 24;
  const chartBottom = 228;
  const chartLeft = 54;
  const chartRight = 732;
  const roundScale = Math.ceil(maxValue / 4 / 10) * 10 || 10;
  const yMax = roundScale * 4;
  const toX = (time) => chartLeft + ((time - minTime) / Math.max(1, maxTime - minTime)) * (chartRight - chartLeft);
  const toY = (value) => chartBottom - (Number(value) / yMax) * (chartBottom - chartTop);
  const ticks = Array.from({ length: 5 }, (_, index) => ({
    value: yMax - index * roundScale,
    y: chartTop + index * ((chartBottom - chartTop) / 4),
  }));
  const dateTicks = minTime === maxTime
    ? [{ x: chartLeft, label: new Date(minTime).toLocaleDateString(undefined, { month: "short", day: "numeric" }) }]
    : Array.from({ length: 5 }, (_, index) => {
      const time = minTime + ((maxTime - minTime) * index) / 4;
      return { x: toX(time), label: new Date(time).toLocaleDateString(undefined, { month: "short", day: "numeric" }) };
    });

  return <div className="workout-chart-wrap">
    <svg viewBox="0 0 760 278" role="img" aria-label="Estimated one rep max progress chart for squat, bench press, and deadlift">
      {ticks.map((tick) => <g key={tick.value}>
        <line x1={chartLeft} x2={chartRight} y1={tick.y} y2={tick.y} className="workout-chart-gridline" />
        <text x={chartLeft - 10} y={tick.y + 4} textAnchor="end" className="workout-chart-axis-label">{tick.value}</text>
      </g>)}
      {dateTicks.map((tick, index) => <text key={`${tick.label}-${index}`} x={tick.x} y="254" textAnchor={dateTicks.length === 1 || index === 0 ? "start" : index === dateTicks.length - 1 ? "end" : "middle"} className="workout-chart-axis-label">{tick.label}</text>)}
      {WORKOUT_LIFTS.map((lift) => {
        const series = validPoints.filter((point) => point.lift === lift.id);
        if (!series.length) return null;
        const path = series.map((point, index) => {
          const time = new Date(`${point.trainingDate}T00:00:00`).getTime();
          return `${index === 0 ? "M" : "L"}${toX(time).toFixed(1)},${toY(point.estimatedOneRepMaxKg).toFixed(1)}`;
        }).join(" ");
        return <g key={lift.id}>
          {series.length > 1 && <path d={path} fill="none" stroke={lift.color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />}
          {series.map((point, index) => {
            const time = new Date(`${point.trainingDate}T00:00:00`).getTime();
            return <circle key={`${point.trainingDate}-${index}`} cx={toX(time)} cy={toY(point.estimatedOneRepMaxKg)} r="4.5" fill={lift.color} stroke="#151719" strokeWidth="2" />;
          })}
        </g>;
      })}
    </svg>
    <div className="workout-chart-legend">{WORKOUT_LIFTS.map((lift) => <span key={lift.id}><i style={{ background: lift.color }} />{lift.label}</span>)}</div>
  </div>;
}
