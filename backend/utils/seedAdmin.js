require("dotenv").config();
const bcrypt = require("bcrypt");
const connectDB = require("../config/db");
const User = require("../models/User");

(async () => {
  await connectDB();
  const email = "admin@lifelink.com";
  if (!(await User.findOne({ email }))) {
    await User.create({ name: "Admin", email, role: "admin", password: await bcrypt.hash("Admin@12345", 12) });
    console.log("Admin created");
  } else console.log("Admin already exists");
  process.exit(0);
})();