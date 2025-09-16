const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema(
  {
    ticket_number: String,
    issued_at: Date,
    ticket_type: String,
    price: Number,
    is_valid: { type: Boolean, default: true }
  },
  { _id: false }
);

const registrationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
    registration_date: { type: Date, default: Date.now },
    payment_status: { type: String, enum: ['pending', 'paid', 'failed'], default: 'paid' },
    tickets: [ticketSchema]   // ✅ array of tickets
  },
  { timestamps: true }
);




module.exports = mongoose.model('Registration', registrationSchema);
