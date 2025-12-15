require("dotenv").config();
const express = require("express");
const nodemailer = require("nodemailer");
const cors = require("cors");

const app = express();

/* ================= MIDDLEWARE ================= */

// 🔓 Allow requests from Netlify (change URL later)
app.use(cors({
  origin: "https://warm-nasturtium-82e326.netlify.app/", // for testing; restrict later
}));

app.use(express.json());

/* ================= OTP STORE ================= */

let otpStore = {}; // { email: otp }

/* ================= MAIL CONFIG ================= */

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL,
    pass: process.env.EMAIL_PASS,
  },
});

/* ================= ROUTES ================= */

// Health check (IMPORTANT for Render)
app.get("/", (req, res) => {
  res.send("OTP Server is running 🚀");
});

// Send OTP
app.post("/send-otp", async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ success: false, message: "Email required" });
  }

  const otp = Math.floor(100000 + Math.random() * 900000);
  otpStore[email] = otp;

  try {
    await transporter.sendMail({
      from: process.env.EMAIL,
      to: email,
      subject: "Your OTP Code",
      text: `Your OTP is ${otp}. It is valid for 5 minutes.`,
    });

    // Expire OTP after 5 minutes
    setTimeout(() => delete otpStore[email], 5 * 60 * 1000);

    res.json({ success: true });
  } catch (error) {
    console.error("Email error:", error);
    res.status(500).json({ success: false });
  }
});

// Verify OTP
app.post("/verify-otp", (req, res) => {
  const { email, otp } = req.body;

  if (otpStore[email] == otp) {
    delete otpStore[email];
    res.json({ success: true });
  } else {
    res.json({ success: false });
  }
});

/* ================= SERVER ================= */

// 🔥 REQUIRED FOR RENDER / CLOUD
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
