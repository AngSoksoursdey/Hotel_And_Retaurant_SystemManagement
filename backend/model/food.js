const mongoose = require("mongoose");

const foodSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, default: "Main" },
    price: { type: Number, required: true, min: 0 },
    emoji: { type: String, default: "🍽️" },
    color: { type: String, default: "#e8efe9" },
    image: { type: String, default: "" }, // optional: paste any image URL here
    active: { type: Boolean, default: true },
  },
  { timestamps: true, collection: "Food" }
);

module.exports = mongoose.model("Food", foodSchema);