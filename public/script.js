console.log("script.js loaded");

// 🔥 CHANGE THIS TO YOUR RENDER BACKEND URL
const API_BASE = "https://your-backend.onrender.com";
// example: https://otp-backend.onrender.com

/* ================= SEND OTP ================= */

const sendBtn = document.getElementById("sendBtn");
console.log("sendBtn:", sendBtn);

if (sendBtn) {
  sendBtn.addEventListener("click", sendOTP);
}

function sendOTP() {
  console.log("Send OTP clicked");

  const emailInput = document.getElementById("email");
  if (!emailInput) return;

  const email = emailInput.value.trim();

  if (!email) {
    alert("Enter email");
    return;
  }

  fetch(`${API_BASE}/send-otp`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ email })
  })
    .then(res => res.json())
    .then(data => {
      console.log("Server response:", data);
      if (data.success) {
        localStorage.setItem("email", email);
        window.location.href = "verify.html";
      } else {
        alert("Failed to send OTP");
      }
    })
    .catch(err => {
      console.error("FETCH ERROR:", err);
      alert("Backend not reachable");
    });
}

/* ================= VERIFY OTP ================= */

const verifyBtn = document.getElementById("verifyBtn");

if (verifyBtn) {
  verifyBtn.addEventListener("click", verifyOTP);
}

function verifyOTP() {
  const otpInput = document.getElementById("otp");
  if (!otpInput) return;

  const otp = otpInput.value.trim();
  const email = localStorage.getItem("email");

  if (!otp) {
    alert("Enter OTP");
    return;
  }

  fetch(`${API_BASE}/verify-otp`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ email, otp })
  })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        alert("OTP VERIFIED 🎉");
        // redirect to dashboard if needed
        // window.location.href = "dashboard.html";
      } else {
        alert("Invalid OTP ❌");
      }
    })
    .catch(err => {
      console.error(err);
      alert("Backend not reachable");
    });
}
