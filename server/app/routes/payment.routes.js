const express = require("express");
const router = express.Router();
const Razorpay = require("razorpay");
const { confirmRegistration } = require("../controllers/registration.controller"); // <-- controller we built

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// ✅ Create Razorpay order
router.post("/razorpay", async (req, res) => {
  const { amount, eventId } = req.body;

  if (!amount || !eventId) {
    return res.status(400).json({ error: "Amount and eventId are required" });
  }

  try {
    const order = await razorpay.orders.create({
      amount: amount, // in paise
      currency: "INR",
      receipt: `receipt_${eventId}`.slice(0, 40), // max 40 chars
    });

    res.json({ order });
  } catch (err) {
    console.error("Razorpay order creation failed:", err);
    res.status(500).json({ error: "Order creation failed" });
  }
});

// ✅ Confirm payment & issue ticket
router.post("/confirm", confirmRegistration);

module.exports = router;
