
import { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

const API = "http://localhost:5000/api/expenses";

const CATS = {
  Food: ["🍔", "#fb7185"],
  Transport: ["🚌", "#38bdf8"],
  Shopping: ["🛍️", "#a78bfa"],
  Bills: ["💡", "#fbbf24"],
  Other: ["✨", "#34d399"]
};

const empty = { title: "", amount: "", category: "Food" };

export default function App() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [filter, setFilter] = useState("All");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = () =>
    axios.get(API)
      .then(r => {
        setList(r.data);
        setError("");
      })
      .catch(() => setError("Server not reachable. Is the backend running?"))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const submit = async (e) => {
    e.preventDefault();

    if (!form.title.trim() || Number(form.amount) <= 0) {
      setError("Enter a title and an amount above 0");
      return;
    }

    try {
      const body = { ...form, amount: Number(form.amount) };

      if (editId) {
        await axios.put(`${API}/${editId}`, body);
      } else {
        await axios.post(API, body);
      }

      setForm(empty);
      setEditId(null);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this expense?")) return;

    try {
      await axios.delete(`${API}/${id}`);
      load();
    } catch {
      setError("Could not delete");
    }
  };

  const sum = (a) => a.reduce((s, x) => s + x.amount, 0);
  const total = sum(list);

  const shown = filter === "All"
    ? list
    : list.filter(x => x.category === filter);

  const set = (k) => (e) =>
    setForm({ ...form, [k]: e.target.value });

  return (
    <main>
      <h1>Pocketly</h1>

      <section className="glass hero">
        <small>TOTAL SPENT</small>
        <h2>₹{total.toFixed(2)}</h2>

        <div className="bar">
          {Object.keys(CATS).map(c => (
            <i
              key={c}
              title={c}
              style={{
                width: `${total ? (sum(list.filter(x => x.category === c)) / total) * 100 : 0}%`,
                background: CATS[c][1]
              }}
            />
          ))}
        </div>
      </section>

      <form className="glass" onSubmit={submit}>
        <input
          placeholder="What did you buy?"
          value={form.title}
          onChange={set("title")}
        />

        <input
          type="number"
          step="0.01"
          placeholder="₹ Amount"
          value={form.amount}
          onChange={set("amount")}
        />

        <div className="chips">
          {Object.keys(CATS).map(c => (
            <button
              type="button"
              key={c}
              className={form.category === c ? "on" : ""}
              onClick={() => setForm({ ...form, category: c })}
            >
              {CATS[c][0]} {c}
            </button>
          ))}
        </div>

        <button className="main">
          {editId ? "Update" : "Add"} expense
        </button>

        {editId && (
          <button
            type="button"
            className="link"
            onClick={() => {
              setEditId(null);
              setForm(empty);
            }}
          >
            Cancel edit
          </button>
        )}

        {error && <p className="err">{error}</p>}
      </form>

      <div className="chips filter">
        {["All", ...Object.keys(CATS)].map(c => (
          <button
            key={c}
            className={filter === c ? "on" : ""}
            onClick={() => setFilter(c)}
          >
            {c}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="muted">Loading...</p>
      ) : shown.length === 0 ? (
        <p className="muted">Nothing here yet ✨</p>
      ) : (
        shown.map(x => (
          <div
            className="glass row"
            key={x._id}
            style={{
              borderLeft: `4px solid ${CATS[x.category]?.[1] || "#999"}`
            }}
          >
            <span className="ico">
              {CATS[x.category]?.[0] || "✨"}
            </span>

            <div>
              <b>{x.title}</b>
              <small>{new Date(x.date).toLocaleDateString()}</small>
            </div>

            <strong>₹{x.amount.toFixed(2)}</strong>

            <button
              className="link"
              onClick={() => {
                setEditId(x._id);
                setForm({
                  title: x.title,
                  amount: x.amount,
                  category: x.category
                });
                window.scrollTo(0, 0);
              }}
            >
              Edit
            </button>

            <button
              className="link red"
              onClick={() => remove(x._id)}
            >
              ✕
            </button>
          </div>
        ))
      )}
    </main>
  );
}
