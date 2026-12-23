import { useState } from "react";
import { BUILDABLE, DEMOLISH_COST, TYPES } from "../sim/constants.js";
import { getMetrics } from "../sim/engine.js";
import { useCityStore } from "../store/cityStore.js";

const number = (n) => n.toLocaleString("en-US");
const money = (tenths) => `Rp ${number(tenths / 10)}B`;

export default function Dashboard() {
  const { city, selected, night, running, toggleNight, toggleTraffic } = useCityStore();
  const { tool, setTool, message, nextMonth, newCity } = useCityStore();
  const [confirming, setConfirming] = useState(false);
  const m = getMetrics(city);
  const type = selected && TYPES[city.cells[selected]];
  const stats = [
    ["Population", number(m.population)],
    ["Congestion", `${Math.round(m.congestion)}%`],
    ["Green space", `${m.greenSpace.toFixed(1)}%`],
    ["City budget", money(city.budget)],
  ];
  return (
    <>
      <header className="panel title">
        <h1>Indonesia Future City</h1>
        <p>One district in 2045. Drag to rotate, scroll to zoom, click a building.</p>
      </header>
      <dl className="panel stats">
        {stats.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <aside className="panel side">
        <h2>District, month {city.tick}</h2>
        <p>Housing capacity: {number(m.capacity)}</p>
        <p>Jobs: {number(m.jobs)}</p>
        <p>Monthly balance: {money(m.monthlyBalance)}</p>
        <div className="tools">
          {[...BUILDABLE, "demolish"].map((key) => (
            <button key={key} aria-pressed={tool === key} onClick={() => setTool(tool === key ? null : key)}>
              {key === "demolish" ? "Demolish" : TYPES[key].label}
              <small>{money(key === "demolish" ? DEMOLISH_COST : TYPES[key].cost)}</small>
            </button>
          ))}
        </div>
        <div className="info" aria-live="polite">
          {message && <p>{message}</p>}
          {type ? (
            <>
              <h2>{type.label}</h2>
              <p>Block {selected}: {type.residents} residents, {type.jobs} jobs</p>
            </>
          ) : (
            <p>{tool ? "Click a block on the map." : "Select a building to see its details."}</p>
          )}
        </div>
      </aside>
      <nav className="panel actions">
        <button onClick={nextMonth}>Next month</button>
        <button onClick={() => { if (confirming) newCity(); setConfirming(!confirming); }}
          onBlur={() => setConfirming(false)}>
          {confirming ? "Click again to reset" : "New city"}
        </button>
        <button onClick={toggleNight}>{night ? "Switch to day" : "Switch to night"}</button>
        <button onClick={toggleTraffic}>{running ? "Pause traffic" : "Resume traffic"}</button>
      </nav>
    </>
  );
}