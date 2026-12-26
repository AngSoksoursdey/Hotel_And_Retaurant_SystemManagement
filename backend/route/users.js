const router = require("express").Router();
const ctrl = require("../controller/userController");
const { protect, allowRoles } = require("../middleware/auth");

router.get("/", protect, allowRoles("manager"), ctrl.list);
router.post("/", protect, allowRoles("manager"), ctrl.create);

module.exports = router;