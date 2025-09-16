// models/Event.js
const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: String,
    category: String,
    location: String,
    start_time: { type: Date, required: true },
    end_time: { type: Date, required: true },
    banner_image: String,
    price: { type: Number, required: true },
    total_tickets: { type: Number, required: true, min: 0 }, // total tickets available
    tickets_sold: { type: Number, default: 0, min: 0 },      // tickets sold so far
    organizer_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
  },
  { timestamps: true }
);

// Virtual field for remaining tickets
eventSchema.virtual('tickets_remaining').get(function () {
  return this.total_tickets - this.tickets_sold;
});

// Pre-save validation to prevent overselling
eventSchema.pre('save', function (next) {
  if (this.tickets_sold > this.total_tickets) {
    return next(new Error('Tickets sold cannot exceed total tickets available.'));
  }
  next();
});

module.exports = mongoose.model('Event', eventSchema);