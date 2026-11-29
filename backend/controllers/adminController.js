const User = require("../models/User");
const Donor = require("../models/Donor");
const Request = require("../models/Request");
const Response = require("../models/Response");

async function stats(req, res, next) {
  try {
    const [usersByRole, donorsByGroup, requestsByGroup, totals] = await Promise.all([
      User.aggregate([{ $group: { _id: "$role", count: { $sum: 1 } } }]),
      Donor.aggregate([{ $group: { _id: "$bloodGroup", count: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
      Request.aggregate([{ $group: { _id: "$bloodGroup", count: { $sum: 1 }, units: { $sum: "$units" } } }, { $sort: { _id: 1 } }]),
      Promise.all([User.countDocuments(), Donor.countDocuments(), Request.countDocuments(), Response.countDocuments()])
    ]);
    res.json({
      usersByRole, donorsByGroup, requestsByGroup,
      totals: { users: totals[0], donors: totals[1], requests: totals[2], responses: totals[3] }
    });
  } catch (err) { next(err); }
}
async function users(req, res, next) {
  try {
    const records = await User.find().select("-password").sort({ createdAt: -1 }).limit(200);
    res.json({ count: records.length, users: records });
  } catch (err) { next(err); }
}
async function updateUser(req, res, next) {
  try {
    const { isActive } = req.body;
    if (typeof isActive !== "boolean") return res.status(400).json({ message: "isActive boolean is required" });
    const user = await User.findByIdAndUpdate(req.params.id, { isActive }, { new: true }).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ message: "User updated", user });
  } catch (err) { next(err); }
}
module.exports = { stats, users, updateUser };
