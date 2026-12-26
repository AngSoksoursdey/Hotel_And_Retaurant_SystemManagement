const mongoose = require("mongoose");
const Booking = require("../model/booking");

const money = n => Math.round(n * 100) / 100;

// Adds nights, total, paid, balance and paymentStatus to a booking
function summarize(booking) {
  const b = booking.toObject();
  const nights = Math.max(1, Math.round((new Date(b.checkOut) - new Date(b.checkIn)) / 86400000));
  const total = money((b.room && b.room.rate ? b.room.rate : 0) * nights);
  const paid = money((b.payments || []).reduce((sum, p) => sum + p.amount, 0));
  const balance = money(Math.max(0, total - paid));
  const paymentStatus = paid <= 0 ? "unpaid" : balance <= 0 ? "paid" : "partial";
  return { ...b, nights, total, paid, balance, paymentStatus };
}

// All bookings that can be paid (rejected ones are left out)
exports.list = async (req, res) => {
  const bookings = await Booking.find({ status: { $ne: "rejected" } })
    .populate("room", "number name rate")
    .sort({ createdAt: -1 });
  res.json(bookings.map(summarize));
};

// Record a payment for one booking
exports.pay = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Booking not found." });

  const booking = await Booking.findById(req.params.id).populate("room", "number name rate");
  if (!booking || booking.status === "rejected") return res.status(404).json({ message: "Booking not found." });

  const amount = money(Number(req.body.amount));
  const method = ["cash", "card", "bank"].includes(req.body.method) ? req.body.method : "cash";
  if (!(amount > 0)) return res.status(400).json({ message: "Enter an amount greater than 0." });

  const { balance } = summarize(booking);
  if (amount > balance)
    return res.status(400).json({ message: `The amount is more than the balance of $${balance.toFixed(2)}.` });

  booking.payments.push({ amount, method, recordedBy: req.user._id });
  await booking.save();
  res.json(summarize(booking));
};