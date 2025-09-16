const transporter = require("../config/EmailConfig");
const PDFDocument = require("pdfkit");
const QRCode = require("qrcode");
const streamBuffers = require("stream-buffers");
const fs = require("fs");
const path = require("path");
const axios = require("axios");

const sendBookingConfirmation = async (user, booking) => {
  try {
    console.log("📩 Preparing tickets for:", user.email, "Event:", booking.eventName);

    // Create PDF
    const doc = new PDFDocument({ size: "A4", margin: 50 });
    const bufferStream = new streamBuffers.WritableStreamBuffer();
    doc.pipe(bufferStream);

    // Banner Image
    if (booking.bannerImage) {
      try {
        let imageBuffer;
        if (fs.existsSync(path.join(__dirname, "..", booking.bannerImage))) {
          imageBuffer = fs.readFileSync(path.join(__dirname, "..", booking.bannerImage));
        } else if (booking.bannerImage.startsWith("http")) {
          const response = await axios.get(booking.bannerImage, { responseType: "arraybuffer" });
          imageBuffer = Buffer.from(response.data);
        }
        if (imageBuffer) {
          doc.image(imageBuffer, 50, 50, { width: 500, height: 150 });
          doc.moveDown(2);
        }
      } catch (err) {
        console.warn("⚠ Banner image not loaded:", err.message);
      }
    }

    // PDF Header
    doc.font("Helvetica-Bold")
      .fontSize(26)
      .fillColor("#1B4F72")
      .text("🎫 Event Tickets", { align: "center" })
      .moveDown(1.5);

    // Event Info
    doc.font("Helvetica-Bold").fontSize(18).fillColor("#000")
      .text(`Event: ${booking.eventName}`, { underline: true });
    doc.font("Helvetica").fontSize(14)
      .text(`Date: ${new Date(booking.eventDate).toLocaleString()}`)
      .text(`Venue: ${booking.eventVenue}`)
      .moveDown(1.5);

    // 🔹 Multiple Tickets Loop
    for (let i = 0; i < booking.tickets.length; i++) {
      const t = booking.tickets[i];

      doc.addPage(); // each ticket on a new page
      doc.font("Helvetica-Bold").fontSize(18).fillColor("#333")
        .text(`Ticket ${i + 1}`, { underline: true });

      doc.font("Helvetica").fontSize(14).fillColor("#444")
        .text(`Ticket Number: ${t.ticket_number}`)
        .text(`Ticket Type: ${t.ticket_type || "General"}`)
        .text(`Price: ${t.price != null ? `₹${t.price}` : "Free"}`)
        .text(`Issued At: ${new Date(t.issued_at).toLocaleString()}`)
        .moveDown(1.5);

      // QR Code
      const qrData = JSON.stringify({
        ticketNumber: t.ticket_number,
        eventId: booking.eventId,
        userId: user._id || user.id,
      });
      const qrDataUrl = await QRCode.toDataURL(qrData);
      const qrImage = Buffer.from(qrDataUrl.split(",")[1], "base64");

      doc.image(qrImage, (doc.page.width - 150) / 2, doc.y, { width: 150, height: 150 });
    }

    doc.end();

    // Wait for PDF generation
    await new Promise((resolve) => bufferStream.on("finish", resolve));
    const pdfBuffer = bufferStream.getContents();
    if (!pdfBuffer) throw new Error("❌ PDF buffer is empty");

    console.log("✅ PDF with multiple tickets generated");

    // Email body: show all ticket numbers
    const ticketList = booking.tickets.map(
      (t) => `<li><strong>${t.ticket_number}</strong> - ${t.price != null ? `₹${t.price}` : "Free"}</li>`
    ).join("");

    // Send Email
    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: user.email,
      subject: `🎉 Your Tickets for ${booking.eventName} are Confirmed!`,
      html: `
        <div style="font-family: Arial, sans-serif; color: #333; line-height: 1.5;">
          <h2 style="color: #2E86C1;">Hi ${user.name},</h2>
          <p>Your tickets for <strong>${booking.eventName}</strong> are confirmed!</p>
          <p><strong>Date:</strong> ${new Date(booking.eventDate).toLocaleString()}<br>
          <strong>Venue:</strong> ${booking.eventVenue}</p>
          <p><strong>Tickets:</strong></p>
          <ul>${ticketList}</ul>
          <p>Please find all your tickets attached as a PDF with QR codes for entry.</p>
          <p style="color:#555;">We look forward to seeing you at the event!</p>
          <p>Cheers,<br>Your Event Team</p>
        </div>
      `,
      attachments: [
        {
          filename: "tickets.pdf",
          content: pdfBuffer,
        },
      ],
    });

    console.log("✅ Booking confirmation email sent to:", user.email);
  } catch (err) {
    console.error("❌ Error sending booking confirmation:", err);
  }
};

module.exports = sendBookingConfirmation;