import { RANGES } from "../useFilters.js";
import { CATEGORIES, REGIONS, STATUSES } from "../data.js";

export default function FilterBar({ f, showStatus }) {
  return (
    <section className="filters" aria-label="Filters">
      <div className="seg" role="group" aria-label="Date range">
        {RANGES.map((r) => (
          <button key={r.id} className={f.range.id === r.id ? "on" : ""} onClick={() => f.set({ range: r.id === "90" ? "" : r.id })}>{r.label}</button>
        ))}
      </div>
      <div className="chips" role="group" aria-label="Category">
        {CATEGORIES.map((c) => (
          <button key={c} className={"chip" + (f.cats.includes(c) ? " on" : "")} aria-pressed={f.cats.includes(c)} onClick={() => f.toggleCat(c)}>{c}</button>
        ))}
      </div>
      <div className="selects">
        <label>Region
          <select value={f.region} onChange={(e) => f.set({ region: e.target.value })}>
            <option value="">All regions</option>
            {REGIONS.map((r) => <option key={r}>{r}</option>)}
          </select>
        </label>
        {showStatus && (
          <label>Status
            <select value={f.status} onChange={(e) => f.set({ status: e.target.value })}>
              <option value="">Any status</option>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
        )}
        {f.active && <button className="reset" onClick={f.reset}>Reset</button>}
      </div>
    </section>
  );
}
