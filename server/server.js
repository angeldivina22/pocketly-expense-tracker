
require("dotenv").config();
const express = require("express"), cors = require("cors"), mongoose = require("mongoose");

const Expense = mongoose.model("Expense", new mongoose.Schema({
  title: { type: String, required: [true, "Title is required"], trim: true },
  amount: { type: Number, required: [true, "Amount is required"], min: [0.01, "Amount must be above 0"] },
  category: { type: String, default: "Other" },
  date: { type: Date, default: Date.now },
}));

const app = express();
app.use(cors(), express.json());
const wrap = (fn) => (req, res, next) => fn(req, res).catch(next);

app.get("/api/expenses", wrap(async (q, r) => r.json(await Expense.find().sort({ date: -1 }))));
app.post("/api/expenses", wrap(async (q, r) => r.status(201).json(await Expense.create(q.body))));

app.put("/api/expenses/:id", wrap(async (q, r) => {
  const e = await Expense.findByIdAndUpdate(q.params.id, q.body, { new: true, runValidators: true });
  e ? r.json(e) : r.status(404).json({ message: "Expense not found" });
}));

app.delete("/api/expenses/:id", wrap(async (q, r) => {
  const e = await Expense.findByIdAndDelete(q.params.id);
  e ? r.json({ message: "Deleted" }) : r.status(404).json({ message: "Expense not found" });
}));

app.use((err, q, r, n) => {
  if (err.name === "ValidationError")
    return r.status(400).json({ message: Object.values(err.errors).map(e => e.message).join(", ") });
  if (err.name === "CastError") return r.status(400).json({ message: "Invalid ID" });
  console.error(err);
  r.status(500).json({ message: "Server error" });
});

mongoose.connect(process.env.MONGO_URI)
  .then(() => app.listen(process.env.PORT || 5000, () => console.log("Server running")))
  .catch(e => console.error("DB connection failed:", e.message));
