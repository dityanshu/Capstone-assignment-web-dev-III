const router = require("express").Router();
const { getMyProfile, updateMyProfile, listDonors } = require("../controllers/donorController");
const { protect, allowRoles } = require("../middleware/auth");
router.get("/", protect, allowRoles("hospital", "admin"), listDonors);
router.get("/me", protect, allowRoles("donor"), getMyProfile);
router.put("/me", protect, allowRoles("donor"), updateMyProfile);
module.exports = router;
