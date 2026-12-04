import { useMemo } from "react";
import { Link } from "react-router-dom";
import FilterBar from "./FilterBar.jsx";
import { AreaChart, Bars, Donut } from "../charts.jsx";
import { summarize } from "../useFilters.js";
import { CATEGORIES, REGIONS, TODAY, DAY, money, fmtDate } from "../data.js";

function delta(cur, prev) {
  if (!prev) return null;
  return ((cur - prev) / prev) * 100;
}

function Kpi({ label, value, d, invert }) {
  const good = d == null ? null : invert ? d <= 0 : d >= 0;
  return (
    <article className="kpi">
      <span>{label}</span>
      <b>{value}</b>
      {d != null && <em className={good ? "up" : "down"}>{d >= 0 ? "▲" : "▼"} {Math.abs(d).toFixed(1)}% vs previous period</em>}
    </article>
  );
}

// Group paid revenue into days, weeks or months depending on the range.
function series(list, days) {
  const end = TODAY.getTime();
  const size = days <= 30 ? 1 : days <= 90 ? 7 : 30;
  const n = Math.ceil(days / size);
  const buckets = Array.from({ length: n }, (_, i) => {
    const to = end - (n - 1 - i) * size * DAY;
    const d = new Date(to);
    return {
      y: 0,
      label: size === 30 ? d.toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" }) : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }),
      full: size === 1 ? fmtDate(d.toISOString().slice(0, 10)) : "week ending " + fmtDate(d.toISOString().slice(0, 10)),
    };
  });
  if (size === 30) buckets.forEach((b, i) => (b.full = "month ending " + b.full.replace("week ending ", "")));
  for (const o of list) {
    if (o.status !== "Paid") continue;
    const idx = n - 1 - Math.floor((end - o.ts) / (size * DAY));
    if (buckets[idx]) buckets[idx].y += o.amount * o.qty;
  }
  return buckets;
}

export default function Overview({ f }) {
  const cur = useMemo(() => summarize(f.current), [f.current]);
  const prev = useMemo(() => summarize(f.previous), [f.previous]);
  const points = useMemo(() => series(f.current, f.range.days), [f.current, f.range.days]);
  const money$ = (v, short) => (short && v >= 1000 ? "$" + (v / 1000).toFixed(v >= 10000 ? 0 : 1) + "k" : money(v));

  const byCat = CATEGORIES.map((c) => ({ name: c, value: f.current.filter((o) => o.category === c && o.status === "Paid").reduce((s, o) => s + o.amount * o.qty, 0) })).sort((a, b) => b.value - a.value);
  const byRegion = REGIONS.map((r) => ({ name: r, value: f.current.filter((o) => o.region === r && o.status === "Paid").reduce((s, o) => s + o.amount * o.qty, 0) })).sort((a, b) => b.value - a.value);
  const recent = f.current.slice(0, 6);

  return (
    <>
      <header className="page-head">
        <div><h1>Overview</h1><p>Paid revenue and orders for the last {f.range.label}. Sample data.</p></div>
      </header>
      <FilterBar f={f} />
      {f.current.length === 0 ? (
        <div className="empty">No orders match these filters. <button onClick={f.reset}>Reset filters</button></div>
      ) : (
        <>
          <section className="kpis">
            <Kpi label="Revenue" value={money(cur.revenue)} d={delta(cur.revenue, prev.revenue)} />
            <Kpi label="Orders" value={cur.orders} d={delta(cur.orders, prev.orders)} />
            <Kpi label="Avg. order value" value={money(cur.aov)} d={delta(cur.aov, prev.aov)} />
            <Kpi label="Refund rate" value={cur.refundRate.toFixed(1) + "%"} d={prev.refundRate ? delta(cur.refundRate, prev.refundRate) : null} invert />
          </section>
          <section className="grid">
            <article className="card wide-card">
              <h2>Revenue over time</h2>
              <AreaChart points={points} format={money$} />
            </article>
            <article className="card">
              <h2>Revenue by category</h2>
              <Bars rows={byCat} format={money} />
            </article>
            <article className="card">
              <h2>Revenue by region</h2>
              <Donut rows={byRegion.filter((r) => r.value > 0)} format={money$} />
            </article>
            <article className="card wide-card">
              <div className="card-head"><h2>Latest orders</h2><Link to="/orders">See all orders</Link></div>
              <ul className="latest">
                {recent.map((o) => (
                  <li key={o.id}>
                    <Link to={`/orders/${o.id}`}>
                      <span className="who"><b>{o.customer}</b><small>{o.id} · {o.category}</small></span>
                      <span className={"badge " + o.status.toLowerCase()}>{o.status}</span>
                      <span className="amt">{money(o.amount * o.qty)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </article>
          </section>
        </>
      )}
    </>
  );
}
