import { Link, useParams } from "react-router-dom";
import { ORDERS, money, fmtDate } from "../data.js";

export default function OrderDetail() {
  const { id } = useParams();
  const o = ORDERS.find((x) => x.id === id);
  if (!o) {
    return (
      <div className="empty">
        <p>There is no order called {id}.</p>
        <Link to="/orders">Back to orders</Link>
      </div>
    );
  }
  const steps = o.status === "Refunded" ? ["Placed", "Paid", "Refunded"] : o.status === "Pending" ? ["Placed"] : ["Placed", "Paid", "Delivered"];
  return (
    <>
      <Link className="back" to="/orders">← All orders</Link>
      <header className="page-head">
        <div><h1 className="mono">{o.id}</h1><p>{o.customer} · {fmtDate(o.date)}</p></div>
        <span className={"badge big " + o.status.toLowerCase()}>{o.status}</span>
      </header>
      <section className="grid two">
        <article className="card">
          <h2>Summary</h2>
          <dl className="facts">
            <div><dt>Category</dt><dd>{o.category}</dd></div>
            <div><dt>Region</dt><dd>{o.region}</dd></div>
            <div><dt>Unit price</dt><dd className="mono">{money(o.amount)}</dd></div>
            <div><dt>Quantity</dt><dd className="mono">{o.qty}</dd></div>
            <div className="total"><dt>Total</dt><dd className="mono">{money(o.amount * o.qty)}</dd></div>
          </dl>
        </article>
        <article className="card">
          <h2>Timeline</h2>
          <ol className="timeline">
            {steps.map((s, i) => (
              <li key={s} className={i === steps.length - 1 ? "now" : ""}><i /><span>{s}</span></li>
            ))}
          </ol>
          <p className="muted">All orders, names and amounts in this demo are made up.</p>
        </article>
      </section>
    </>
  );
}
