const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true},
    password_hash: { type: String, required: true },
    role: { type: String, default: 'participant' },
    isVerify:{type: Boolean,default: false}
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
