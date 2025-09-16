const crypto = require('crypto');
const Registration = require('../models/Registration');
const Event = require('../models/Event');
const User = require('../models/User');
const sendBookingConfirmation = require('../helper/sendBookingConfirmation');

function genTicketNumber() {
  return "TICKET-" + Math.random().toString(36).substr(2, 9).toUpperCase();
}

// POST /api/registrations/confirm
exports.confirmRegistration = async (req, res) => {
  try {
    const { eventId, paymentId, orderId, signature, numTickets } = req.body;
    const userId = req.user?.id;

    if (!userId) return res.status(401).json({ message: "User not authenticated" });

    // Validate numTickets
    const ticketsRequested = parseInt(numTickets, 10);
    if (!ticketsRequested || ticketsRequested < 1 || ticketsRequested > 5) {
      return res.status(400).json({ message: "You can book between 1 and 5 tickets." });
    }

    // Verify Razorpay signature
    const generatedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(orderId + "|" + paymentId)
      .digest("hex");

    if (generatedSignature !== signature) {
      return res.status(400).json({ message: "Invalid payment signature" });
    }

    // Fetch event
    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ message: "Event not found" });

    // Check tickets availability
    if (event.tickets_remaining < ticketsRequested) {
      return res.status(400).json({ message: `Only ${event.tickets_remaining} tickets remaining.` });
    }

    // Fetch user
    const user = await User.findById(userId);
    if (!user?.email) return res.status(400).json({ message: "User email missing" });

    // Generate multiple tickets
    const tickets = Array.from({ length: ticketsRequested }).map(() => ({
      ticket_number: "TICKET-" + Math.random().toString(36).substr(2, 9).toUpperCase(),
      issued_at: new Date(),
      price: event.price,
      is_valid: true,
    }));

    // Save registration
    const registration = await Registration.create({
      user: userId,
      event: eventId,
      payment_status: "paid",
      tickets
    });

    // Update event tickets sold atomically
    event.tickets_sold += ticketsRequested;
    await event.save();

    // Send confirmation email (with multiple tickets)
    await sendBookingConfirmation(user, {
      eventId: event._id,
      eventName: event.title,
      eventDate: event.start_time,
      eventVenue: event.location,
      tickets, // pass array
      bannerImage: event.banner_image || null,
    });

    res.status(201).json({
      message: "✅ Registration successful. Tickets sent to email.",
      registration,
    });
  } catch (err) {
    console.error("❌ Registration error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Get logged-in user's registrations
exports.myRegistrations = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "User not authenticated" });
    }

    const registrations = await Registration.find({ user: userId })
      .populate("event")
      .sort({ createdAt: -1 })
      .lean();

    const formatted = registrations.map((r) => ({
      registrationId: r._id,
      registrationDate: r.registration_date || r.createdAt, // ✅ include date
      paymentStatus: r.payment_status,
      event: {
        id: r.event?._id,
        title: r.event?.title,
        startTime: r.event?.start_time,
        endTime: r.event?.end_time,
        location: r.event?.location,
        bannerImage: r.event?.banner_image,
      },
      tickets: r.tickets.map((t) => ({
        ticketNumber: t.ticket_number,
        price: t.price,
        issuedAt: t.issued_at,
        isValid: t.is_valid,
      })),
    }));

    res.json(formatted);
  } catch (err) {
    console.error("Error fetching registrations:", err);
    res.status(500).json({ message: "Server error" });
  }
};

