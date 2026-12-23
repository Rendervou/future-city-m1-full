import { useEffect, useState } from "react";
import { getAlerts } from "../sim/alerts.js";
import { getMetrics, snapshot } from "../sim/engine.js";
import { useCityStore } from "../store/cityStore.js";

const VIEWS = {
  population: ["Population", (v) => v.toLocaleString("en-US"),
    (p) => `Residents move toward housing capacity (${p.capacity.toLocaleString("en-US")}).`],
  budget: ["Budget", (v) => `Rp ${(v / 10).toLocaleString("en-US")}B`,
    (p) => `Balance that month: Rp ${p.monthlyBalance / 10}B. Building also costs money.`],
  congestion: ["Traffic", (v) => `${v.toFixed(1)}%`,
    (p) => `${p.roads} connected road blocks serve ${p.population.toLocaleString("en-US")} residents and local jobs.`],
};

export default function Trends() {
  const city = useCityStore((s) => s.city);
  const nextMonth = useCityStore((s) => s.nextMonth);
  const setTool = useCityStore((s) => s.setTool);
  const [open, setOpen] = useState(true);
  const [view, setView] = useState("population");
  const [picked, setPicked] = useState(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(nextMonth, 1200);
    return () => clearInterval(timer);
  }, [playing, nextMonth]);

  const past = (city.history ?? []).filter((h) => h.tick < city.tick);
  const data = [...past, snapshot(city)];
  const [, format, explain] = VIEWS[view];
  const values = data.map((d) => d[view]);
  const min = Math.min(...values);
  const range = Math.max(...values) - min;
  const x = (i) => (data.length > 1 ? 10 + (i * 260) / (data.length - 1) : 140);
  const y = (v) => (range ? 80 - ((v - min) / range) * 70 : 45);
  const found = data.findIndex((d) => d.tick === picked);
  const index = found < 0 ? data.length - 1 : found;
  const point = data[index];
  const change = index ? point[view] - data[index - 1][view] : 0;

  return (
    <section className="panel trends">
      <button onClick={() => setOpen(!open)} aria-expanded={open}>
        {open ? "Hide trends" : "Show trends"}
      </button>
      {open && (
        <>
          <div className="tabs">
            {Object.entries(VIEWS).map(([key, [label]]) => (
              <button key={key} aria-pressed={view === key} onClick={() => setView(key)}>{label}</button>
            ))}
          </div>
          <svg viewBox="0 0 280 90" role="group" aria-label={`${VIEWS[view][0]} by month`}>
            <polyline points={data.map((d, i) => `${x(i)},${y(d[view])}`).join(" ")}
              fill="none" stroke="var(--accent)" strokeWidth="2" />
            {data.map((d, i) => (
              <circle key={d.tick} cx={x(i)} cy={y(d[view])} r={i === index ? 6 : 4} fill="var(--accent)"
                tabIndex="0" role="button" aria-label={`Month ${d.tick}: ${format(d[view])}`}
                onClick={() => setPicked(d.tick)} onMouseEnter={() => setPicked(d.tick)}
                onFocus={() => setPicked(d.tick)} />
            ))}
          </svg>
          <p>Month {point.tick}: <b>{format(point[view])}</b>
            {index > 0 && ` (${change >= 0 ? "up" : "down"} ${format(Math.abs(change))})`}</p>
          <p>{explain(point)}</p>
          <button onClick={() => { setPicked(null); setPlaying(!playing); }}>
            {playing ? "Pause time" : "Play time"}
          </button>
          <ul>
            {getAlerts(getMetrics(city)).map((alert) => (
              <li key={alert.tool}>
                <span>{alert.text}</span>
                <button onClick={() => setTool(alert.tool)}>Fix</button>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}