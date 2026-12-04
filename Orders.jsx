import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import FilterBar from "./FilterBar.jsx";
import { money, fmtDate } from "../data.js";

const PAGE = 10;
const COLS = [
  { key: "id", label: "Order" },
  { key: "customer", label: "Customer" },
  { key: "category", label: "Category" },
  { key: "region", label: "Region" },
  { key: "ts", label: "Date" },
  { key: "total", label: "Total", num: true },
  { key: "status", label: "Status" },
];

export default function Orders({ f }) {
  const [q, setQ] = useState("");
  const [sort, setSort] = useState({ key: "ts", dir: -1 });
  const [page, setPage] = useState(0);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = f.current
      .map((o) => ({ ...o, total: o.amount * o.qty }))
      .filter((o) => !needle || o.customer.toLowerCase().includes(needle) || o.id.toLowerCase().includes(needle));
    list.sort((a, b) => {
      const x = a[sort.key], y = b[sort.key];
      return (typeof x === "number" ? x - y : String(x).localeCompare(String(y))) * sort.dir;
    });
    return list;
  }, [f.current, q, sort]);

  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const cur = Math.min(page, pages - 1);
  const view = rows.slice(cur * PAGE, cur * PAGE + PAGE);
  const sortBy = (key) => { setSort((s) => ({ key, dir: s.key === key ? -s.dir : 1 })); setPage(0); };

  return (
    <>
      <header className="page-head">
        <div><h1>Orders</h1><p>{rows.length} orders in the last {f.range.label}. Sample data.</p></div>
        <input className="search" type="search" placeholder="Search name or order id" value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} aria-label="Search orders" />
      </header>
      <FilterBar f={f} showStatus />
      {rows.length === 0 ? (
        <div className="empty">Nothing found. <button onClick={() => { setQ(""); f.reset(); }}>Clear search and filters</button></div>
      ) : (
        <>
          <div className="table-wrap">
            <table className="orders">
              <thead>
                <tr>
                  {COLS.map((c) => (
                    <th key={c.key} className={c.num ? "num" : ""} aria-sort={sort.key === c.key ? (sort.dir === 1 ? "ascending" : "descending") : "none"}>
                      <button onClick={() => sortBy(c.key)}>{c.label}<i>{sort.key === c.key ? (sort.dir === 1 ? "↑" : "↓") : ""}</i></button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {view.map((o) => (
                  <tr key={o.id}>
                    <td data-l="Order"><Link to={`/orders/${o.id}`} className="mono">{o.id}</Link></td>
                    <td data-l="Customer">{o.customer}</td>
                    <td data-l="Category">{o.category}</td>
                    <td data-l="Region">{o.region}</td>
                    <td data-l="Date">{fmtDate(o.date)}</td>
                    <td data-l="Total" className="num mono">{money(o.total)}</td>
                    <td data-l="Status"><span className={"badge " + o.status.toLowerCase()}>{o.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <nav className="pager" aria-label="Pagination">
            <button disabled={cur === 0} onClick={() => setPage(cur - 1)}>Previous</button>
            <span>Page {cur + 1} of {pages}</span>
            <button disabled={cur >= pages - 1} onClick={() => setPage(cur + 1)}>Next</button>
          </nav>
        </>
      )}
    </>
  );
}
