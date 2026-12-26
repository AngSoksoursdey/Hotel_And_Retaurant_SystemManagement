const mongoose = require("mongoose");

const roomSchema = new mongoose.Schema(
  {
    number: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true }, // e.g. "Deluxe King"
    floor: { type: Number, default: 1 },
    rate: { type: Number, required: true, min: 0 },
    capacity: { type: Number, default: 2, min: 1 },
    maintenance: { type: Boolean, default: false }
  },
  { timestamps: true, collection: "Room" }
);

module.exports = mongoose.model("Room", roomSchema);
