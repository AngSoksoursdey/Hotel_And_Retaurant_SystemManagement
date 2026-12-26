// Run once from the backend folder:  node script/seedRooms.js
const path = require("path");
try { process.loadEnvFile(path.join(__dirname, "../.env")); } catch { /* .env already loaded */ }

const connectDB = require("../config/db");
const Room = require("../model/room");
const Booking = require("../model/booking");

const day = n => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + n);
  return d;
};

(async () => {
  await connectDB();

  if (await Room.countDocuments()) {
    console.log("Rooms already exist, nothing to seed.");
    process.exit(0);
  }

  const rooms = await Room.insertMany([
    { number: "101", name: "Deluxe King", floor: 1, rate: 95, capacity: 2 },
    { number: "108", name: "Deluxe Twin", floor: 1, rate: 105, capacity: 2 },
    { number: "112", name: "Deluxe King", floor: 1, rate: 95, capacity: 2 },
    { number: "204", name: "Garden Suite", floor: 2, rate: 145, capacity: 3 },
    { number: "207", name: "Courtyard Suite", floor: 2, rate: 165, capacity: 3, maintenance: true },
    { number: "301", name: "Luma Signature", floor: 3, rate: 220, capacity: 4 }
  ]);
  const byNumber = Object.fromEntries(rooms.map(r => [r.number, r._id]));

  await Booking.insertMany([
    { guestName: "Jamie Miller", email: "jamie@example.com", room: byNumber["204"], checkIn: day(0), checkOut: day(2), guests: 2, status: "confirmed", checkInTime: "14:00", checkOutTime: "12:00" },
    { guestName: "Sokha Lim", email: "sokha@example.com", room: byNumber["108"], checkIn: day(1), checkOut: day(4), guests: 2 },
    { guestName: "Mia Chen", email: "mia@example.com", room: byNumber["112"], checkIn: day(2), checkOut: day(5), guests: 1 },
    { guestName: "Daniel Park", email: "daniel@example.com", room: byNumber["301"], checkIn: day(3), checkOut: day(4), guests: 3, status: "rejected" }
  ]);

  console.log("Seeded 6 rooms and 4 bookings.");
  process.exit(0);
})().catch(err => {
  console.error(err.message);
  process.exit(1);
});