import express from "express";
import mongoose from "mongoose";
import cors from "cors";

const app = express();
app.use(express.json());
app.use(cors());

mongoose.connect("mongodb://localhost:27017/expenseTracker")
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

const transactionSchema = new mongoose.Schema({
  type: String,    
  category: String, 
  amount: Number,
  date: { type: Date, default: Date.now }
});

const Transaction = mongoose.model("Transaction", transactionSchema);

app.get("/transactions", async (req, res) => {
  const data = await Transaction.find();
  res.json(data);
});

app.post("/transactions", async (req, res) => {
  const { type, category, amount } = req.body;
  const newTransaction = new Transaction({ type, category, amount });
  await newTransaction.save();
  res.json(newTransaction);
});

app.put("/transactions/:id", async (req, res) => {
  const { id } = req.params;
  const { type, category, amount } = req.body;
  try {
    const updatedTransaction = await Transaction.findByIdAndUpdate(
      id,
      { type, category, amount },
      { new: true }
    );
    if (!updatedTransaction) return res.status(404).json({ message: "Transaction not found" });
    res.json(updatedTransaction);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to update transaction" });
  }
});

app.delete("/transactions/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await Transaction.findByIdAndDelete(id);
    res.json({ message: "Transaction deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to delete transaction" });
  }
});

app.listen(5000, () => console.log("Server running on port 5000"));