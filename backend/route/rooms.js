const router = require("express").Router();
const ctrl = require("../controller/roomController");
const { protect, allowRoles } = require("../middleware/auth");

// Passes errors from async handlers to Express
const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

router.get("/rooms", protect, wrap(ctrl.listRooms));
router.post("/rooms", protect, allowRoles("manager"), wrap(ctrl.createRoom));

router.get("/bookings", protect, wrap(ctrl.listBookings));
router.post("/bookings", protect, wrap(ctrl.createBooking));
router.patch("/bookings/:id/confirm", protect, wrap(ctrl.confirmBooking));
router.patch("/bookings/:id/reject", protect, wrap(ctrl.rejectBooking));

router.get("/public/rooms", wrap(ctrl.listAvailableRooms));
router.post("/public/bookings", wrap(ctrl.createBooking));

module.exports = router;
