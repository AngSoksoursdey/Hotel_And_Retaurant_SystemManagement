const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    amount: { type: Number, required: true, min: 0.01 },
    method: { type: String, enum: ["cash", "card", "bank"], default: "cash" },
    paidAt: { type: Date, default: Date.now },
    recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
  },
  { _id: true }
);

const bookingSchema = new mongoose.Schema(
  {
    guestName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    room: { type: mongoose.Schema.Types.ObjectId, ref: "Room", required: true },
    checkIn: { type: Date, required: true },
    checkOut: { type: Date, required: true },
    guests: { type: Number, default: 1, min: 1 },
    status: { type: String, enum: ["pending", "confirmed", "rejected"], default: "pending" },
    checkInTime: { type: String },  // "14:00", set when confirmed
    checkOutTime: { type: String }, // "12:00", set when confirmed
    decidedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    payments: { type: [paymentSchema], default: [] }
  },
  { timestamps: true, collection: "Booking" }
);

module.exports = mongoose.model("Booking", bookingSchema);
