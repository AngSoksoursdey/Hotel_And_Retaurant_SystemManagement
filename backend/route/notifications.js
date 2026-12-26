const router = require("express").Router();
const { protect } = require("../middleware/auth");
const Booking = require("../model/booking");
const RestaurantOrder = require("../model/restaurantOrder");

const money = (n) => "$" + Number(n || 0).toFixed(2);
const roomName = (b) => (b.room && (b.room.name || b.room.number)) || "a room";

// Builds the list of recent activity from data that already exists.
// Nothing new is stored in the database.
async function buildNotifications() {
  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [pending, orders, paidBookings] = await Promise.all([
    Booking.find({ status: "pending" }).populate("room", "name number").sort({ _id: -1 }).limit(20),
    RestaurantOrder.find({ $or: [{ docDate: { $gte: since } }, { "payments.paidAt": { $gte: since } }] })
      .sort({ docDate: -1 })
      .limit(30),
    Booking.find({ "payments.paidAt": { $gte: since } }).populate("room", "name number").limit(30),
  ]);

  const items = [];

  for (const b of pending) {
    items.push({
      id: `booking-${b._id}`,
      type: "booking",
      title: "New booking request",
      detail: `${b.guestName} asked for ${roomName(b)}`,
      at: b._id.getTimestamp(),
    });
  }

  for (const o of orders) {
    if (o.docDate >= since) {
      items.push({
        id: `order-${o._id}`,
        type: "food",
        title: `New food card ${o.cardId}`,
        detail: `${o.customerName} - ${money(o.total)}`,
        at: o.docDate,
      });
    }
    for (const p of o.payments || []) {
      if (p.paidAt >= since) {
        items.push({
          id: `foodpay-${o._id}-${new Date(p.paidAt).getTime()}`,
          type: "food-payment",
          title: `Food payment ${money(p.amount)}`,
          detail: `${o.cardId} - ${o.customerName} (${p.method})`,
          at: p.paidAt,
        });
      }
    }
  }

  for (const b of paidBookings) {
    for (const p of b.payments || []) {
      if (p.paidAt >= since) {
        items.push({
          id: `roompay-${b._id}-${new Date(p.paidAt).getTime()}`,
          type: "room-payment",
          title: `Room payment ${money(p.amount)}`,
          detail: `${b.guestName} - ${roomName(b)} (${p.method})`,
          at: p.paidAt,
        });
      }
    }
  }

  items.sort((a, b) => new Date(b.at) - new Date(a.at));
  return items.slice(0, 20);
}

router.get("/", protect, async (req, res, next) => {
  try {
    res.json(await buildNotifications());
  } catch (e) {
    next(e);
  }
});

module.exports = router;
module.exports.buildNotifications = buildNotifications;