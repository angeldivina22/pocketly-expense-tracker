import { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

const API = "http://localhost:5000/api/expenses";
const CATS = { Food: ["🍔", "#fb7185"], Transport: ["🚌", "#38bdf8"], Shopping: ["🛍️", "#a78bfa"], Bills: ["💡", "#fbbf24"], Other: ["✨", "#34d399"] };
const today = () => new Date().toISOString().slice(0, 10);
const empty = { title: "", amount: "", category: "Food", date: today() };
const inr = (n) => "₹" + Number(n).toLocaleString("en-IN", { maximumFractionDigits: 2 });
const ym = (d) => String(d).slice(0, 7);
const sum = (a) => a.reduce((s, x) => s + Number(x.amount), 0);

export default function App() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [q, setQ] = useState({ cat: "All", search: "", sort: "newest", month: "All" });
  const [budget, setBudget] = useState(() => Number(localStorage.getItem("budget")) || 0);
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "dark");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = () => axios.get(API).then((r) => { setList(r.data); setError(""); })
    .catch(() => setError("Server not reachable. Is the backend running?")).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);
  useEffect(() => { localStorage.setItem("budget", budget); }, [budget]);
  useEffect(() => { localStorage.setItem("theme", theme); document.documentElement.dataset.theme = theme; }, [theme]);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || Number(form.amount) <= 0) return setError("Enter a title and an amount above 0");
    try {
      const body = { ...form, title: form.title.trim(), amount: Number(form.amount) };
      editId ? await axios.put(`${API}/${editId}`, body) : await axios.post(API, body);
      setForm(empty); setEditId(null); load();
    } catch (err) { setError(err.response?.data?.message || "Something went wrong"); }
  };
  const remove = async (id) => {
    if (!window.confirm("Delete this expense?")) return;
    try { await axios.delete(`${API}/${id}`); load(); } catch { setError("Could not delete"); }
  };
  const duplicate = ({ title, amount, category }) =>
    axios.post(API, { title, amount, category, date: today() }).then(load).catch(() => setError("Could not duplicate"));

  const now = new Date();
  const thisKey = ym(today());
  const total = sum(list);
  const month = sum(list.filter((x) => ym(x.date) === thisKey));
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const perDay = month / now.getDate();
  const byCat = Object.keys(CATS).map((name) => ({ name, amount: sum(list.filter((x) => x.category === name)) }));
  const top = [...byCat].sort((a, b) => b.amount - a.amount)[0];
  let acc = 0;
  const donut = total ? byCat.map((c) => { const s = acc; acc += (c.amount / total) * 100; return `${CATS[c.name][1]} ${s}% ${acc}%`; }).join(",") : "#334155 0 100%";
  const trend = [...Array(6)].map((_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    return { label: d.toLocaleString("en-IN", { month: "short" }), v: sum(list.filter((x) => ym(x.date) === k)) };
  });
  const peak = Math.max(...trend.map((t) => t.v), 1);
  const left = budget - month;
  const months = [...new Set(list.map((x) => ym(x.date)))].sort().reverse();

  const sorters = { newest: (a, b) => new Date(b.date) - new Date(a.date), oldest: (a, b) => new Date(a.date) - new Date(b.date), highest: (a, b) => b.amount - a.amount, lowest: (a, b) => a.amount - b.amount };
  const shown = list.filter((x) => (q.cat === "All" || x.category === q.cat) && (q.month === "All" || ym(x.date) === q.month) && x.title.toLowerCase().includes(q.search.toLowerCase())).sort(sorters[q.sort]);

  const exportCsv = () => {
    const rows = ["Title,Category,Amount,Date", ...shown.map((x) => `"${x.title.replace(/"/g, '""')}",${x.category},${x.amount},${x.date.slice(0, 10)}`)];
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([rows.join("\n")], { type: "text/csv" }));
    a.download = "pocketly.csv"; a.click();
  };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const setQuery = (k) => (e) => setQ({ ...q, [k]: e.target.value });
  const stats = [["₹", "Total spent", inr(total)], ["📅", "This month", inr(month)], ["🧾", "Entries", list.length], ["⭐", "Highest", inr(Math.max(0, ...list.map((x) => x.amount)))]];

  return (
    <main>
      <div className="head"><h1>✦ Pocketly</h1><button className="link" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? "☀️ Light" : "🌙 Dark"}</button></div>
      <section className="stats">{stats.map(([i, l, v]) => <div className="glass" key={l}><span>{i}</span><small>{l}</small><h2>{v}</h2></div>)}</section>

      <section className="two">
        <div className="glass">
          <h3>Monthly budget</h3>
          <input type="number" min="0" placeholder="Set budget (₹)" value={budget || ""} onChange={(e) => setBudget(Number(e.target.value))} />
          <div className="track"><div style={{ width: `${budget ? Math.min((month / budget) * 100, 100) : 0}%`, background: budget && left < 0 ? "#fb7185" : "#34d399" }} /></div>
          <small>{!budget ? "No budget set" : left < 0 ? `⚠️ Over budget by ${inr(-left)}` : `${inr(left)} left · ${inr(left / Math.max(daysInMonth - now.getDate(), 1))}/day allowed`}</small>
        </div>
        <div className="glass">
          <h3>Insights</h3>
          <small>{total ? `${CATS[top.name][0]} Top category: ${top.name} (${inr(top.amount)})` : "Add expenses to see insights"}</small>
          <small>📈 Daily average: {inr(perDay)}</small>
          <small>🔮 Projected this month: {inr(perDay * daysInMonth)}</small>
        </div>
      </section>

      <section className="two">
        <div className="glass">
          <h3>6-month trend</h3>
          <div className="trend">{trend.map((t) => <div key={t.label} title={inr(t.v)}><i style={{ height: `${(t.v / peak) * 100}%` }} /><small>{t.label}</small></div>)}</div>
        </div>
        <div className="glass donut-box">
          <div className="donut" style={{ background: `conic-gradient(${donut})` }} />
          <div>{byCat.filter((c) => c.amount).map((c) => <small key={c.name} style={{ display: "block" }}><span style={{ color: CATS[c.name][1] }}>●</span> {c.name} {inr(c.amount)}</small>)}</div>
        </div>
      </section>

      <form className="glass" onSubmit={submit}>
        <h3>{editId ? "Update expense" : "Add expense"}</h3>
        <input placeholder="What did you spend on?" value={form.title} onChange={set("title")} />
        <div className="two">
          <input type="number" step="0.01" placeholder="₹ Amount" value={form.amount} onChange={set("amount")} />
          <input type="date" value={form.date} onChange={set("date")} />
        </div>
        <div className="chips">{Object.keys(CATS).map((c) => <button type="button" key={c} className={form.category === c ? "on" : ""} onClick={() => setForm({ ...form, category: c })}>{CATS[c][0]} {c}</button>)}</div>
        <button className="main">{editId ? "Save changes" : "+ Add expense"}</button>
        {editId && <button type="button" className="link" onClick={() => { setEditId(null); setForm(empty); }}>Cancel editing</button>}
        {error && <p className="err">{error}</p>}
      </form>

      <section className="glass">
        <div className="head"><h3>Transactions ({shown.length})</h3><button className="link" onClick={exportCsv}>⬇ CSV</button></div>
        <input placeholder="🔍 Search..." value={q.search} onChange={setQuery("search")} />
        <div className="three">
          <select value={q.cat} onChange={setQuery("cat")}>{["All", ...Object.keys(CATS)].map((c) => <option key={c}>{c}</option>)}</select>
          <select value={q.month} onChange={setQuery("month")}>{["All", ...months].map((m) => <option key={m}>{m}</option>)}</select>
          <select value={q.sort} onChange={setQuery("sort")}>{Object.keys(sorters).map((s) => <option key={s}>{s}</option>)}</select>
        </div>
        {loading ? <p className="muted">Loading...</p> : !shown.length ? <p className="muted">No expenses found ✨</p> : shown.map((x) => (
          <div className="row" key={x._id}>
            <span className="ico" style={{ background: (CATS[x.category]?.[1] || "#999") + "33" }}>{CATS[x.category]?.[0] || "✨"}</span>
            <div><b>{x.title}</b><small>{x.category} · {new Date(x.date).toLocaleDateString("en-IN")}</small></div>
            <strong>{inr(x.amount)}</strong>
            <button className="link" title="Duplicate" onClick={() => duplicate(x)}>⧉</button>
            <button className="link" onClick={() => { setEditId(x._id); setForm({ title: x.title, amount: x.amount, category: x.category, date: x.date.slice(0, 10) }); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</button>
            <button className="link red" onClick={() => remove(x._id)}>✕</button>
          </div>
        ))}
      </section>
    </main>
  );
}