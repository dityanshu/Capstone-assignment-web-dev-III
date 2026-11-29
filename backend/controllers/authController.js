const bcrypt = require("bcrypt");
const User = require("../models/User");
const Donor = require("../models/Donor");
const signToken = require("../utils/token");

async function register(req, res, next) {
  try {
    const { name, email, password, role = "donor", phone, bloodGroup, city, lastDonationDate } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: "Name, email and password are required" });
    if (password.length < 8) return res.status(400).json({ message: "Password must be at least 8 characters" });
    if (!["donor", "hospital"].includes(role)) return res.status(400).json({ message: "Public registration is limited to donor and hospital roles" });
    if (role === "donor" && (!bloodGroup || !city)) return res.status(400).json({ message: "Donor blood group and city are required" });
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) return res.status(409).json({ message: "Email is already registered" });
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, password: passwordHash, role, phone });
    if (role === "donor") {
      await Donor.create({ user: user._id, bloodGroup, city, lastDonationDate: lastDonationDate || null });
    }
    res.status(201).json({ message: "Registration successful", token: signToken(user), user: publicUser(user) });
  } catch (err) { next(err); }
}
async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: (email || "").toLowerCase() }).select("+password");
    if (!user || !(await bcrypt.compare(password || "", user.password))) return res.status(401).json({ message: "Invalid email or password" });
    if (!user.isActive) return res.status(403).json({ message: "Account is disabled" });
    res.json({ message: "Login successful", token: signToken(user), user: publicUser(user) });
  } catch (err) { next(err); }
}
function publicUser(user) {
  return { id: user._id, name: user.name, email: user.email, role: user.role, phone: user.phone };
}
async function me(req, res) {
  res.json({ user: publicUser(req.user) });
}
module.exports = { register, login, me };
