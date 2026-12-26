const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema(
  {
    food: { type: mongoose.Schema.Types.ObjectId, ref: "Food" },
    foodName: { type: String, required: true },
    price: { type: Number, required: true },
    qty: { type: Number, required: true, min: 1 },
    amount: { type: Number, required: true },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    cardId: { type: String, required: true, unique: true },
    customerName: { type: String, required: true, trim: true },
    items: { type: [itemSchema], default: [] },
    total: { type: Number, required: true },
    payments: [
      {
        amount: Number,
        method: { type: String, enum: ["cash", "card", "bank"], default: "cash" },
        paidAt: { type: Date, default: Date.now },
        recordedBy: String,
      },
    ],
    createdBy: String,
    docDate: { type: Date, default: Date.now },
  },
  { timestamps: true, collection: "RestaurantOrder" }
);

module.exports = mongoose.model("RestaurantOrder", orderSchema);