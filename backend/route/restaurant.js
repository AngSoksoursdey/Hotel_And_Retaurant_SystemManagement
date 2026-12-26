const router = require("express").Router();
const { protect, allowRoles } = require("../middleware/auth");
const c = require("../controller/restaurantController");

router.get("/foods", protect, c.listFoods);
router.get("/orders", protect, c.listOrders);
router.post("/orders", protect, c.createOrder);
router.post("/orders/:id/payments", protect, c.payOrder);
router.get("/report", protect, c.listOrders);

module.exports = router;