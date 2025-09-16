const express = require("express");
const router = express.Router();
const sendBookingConfirmation = require("../helper/sendBookingConfirmation");

router.get("/test-ticket", async (req, res) => {
  try {
    console.log("🎯 /api/test-ticket called");

    const dummyUser = {
      _id: "123456",
      name: "Test User",
      email: "your_email@example.com", // put your email here
    };

    const dummyBooking = {
      eventId: "evt_001",
      eventName: "Test Event",
      eventDate: new Date(),
      eventVenue: "Kolkata Convention Center",
      bannerImage: "https://picsum.photos/600/200", // random banner image
      ticketNumber: "TICKET-123456",
      ticketType: "General",
      price: 500,
    };

    await sendBookingConfirmation(dummyUser, dummyBooking);

    res.json({ success: true, message: "✅ Test ticket sent to your email" });
  } catch (err) {
    console.error("❌ Test ticket error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
