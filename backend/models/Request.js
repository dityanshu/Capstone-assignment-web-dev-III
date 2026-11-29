const mongoose = require("mongoose");
const requestSchema = new mongoose.Schema({
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  bloodGroup: { type: String, enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"], required: true },
  units: { type: Number, min: 1, max: 50, required: true },
  city: { type: String, required: true, trim: true },
  urgency: { type: String, enum: ["normal", "urgent", "critical"], default: "normal" },
  patientReference: { type: String, trim: true, maxlength: 100 },
  notes: { type: String, trim: true, maxlength: 500 },
  status: { type: String, enum: ["open", "fulfilled", "cancelled"], default: "open" }
}, { timestamps: true });
module.exports = mongoose.model("Request", requestSchema);
