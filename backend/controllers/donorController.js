const Donor = require("../models/Donor");
const Response = require("../models/Response");

async function getMyProfile(req, res, next) {
  try {
    const donor = await Donor.findOne({ user: req.user._id }).populate("user", "name email phone");
    if (!donor) return res.status(404).json({ message: "Donor profile not found" });
    res.json({ donor });
  } catch (err) { next(err); }
}
async function updateMyProfile(req, res, next) {
  try {
    const allowed = ["bloodGroup", "city", "lastDonationDate", "available"];
    const update = {};
    allowed.forEach(key => { if (req.body[key] !== undefined) update[key] = req.body[key]; });
    const donor = await Donor.findOneAndUpdate({ user: req.user._id }, update, { new: true, runValidators: true }).populate("user", "name email phone");
    if (!donor) return res.status(404).json({ message: "Donor profile not found" });
    res.json({ message: "Profile updated", donor });
  } catch (err) { next(err); }
}
async function listDonors(req, res, next) {
  try {
    const filter = {};
    if (req.query.city) filter.city = new RegExp(`^${req.query.city.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i");
    if (req.query.bloodGroup) filter.bloodGroup = req.query.bloodGroup;
    if (req.query.available === "true") filter.available = true;
    const donors = await Donor.find(filter).populate("user", "name phone").select("-__v");
    res.json({ count: donors.length, donors });
  } catch (err) { next(err); }
}
module.exports = { getMyProfile, updateMyProfile, listDonors };
