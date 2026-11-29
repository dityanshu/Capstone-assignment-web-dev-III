const Request = require("../models/Request");
const Response = require("../models/Response");
const Donor = require("../models/Donor");
const { findMatchingDonors, groupsDonorCanServe } = require("../utils/matching");

async function createRequest(req, res, next) {
  try {
    const { bloodGroup, units, city, urgency, notes, patientReference } = req.body;
    if (!bloodGroup || !units || !city) return res.status(400).json({ message: "Blood group, units and city are required" });
    const request = await Request.create({ hospital: req.user._id, bloodGroup, units, city, urgency, notes, patientReference });
    const donors = await findMatchingDonors(request);
    const io = req.app.get("io");
    donors.forEach(donor => {
      const socketId = req.app.get("onlineDonors").get(String(donor.user._id));
      if (socketId) io.to(socketId).emit("blood-request:new", {
        requestId: request._id, bloodGroup: request.bloodGroup, units: request.units,
        city: request.city, urgency: request.urgency, hospitalName: req.user.name
      });
    });
    res.status(201).json({ message: "Blood request created", request, matchingDonors: donors.length });
  } catch (err) { next(err); }
}
async function listRequests(req, res, next) {
  try {
    const filter = {};
    if (req.user.role === "hospital") filter.hospital = req.user._id;
    if (req.user.role === "donor") {
      const donor = await Donor.findOne({ user: req.user._id });
      if (!donor) return res.json({ count: 0, requests: [] });
      filter.city = new RegExp(`^${donor.city.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i");
      filter.bloodGroup = { $in: groupsDonorCanServe(donor.bloodGroup) };
    }
    const requests = await Request.find(filter).populate("hospital", "name").sort({ createdAt: -1 }).limit(100);
    res.json({ count: requests.length, requests });
  } catch (err) { next(err); }
}
async function getRequest(req, res, next) {
  try {
    const request = await Request.findById(req.params.id).populate("hospital", "name email");
    if (!request) return res.status(404).json({ message: "Request not found" });
    if (req.user.role === "hospital" && String(request.hospital._id) !== String(req.user._id)) return res.status(403).json({ message: "Not your request" });
    res.json({ request });
  } catch (err) { next(err); }
}
async function respondToRequest(req, res, next) {
  try {
    const { status } = req.body;
    if (!["accepted", "declined"].includes(status)) return res.status(400).json({ message: "Status must be accepted or declined" });
    const request = await Request.findById(req.params.id);
    if (!request || request.status !== "open") return res.status(404).json({ message: "Open request not found" });
    const donor = await Donor.findOne({ user: req.user._id });
    if (!donor) return res.status(403).json({ message: "Donor profile required" });
    const existing = await Response.findOneAndUpdate(
      { request: request._id, donor: req.user._id },
      { status }, { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    req.app.get("io").to(String(request.hospital)).emit("blood-request:response", {
      requestId: request._id, donorName: req.user.name, status
    });
    res.json({ message: "Response recorded", response: existing });
  } catch (err) { next(err); }
}
async function updateRequestStatus(req, res, next) {
  try {
    const { status } = req.body;
    if (!["open", "fulfilled", "cancelled"].includes(status)) return res.status(400).json({ message: "Invalid request status" });
    const request = await Request.findById(req.params.id);
    if (!request) return res.status(404).json({ message: "Request not found" });
    if (req.user.role === "hospital" && String(request.hospital) !== String(req.user._id)) return res.status(403).json({ message: "Not your request" });
    request.status = status;
    await request.save();
    res.json({ message: "Request status updated", request });
  } catch (err) { next(err); }
}
async function listResponses(req, res, next) {
  try {
    const request = await Request.findById(req.params.id);
    if (!request) return res.status(404).json({ message: "Request not found" });
    if (req.user.role === "hospital" && String(request.hospital) !== String(req.user._id)) return res.status(403).json({ message: "Not your request" });
    const responses = await Response.find({ request: request._id }).populate("donor", "name email phone");
    res.json({ count: responses.length, responses });
  } catch (err) { next(err); }
}
module.exports = { createRequest, listRequests, getRequest, respondToRequest, updateRequestStatus, listResponses };