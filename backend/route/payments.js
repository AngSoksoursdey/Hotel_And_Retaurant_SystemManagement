const router = require("express").Router();
const ctrl = require("../controller/paymentController");
const { protect } = require("../middleware/auth");

// Passes errors from async handlers to Express
const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

router.get("/", protect, wrap(ctrl.list));
router.post("/:id", protect, wrap(ctrl.pay));

module.exports = router;