import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { ORDERS, TODAY, DAY, CATEGORIES } from "./data.js";

export const RANGES = [
  { id: "30", label: "30 days", days: 30 },
  { id: "90", label: "90 days", days: 90 },
  { id: "365", label: "12 months", days: 365 },
];

// Filters live in the URL (?range=90&cat=Hardware,Software&region=Cairo&status=Paid)
// so a filtered view can be shared or bookmarked.
export function useFilters() {
  const [params, setParams] = useSearchParams();
  const range = RANGES.find((r) => r.id === params.get("range")) || RANGES[1];
  const cats = (params.get("cat") || "").split(",").filter((c) => CATEGORIES.includes(c));
  const region = params.get("region") || "";
  const status = params.get("status") || "";

  function set(next) {
    const p = new URLSearchParams(params);
    for (const [k, v] of Object.entries(next)) {
      if (v === "" || v == null || (Array.isArray(v) && !v.length)) p.delete(k);
      else p.set(k, Array.isArray(v) ? v.join(",") : v);
    }
    setParams(p, { replace: true });
  }
  const toggleCat = (c) => set({ cat: cats.includes(c) ? cats.filter((x) => x !== c) : [...cats, c] });
  const reset = () => setParams({}, { replace: true });

  const { current, previous } = useMemo(() => {
    const end = TODAY.getTime();
    const start = end - range.days * DAY;
    const prevStart = start - range.days * DAY;
    const ok = (o) =>
      (!cats.length || cats.includes(o.category)) && (!region || o.region === region) && (!status || o.status === status);
    return {
      current: ORDERS.filter((o) => o.ts > start && o.ts <= end && ok(o)),
      previous: ORDERS.filter((o) => o.ts > prevStart && o.ts <= start && ok(o)),
    };
  }, [range.days, cats.join(","), region, status]);

  const active = cats.length > 0 || !!region || !!status || range.id !== "90";
  return { range, cats, region, status, set, toggleCat, reset, current, previous, active };
}

export function summarize(list) {
  const paid = list.filter((o) => o.status === "Paid");
  const revenue = paid.reduce((s, o) => s + o.amount * o.qty, 0);
  return {
    revenue,
    orders: list.length,
    aov: paid.length ? revenue / paid.length : 0,
    refundRate: list.length ? (list.filter((o) => o.status === "Refunded").length / list.length) * 100 : 0,
  };
}
