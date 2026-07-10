const mongoose = require('mongoose');

const ProfileSchema = new mongoose.Schema({
  userName: { 
    type: String, 
    required: true, 
    unique: true 
  },
  fullName: { 
    type: String, 
    required: true 
  },
  bio: { 
    type: String, 
    default: '' 
  },
  website: { 
    type: String, 
    default: '' 
  },
  profilePic: { 
    type: String, 
    default: '' 
  },
  /**
   * New Fields for Admin & Management
   */
  status: { 
    type: String, 
    enum: ['Pending', 'Active', 'Rejected'], 
    default: 'Pending' 
  },
  city: { 
    type: String, 
    default: 'Belfast' // Default city or empty string
  },
  category: {
    type: String,
    default: 'General'
  }
}, { timestamps: true }); // Added timestamps to track when venues are created/updated

module.exports = mongoose.model('Profile', ProfileSchema);