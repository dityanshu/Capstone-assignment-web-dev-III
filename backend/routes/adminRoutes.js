const router = require("express").Router();
const { stats, users, updateUser } = require("../controllers/adminController");
const { protect, allowRoles } = require("../middleware/auth");
router.use(protect, allowRoles("admin"));
router.get("/stats", stats);
router.get("/users", users);
router.patch("/users/:id", updateUser);
module.exports = router;
