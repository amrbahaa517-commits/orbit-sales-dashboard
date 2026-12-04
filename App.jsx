import { NavLink, Route, Routes, Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import Overview from "./pages/Overview.jsx";
import Orders from "./pages/Orders.jsx";
import OrderDetail from "./pages/OrderDetail.jsx";
import { useFilters } from "./useFilters.js";

const Icon = ({ d }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);

export default function App() {
  const f = useFilters();
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  const q = window.location.hash.includes("?") ? "?" + window.location.hash.split("?")[1] : "";

  return (
    <div className="shell">
      <aside className="side">
        <Link to="/" className="brand"><i /> Orbit</Link>
        <nav aria-label="Main">
          <NavLink to={"/" + q} end><Icon d="M4 13h6V4H4zM14 20h6V11h-6zM4 20h6v-3H4zM14 8h6V4h-6z" />Overview</NavLink>
          <NavLink to={"/orders" + q}><Icon d="M6 4h12v16l-3-2-3 2-3-2-3 2zM9 9h6M9 13h6" />Orders</NavLink>
        </nav>
        <p className="demo-note">Demo project with sample data. Not a real business.</p>
      </aside>
      <main className="main">
        <Routes>
          <Route path="/" element={<Overview f={f} />} />
          <Route path="/orders" element={<Orders f={f} />} />
          <Route path="/orders/:id" element={<OrderDetail />} />
          <Route path="*" element={<div className="empty">Page not found. <Link to="/">Go to overview</Link></div>} />
        </Routes>
      </main>
    </div>
  );
}
