// Sample data only. Generated with a seeded random generator so it is the same on every load.
// "Today" is fixed so the demo always looks the same.
export const TODAY = new Date("2026-12-04T12:00:00Z");
export const DAY = 86400000;

export const CATEGORIES = ["Hardware", "Software", "Services", "Accessories"];
export const REGIONS = ["Cairo", "Alexandria", "Giza", "Delta", "Upper Egypt"];
export const STATUSES = ["Paid", "Pending", "Refunded"];

function rng(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FIRST = ["Nour", "Omar", "Salma", "Youssef", "Mariam", "Karim", "Laila", "Hassan", "Dina", "Tarek", "Rania", "Mostafa", "Hana", "Ziad", "Farida", "Adel", "Mona", "Sherif", "Aya", "Walid"];
const LAST = ["Mansour", "Fahmy", "Saad", "Naguib", "Abdelrahman", "Haddad", "Selim", "Rashed", "Zaki", "Ghanem", "Soliman", "Kamel"];
const PRICE = { Hardware: [180, 1400], Software: [40, 520], Services: [250, 2400], Accessories: [12, 160] };
const WEIGHT = { Hardware: 0.26, Software: 0.34, Services: 0.14, Accessories: 0.26 };
const RW = [0.34, 0.22, 0.18, 0.14, 0.12];

function pick(r, list, weights) {
  if (!weights) return list[Math.floor(r() * list.length)];
  let x = r(), acc = 0;
  for (let i = 0; i < list.length; i++) { acc += weights[i]; if (x <= acc) return list[i]; }
  return list[list.length - 1];
}

function build() {
  const r = rng(20261204);
  const out = [];
  for (let i = 0; i < 620; i++) {
    const age = Math.floor(Math.pow(r(), 0.85) * 365);        // a little more recent weight
    const cat = pick(r, CATEGORIES, CATEGORIES.map((c) => WEIGHT[c]));
    const [lo, hi] = PRICE[cat];
    const season = 1 + 0.25 * Math.sin(((365 - age) / 365) * Math.PI * 2 - 1);
    const amount = Math.round((lo + r() * (hi - lo)) * season);
    const roll = r();
    const status = roll < 0.07 ? "Refunded" : roll < 0.19 ? "Pending" : "Paid";
    const date = new Date(TODAY.getTime() - age * DAY);
    out.push({
      id: "ORB-" + String(1000 + i),
      customer: pick(r, FIRST) + " " + pick(r, LAST),
      category: cat,
      region: pick(r, REGIONS, RW),
      amount,
      qty: 1 + Math.floor(r() * 4),
      status,
      date: date.toISOString().slice(0, 10),
      ts: date.getTime(),
    });
  }
  return out.sort((a, b) => b.ts - a.ts);
}

export const ORDERS = build();
export const money = (n) => "$" + Math.round(n).toLocaleString("en-US");
export const fmtDate = (iso) => new Date(iso + "T12:00:00Z").toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
