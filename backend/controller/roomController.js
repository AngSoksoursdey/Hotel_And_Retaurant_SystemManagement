const mongoose = require("mongoose");
const Room = require("../model/room");
const Booking = require("../model/booking");

const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;

// True when another confirmed booking already uses this room on overlapping dates
const hasClash = (roomId, checkIn, checkOut, excludeId) =>
  Booking.exists({
    ...(excludeId ? { _id: { $ne: excludeId } } : {}),
    room: roomId,
    status: "confirmed",
    checkIn: { $lt: checkOut },
    checkOut: { $gt: checkIn }
  });

// All rooms, each with a status worked out from today's confirmed bookings
exports.listRooms = async (req, res) => {
  const now = new Date();
  const [rooms, busy] = await Promise.all([
    Room.find().sort({ number: 1 }).lean(),
    Booking.find({ status: "confirmed", checkIn: { $lte: now }, checkOut: { $gt: now } }).select("room").lean()
  ]);
  const busyIds = new Set(busy.map(b => String(b.room)));
  res.json(
    rooms.map(r => ({
      ...r,
      status: r.maintenance ? "maintenance" : busyIds.has(String(r._id)) ? "occupied" : "available"
    }))
  );
};

exports.createRoom = async (req, res) => {
  const number = String(req.body.number || "").trim();
  const name = String(req.body.name || "").trim();
  const rate = Number(req.body.rate);
  if (!number || !name || !(rate >= 0))
    return res.status(400).json({ message: "Room number, name and a valid rate are required." });
  if (await Room.exists({ number }))
    return res.status(409).json({ message: "This room number already exists." });

  const room = await Room.create({
    number,
    name,
    rate,
    floor: Number(req.body.floor) || 1,
    capacity: Number(req.body.capacity) || 2
  });
  res.status(201).json({ ...room.toObject(), status: "available" });
};

exports.listBookings = async (req, res) => {
  const bookings = await Booking.find().populate("room", "number name").sort({ createdAt: -1 });
  res.json(bookings);
};

// A booking request always starts as "pending"
exports.createBooking = async (req, res) => {
  const guestName = String(req.body.guestName || "").trim();
  const email = String(req.body.email || "").trim().toLowerCase();
  const checkIn = new Date(req.body.checkIn);
  const checkOut = new Date(req.body.checkOut);
  const guests = Number(req.body.guests) || 1;

  if (!guestName || !email || !mongoose.isValidObjectId(req.body.room))
    return res.status(400).json({ message: "Guest name, email and room are required." });
  if (isNaN(checkIn) || isNaN(checkOut) || checkOut <= checkIn)
    return res.status(400).json({ message: "Check-out must be after check-in." });

  const room = await Room.findById(req.body.room);
  if (!room || room.maintenance) return res.status(400).json({ message: "This room is not available." });
  if (guests > room.capacity) return res.status(400).json({ message: `This room fits up to ${room.capacity} guests.` });

  const data = { guestName, email, room: room._id, checkIn, checkOut, guests };

  // Only logged-in staff can create a booking that is already confirmed.
  // Public guest requests (no req.user) always start as "pending".
  if (req.user && req.body.status === "confirmed") {
    const checkInTime = String(req.body.checkInTime || "14:00");
    const checkOutTime = String(req.body.checkOutTime || "12:00");
    if (!HHMM.test(checkInTime) || !HHMM.test(checkOutTime))
      return res.status(400).json({ message: "Times must look like 14:00." });
    if (await hasClash(room._id, checkIn, checkOut))
      return res.status(409).json({ message: "This room is already booked for those dates." });
    Object.assign(data, { status: "confirmed", checkInTime, checkOutTime, decidedBy: req.user._id });
  }

  const booking = await Booking.create(data);
  res.status(201).json(await booking.populate("room", "number name"));
};

async function findPending(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(404).json({ message: "Booking not found." });
    return null;
  }
  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    res.status(404).json({ message: "Booking not found." });
    return null;
  }
  if (booking.status !== "pending") {
    res.status(409).json({ message: `This booking is already ${booking.status}.` });
    return null;
  }
  return booking;
}

exports.confirmBooking = async (req, res) => {
  const booking = await findPending(req, res);
  if (!booking) return;

  const checkInTime = String(req.body.checkInTime || "14:00");
  const checkOutTime = String(req.body.checkOutTime || "12:00");
  if (!HHMM.test(checkInTime) || !HHMM.test(checkOutTime))
    return res.status(400).json({ message: "Times must look like 14:00." });

  // Do not confirm two bookings for the same room on overlapping dates
  const clash = await hasClash(booking.room, booking.checkIn, booking.checkOut, booking._id);
  if (clash) return res.status(409).json({ message: "This room is already booked for those dates." });

  booking.status = "confirmed";
  booking.checkInTime = checkInTime;
  booking.checkOutTime = checkOutTime;
  booking.decidedBy = req.user._id;
  await booking.save();
  res.json(await booking.populate("room", "number name"));
};

exports.rejectBooking = async (req, res) => {
  const booking = await findPending(req, res);
  if (!booking) return;

  booking.status = "rejected";
  booking.decidedBy = req.user._id;
  await booking.save();
  res.json(await booking.populate("room", "number name"));
};

// Public: rooms a guest could book, optionally free for the given dates
exports.listAvailableRooms = async (req, res) => {
  const checkIn = new Date(req.query.checkIn);
  const checkOut = new Date(req.query.checkOut);
  const rooms = await Room.find({ maintenance: false })
    .sort({ number: 1 })
    .select("number name floor rate capacity")
    .lean();

  if (isNaN(checkIn) || isNaN(checkOut) || checkOut <= checkIn) return res.json(rooms);

  const taken = await Booking.find({
    status: "confirmed",
    checkIn: { $lt: checkOut },
    checkOut: { $gt: checkIn }
  }).select("room").lean();
  const takenIds = new Set(taken.map(b => String(b.room)));
  res.json(rooms.filter(r => !takenIds.has(String(r._id))));
};