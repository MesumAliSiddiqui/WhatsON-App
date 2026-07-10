const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({

  fullName: { type: String, required: true },
  userName: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  resetOtp: { type: String },
  resetOtpExpires: { type: Date },
  notificationSettings: {
  push: { type: Boolean, default: true },
  email: { type: Boolean, default: false },
  sms: { type: Boolean, default: true },
  updates: { type: Boolean, default: true }
},
  location: { type: String, default: 'Unknown' },
  savedEvents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Event' }]
});

module.exports = mongoose.model('User', UserSchema);