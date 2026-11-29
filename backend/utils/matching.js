const Donor = require("../models/Donor");
const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

// Simplified red-cell donor compatibility for an academic matching demo.
// Clinical compatibility must always be confirmed by a qualified blood bank.
const COMPATIBLE_DONORS = {
  "A+": ["A+", "A-", "O+", "O-"], "A-": ["A-", "O-"],
  "B+": ["B+", "B-", "O+", "O-"], "B-": ["B-", "O-"],
  "AB+": BLOOD_GROUPS, "AB-": ["AB-", "A-", "B-", "O-"],
  "O+": ["O+", "O-"], "O-": ["O-"]
};

async function findMatchingDonors(request) {
  const days = Number(process.env.DONATION_INTERVAL_DAYS || 90);
  const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  const groups = COMPATIBLE_DONORS[request.bloodGroup] || [request.bloodGroup];
  return Donor.find({
    bloodGroup: { $in: groups },
    city: { $regex: `^${escapeRegex(request.city)}$`, $options: "i" },
    available: true,
    $or: [{ lastDonationDate: null }, { lastDonationDate: { $lte: cutoff } }]
  }).populate("user", "name email phone");
}
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function groupsDonorCanServe(donorGroup) {
  return Object.keys(COMPATIBLE_DONORS).filter(g => COMPATIBLE_DONORS[g].includes(donorGroup));
}
module.exports = { findMatchingDonors, groupsDonorCanServe };
