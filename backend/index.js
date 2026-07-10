const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const dns = require('dns');
const nodemailer = require('nodemailer'); 
const validator = require('validator');   
require('dotenv').config();

// 1. Bypass ISP DNS issues for MongoDB Atlas
dns.setServers(['8.8.8.8', '8.8.4.4']); 

const app = express();

const User = require('./models/User');
const Profile = require('./models/Profile');

app.use(cors()); // Use the declared cors
app.use(express.json({ limit: '50mb' })); 
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// --- SCHEMAS FOR ADMIN MANAGEMENT ---
const CategorySchema = new mongoose.Schema({ name: { type: String, required: true, unique: true } });
const CitySchema = new mongoose.Schema({ name: { type: String, required: true, unique: true } });
const Category = mongoose.model('Category', CategorySchema);
const City = mongoose.model('City', CitySchema);

// --- DELETE EVENT ROUTE ---
app.delete('/api/events/delete/:id', async (req, res) => {
  try {
    const deletedEvent = await Event.findByIdAndDelete(req.params.id);
    
    if (!deletedEvent) {
      console.log(`❌ Delete failed: Event with ID ${req.params.id} not found.`);
      return res.status(404).json({ status: 'Error', message: 'Event not found' });
    }

    console.log(`✅ Success: Event ${req.params.id} deleted.`);
    res.status(200).json({ status: 'Success', message: 'Event Deleted' });
  } catch (error) {
    console.error("❌ Delete Error:", error.message);
    res.status(500).json({ status: 'Error', message: error.message });
  }
});

// --- NEW NOTIFICATION SCHEMA ---
const NotificationSchema = new mongoose.Schema({
  recipient: { type: String, default: 'all' }, // 'all' for public alerts, or specific userName
  title: { type: String, required: true },
  details: { type: String, required: true },
  type: { 
    type: String, 
    enum: ['event', 'suggestion', 'promo', 'update'], 
    default: 'event' 
  },
  isUnread: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});
const Notification = mongoose.model('Notification', NotificationSchema);

// --- UPDATED EVENT SCHEMA ---
const EventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  date: { type: String, required: true },
  time: String,
  category: String,
  location: String, // String address
  coordinates: {
    latitude: { type: Number },
    longitude: { type: Number }
  },
  price: String,
  description: String,
  image: String, 
  creator: String, 
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  createdAt: { type: Date, default: Date.now },
});
const Event = mongoose.model('Event', EventSchema);

// --- EMAIL CONFIGURATION ---
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'mesumalisiddiqui2002@gmail.com', 
    pass: 'tyfe rhzu wddt eimc' 
  }
});

// 2. MongoDB Connection Logic
const connectWithRetry = () => {
  console.log('🔄 Attempting to connect to MongoDB...');
  mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB Connected Successfully'))
  .catch((err) => {
    console.error('❌ Connection Error:', err.message);
    setTimeout(connectWithRetry, 5000);
  });
};
connectWithRetry();

// --- ADDED THIS SPECIFIC ROUTE FOR LOCATION UPDATES ---
app.put('/api/events/update-location', async (req, res) => {
  try {
    const { userName, location } = req.body;
    const cleanUserName = userName.trim();

    // 1. Update the 'city' field in the Profile collection
    const profileUpdate = await Profile.findOneAndUpdate(
      { userName: cleanUserName },
      { $set: { city: location } }, 
      { new: true }
    );

    // 2. Update the 'location' field in the User collection
    const userUpdate = await User.findOneAndUpdate(
      { userName: cleanUserName },
      { $set: { location: location } },
      { new: true }
    );

    if (!profileUpdate && !userUpdate) {
      console.log("❌ Sync failed: No user found with name:", cleanUserName);
      return res.status(404).json({ status: 'Error', message: 'User not found' });
    }

    console.log(`✅ Success: Location updated to ${location} for ${cleanUserName}`);
    res.json({ status: 'Success', message: 'Location updated in all records' });
  } catch (error) {
    console.error("❌ Database Error:", error.message);
    res.status(500).json({ status: 'Error', message: error.message });
  }
});

// --- NOTIFICATION SYSTEM ROUTES ---

// Fetch actual notification alerts for a specific user (List view)
app.get('/api/notifications/:userName', async (req, res) => {
  try {
    const userName = req.params.userName.trim();
    const notifications = await Notification.find({ 
      $or: [{ recipient: 'all' }, { recipient: userName }] 
    }).sort({ createdAt: -1 }).limit(20);

    res.json({ status: 'Success', data: notifications });
  } catch (error) {
    res.status(500).json({ status: 'Error', message: error.message });
  }
});

// Mark notification as read
app.put('/api/notifications/mark-read/:id', async (req, res) => {
  try {
    await Notification.findByIdAndUpdate(req.params.id, { isUnread: false });
    res.json({ status: 'Success' });
  } catch (error) {
    res.status(500).json({ status: 'Error', message: error.message });
  }
});

app.post('/api/notifications/delete', async (req, res) => {
    const { ids } = req.body; 
    
    // Safety check
    if (!ids || !Array.isArray(ids)) {
        return res.status(400).json({ status: 'Error', message: 'Invalid ID list' });
    }

    try {
        // FIX: Changed 'NotificationModel' to 'Notification'
        await Notification.deleteMany({ _id: { $in: ids } });
        
        res.status(200).json({ status: 'Success' });
    } catch (error) {
        console.error("Delete Error:", error);
        res.status(500).json({ status: 'Error', message: error.message });
    }
});

// Generate Personalized Suggestions
app.post('/api/notifications/generate-suggestions', async (req, res) => {
  try {
    const { userName, preferredCategory } = req.body;
    
    const suggestion = new Notification({
      recipient: userName,
      title: 'Suggested for you ✨',
      details: `Based on your interest in ${preferredCategory}, we found new events you might like!`,
      type: 'suggestion'
    });
    
    await suggestion.save();
    res.json({ status: 'Success', message: 'Suggestion generated' });
  } catch (error) {
    res.status(500).json({ status: 'Error', message: error.message });
  }
});

// --- NEW DYNAMIC CATEGORY COUNTS ROUTE ---
app.get('/api/categories/counts', async (req, res) => {
  try {
    const categories = await Category.find();
    const counts = await Event.aggregate([
      { $group: { _id: "$category", total: { $sum: 1 } } }
    ]);

    const data = categories.map(cat => {
      const match = counts.find(c => 
        c._id && c._id.trim().toLowerCase() === cat.name.trim().toLowerCase()
      );
      return {
        name: cat.name,
        count: match ? match.total : 0
      };
    });

    res.json({ status: 'Success', data });
  } catch (error) {
    res.status(500).json({ status: 'Error', message: error.message });
  }
});

// --- AUTHENTICATION ROUTES ---
app.post('/api/auth/register', async (req, res) => {
  try {
    const { fullName, userName, email, password } = req.body;
    if (!validator.isEmail(email) || !email.toLowerCase().endsWith('@gmail.com')) {
      return res.status(400).json({ status: 'Error', message: 'Only valid @gmail.com addresses allowed.' });
    }
    const existingUser = await User.findOne({ $or: [{ email }, { userName }] });
    if (existingUser) return res.status(400).json({ status: 'Error', message: 'User or Email already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ fullName, userName, email, password: hashedPassword });
    await newUser.save();

    await new Profile({ userName, fullName, bio: "New Member", website: "", status: 'Pending' }).save();

    const welcomeMail = {
      from: '"Venue App Support" <mesumalisiddiqui2002@gmail.com>',
      to: email,
      subject: "Welcome to What's On!",
      html: `<h2 style="color: #008E6D;">Welcome, ${fullName}!</h2><p>Thank you for joining What's On. Manage your venue and events easily.</p>`
    };
    transporter.sendMail(welcomeMail).catch(err => console.log("Email Error:", err));

    res.status(201).json({ status: 'Success', message: 'Created' });
  } catch (error) {
    res.status(500).json({ status: 'Error', message: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // ADD THIS BLOCK AT THE TOP:
    if (email === "ADMIN_WHATS_ON_2026" && password === "admin123") {
      return res.status(200).json({ 
        status: 'Success', 
        data: { userName: 'ADMIN', fullName: 'Super Admin' } 
      });
    }
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ status: 'Error', message: 'Invalid credentials' });
    }
    res.status(200).json({ status: 'Success', data: { userName: user.userName, fullName: user.fullName } });
  } catch (error) {
    res.status(500).json({ status: 'Error', message: error.message });
  }
});

// --- FORGOT PASSWORD / OTP ---
app.post('/api/auth/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ status: 'Error', message: 'Email not found' });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.resetOtp = otp;
    user.resetOtpExpires = Date.now() + 10 * 60 * 1000; 
    await user.save();

    await transporter.sendMail({
      from: '"Venue App Support" <mesumalisiddiqui2002@gmail.com>',
      to: email,
      subject: 'Password Reset OTP',
      html: `<h2 style="color:#008E6D;">OTP: ${otp}</h2><p>Expires in 10 minutes.</p>`
    });
    res.status(200).json({ status: 'Success', message: 'OTP Sent' });
  } catch (error) {
    res.status(500).json({ status: 'Error', message: error.message });
  }
});

app.post('/api/auth/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;
    const user = await User.findOne({ 
      email, 
      resetOtp: otp, 
      resetOtpExpires: { $gt: Date.now() } 
    });

    if (!user) {
      return res.status(400).json({ status: 'Error', message: 'Incorrect or expired code' });
    }

    user.resetOtp = undefined;
    user.resetOtpExpires = undefined;
    await user.save();

    res.status(200).json({ status: 'Success', message: 'Identity Verified' });
  } catch (error) {
    res.status(500).json({ status: 'Error', message: error.message });
  }
});

app.post('/api/auth/reset-password', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!password) return res.status(400).json({ status: 'Error', message: 'Password is required' });

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ status: 'User not found' });

    const hashedPassword = await bcrypt.hash(password, 10);
    user.password = hashedPassword;
    await user.save();

    res.status(200).json({ status: 'Success', message: 'Password Updated Successfully' });
  } catch (error) {
    res.status(500).json({ status: 'Error', message: error.message });
  }
});

// --- ADMIN PANEL MANAGEMENT ---
app.get('/api/admin/categories', async (req, res) => {
  const cats = await Category.find();
  res.json({ status: 'Success', data: cats.map(c => ({ id: c._id, name: c.name })) });
});

app.post('/api/admin/categories', async (req, res) => {
  try {
    const newCat = new Category({ name: req.body.name });
    await newCat.save();
    res.json({ status: 'Success' });
  } catch (e) { res.status(400).json({ status: 'Error', message: 'Category already exists' }); }
});

app.delete('/api/admin/categories/:id', async (req, res) => {
  await Category.findByIdAndDelete(req.params.id);
  res.json({ status: 'Success' });
});

app.get('/api/admin/cities', async (req, res) => {
  const cities = await City.find();
  res.json({ status: 'Success', data: cities.map(c => ({ id: c._id, name: c.name })) });
});

app.post('/api/admin/cities', async (req, res) => {
  try {
    const newCity = new City({ name: req.body.name });
    await newCity.save();
    res.json({ status: 'Success' });
  } catch (e) { res.status(400).json({ status: 'Error', message: 'City already exists' }); }
});

app.delete('/api/admin/cities/:id', async (req, res) => {
  await City.findByIdAndDelete(req.params.id);
  res.json({ status: 'Success' });
});

app.get('/api/admin/dashboard', async (req, res) => {
  try {
    const [totalUsers, totalVenues, recentProfiles] = await Promise.all([
      User.countDocuments(),
      Profile.countDocuments(),
      Profile.find().sort({ _id: -1 }).limit(4)
    ]);

    res.status(200).json({
      status: 'Success',
      data: {
        totalUsers,
        totalVenues,
        totalBookings: 45786, 
        totalViews: "20.5k",
        recentVenues: recentProfiles.map(p => ({
          id: p._id,
          name: p.fullName || 'Unnamed',
          details: `${p.bio.substring(0, 30)}...`,
          status: p.status || 'Pending',
          image: p.profilePic
        }))
      }
    });
  } catch (error) { res.status(500).json({ status: 'Error', message: error.message }); }
});

app.get('/api/admin/venues', async (req, res) => {
  try {
    const { city } = req.query;
    const filter = city ? { city: city } : {};
    const profiles = await Profile.find(filter).sort({ createdAt: -1 });
    
    const data = await Promise.all(profiles.map(async (p) => {
        const user = await User.findOne({ userName: p.userName });
        return {
            id: p._id,
            userName: p.userName,
            name: p.fullName,
            status: p.status || 'Pending',
            image: p.profilePic,
            ownerEmail: user ? user.email : null
        };
    }));

    res.status(200).json({ status: 'Success', data });
  } catch (error) { res.status(500).json({ status: 'Error', message: error.message }); }
});

app.put('/api/admin/venue-status', async (req, res) => {
  try {
    const { id, status } = req.body;
    await Profile.findByIdAndUpdate(id, { status });
    res.status(200).json({ status: 'Success' });
  } catch (error) { res.status(500).json({ status: 'Error', message: error.message }); }
});

app.get('/api/admin/users', async (req, res) => {
    try {
        const users = await User.find({}, '-password');
        
        const data = await Promise.all(users.map(async (u) => {
            const profile = await Profile.findOne({ userName: u.userName });
            return {
                id: u._id,
                fullName: u.fullName, 
                userName: u.userName, 
                email: u.email,
                status: u.status || 'active',
                profilePic: profile ? profile.profilePic : null,
                lastActive: 'Just now'
            };
        }));

        res.status(200).json({ 
            status: 'Success', 
            data: data
        });
    } catch (error) { 
        res.status(500).json({ status: 'Error', message: error.message }); 
    }
});

app.put('/api/admin/users/:id', async (req, res) => {
    try {
        const { status } = req.body;
        await User.findByIdAndUpdate(req.params.id, { status });
        res.status(200).json({ status: 'Success' });
    } catch (error) { res.status(500).json({ status: 'Error', message: error.message }); }
});

app.delete('/api/admin/users/:id', async (req, res) => {
    try {
        await User.findByIdAndDelete(req.params.id);
        res.status(200).json({ status: 'Success' });
    } catch (error) { res.status(500).json({ status: 'Error', message: error.message }); }
});

app.post('/api/admin/send-email', async (req, res) => {
    const { email, subject, message } = req.body;
    try {
        await transporter.sendMail({
            from: '"What\'s On Admin" <mesumalisiddiqui2002@gmail.com>',
            to: email,
            subject: subject,
            html: `<div style="font-family: sans-serif; padding: 20px; border: 1px solid #eee;">
                    <h2 style="color: #008E6D;">Notification Update</h2>
                    <p>${message}</p>
                    <br/>
                    <p style="font-size: 12px; color: #666;">This is an automated message from the What's On Admin Panel.</p>
                   </div>`
        });
        res.status(200).json({ status: 'Success', message: 'Email Sent' });
    } catch (error) {
        res.status(500).json({ status: 'Error', message: error.message });
    }
});

// --- ADMIN: UPDATE EVENT STATUS (Approve/Reject) ---
app.put('/api/admin/events/status', async (req, res) => {
  try {
    const { id, status } = req.body;

    const updatedEvent = await Event.findByIdAndUpdate(
      id, 
      { status: status }, 
      { new: true }
    );

    if (!updatedEvent) {
      console.log(`❌ Update failed: Event ${id} not found.`);
      return res.status(404).json({ status: 'Error', message: 'Event not found' });
    }

    console.log(`✅ Event ${id} status updated to: ${status}`);
    res.status(200).json({ status: 'Success', message: `Event ${status}` });
  } catch (error) {
    console.error("❌ Status Update Error:", error.message);
    res.status(500).json({ status: 'Error', message: error.message });
  }
});

// --- EVENT ROUTES ---
app.post('/api/events/create', async (req, res) => {
  try {
    const { title, date, time, category, location, coordinates, price, description, image, creator } = req.body;
    const newEvent = new Event({ title, date, time, category, location, coordinates, price, description, image, creator });
    await newEvent.save();

    const newNotif = new Notification({
      title: 'New Event Available 🎵',
      details: `${title} is happening in ${location}. Check it out!`,
      type: 'event'
    });
    await newNotif.save();

    res.status(201).json({ status: 'Success', message: 'Event Created' });
  } catch (error) {
    res.status(500).json({ status: 'Error', message: error.message });
  }
});

app.put('/api/events/update/:id', async (req, res) => {
  try {
    const updatedEvent = await Event.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true });
    if (!updatedEvent) return res.status(404).json({ status: 'Error', message: 'Event not found' });
    res.status(200).json({ status: 'Success', message: 'Event Updated', data: updatedEvent });
  } catch (error) {
    res.status(500).json({ status: 'Error', message: error.message });
  }
});

app.get('/api/events/creator/:userName', async (req, res) => {
    try {
      const events = await Event.find({ creator: req.params.userName }).sort({ createdAt: -1 });
      res.json({ status: 'Success', data: events });
    } catch (error) {
      res.status(500).json({ status: 'Error', message: error.message });
    }
});

app.get('/api/events', async (req, res) => {
  try {
    // We remove the date filtering here so the frontend can 
    // calculate "Today" and "Tonight" based on the user's actual clock.
    const events = await Event.find({}).sort({ createdAt: -1 });
    res.json({ status: 'Success', data: events });
  } catch (error) {
    res.status(500).json({ status: 'Error', message: error.message });
  }
});

app.get('/api/events/detail/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ status: 'Error', message: 'Event not found' });
    res.json({ status: 'Success', data: event });
  } catch (error) {
    res.status(500).json({ status: 'Error', message: error.message });
  }
});

app.get('/api/events/search', async (req, res) => {
  const { city } = req.query;
  try {
    let query = {};
    if (city && city !== 'Unknown') {
      query.location = { $regex: city, $options: 'i' };
    }
    const events = await Event.find(query).sort({ createdAt: -1 });
    res.json({ status: 'Success', data: events });
  } catch (err) {
    res.status(500).json({ status: 'Error', message: err.message });
  }
});

app.get('/api/events/search-all', async (req, res) => {
  const { query } = req.query;
  try {
    if (!query) return res.json({ status: 'Success', data: [] });
    const results = await Event.find({
      $or: [
        { title: { $regex: query, $options: 'i' } },
        { location: { $regex: query, $options: 'i' } },
        { category: { $regex: query, $options: 'i' } }
      ]
    }).limit(20);
    res.json({ status: 'Success', data: results });
  } catch (err) {
    res.status(500).json({ status: 'Error', message: err.message });
  }
});

app.post('/api/events/recommendations', async (req, res) => {
  try {
    const { history } = req.body;
    let query = {};

    if (history && history.length > 0) {
      const searchTerms = history.map(term => ({ title: { $regex: term, $options: 'i' } }));
      const categoryTerms = history.map(term => ({ category: { $regex: term, $options: 'i' } }));
      query = { $or: [...searchTerms, ...categoryTerms] };
    }

    let data = await Event.find(query).sort({ createdAt: -1 }).limit(10);
    
    if (data.length === 0) {
      data = await Event.find().sort({ createdAt: -1 }).limit(10);
    }

    res.json({ status: 'Success', data });
  } catch (err) {
    res.status(500).json({ status: 'Error', message: err.message });
  }
});

// Toggle Save/Unsave
app.post('/api/user/save-event', async (req, res) => {
  try {
    const { userName, eventId } = req.body;
    const user = await User.findOne({ userName: userName.trim() });
    
    if (!user) return res.status(404).json({ status: 'Error', message: 'User not found' });

    const index = user.savedEvents.indexOf(eventId);
    if (index > -1) {
      user.savedEvents.splice(index, 1); 
      await user.save();
      res.json({ status: 'Success', message: 'Removed', saved: false });
    } else {
      user.savedEvents.push(eventId); 
      await user.save();
      res.json({ status: 'Success', message: 'Saved', saved: true });
    }
  } catch (error) {
    res.status(500).json({ status: 'Error', message: error.message });
  }
});

// Fetch all saved events for a user
app.get('/api/user/saved-events/:userName', async (req, res) => {
  try {
    const user = await User.findOne({ userName: req.params.userName.trim() }).populate('savedEvents');
    if (!user) return res.status(404).json({ status: 'Error', message: 'User not found' });
    res.json({ status: 'Success', data: user.savedEvents });
  } catch (error) {
    res.status(500).json({ status: 'Error', message: error.message });
  }
});

// --- UPDATED: GET NOTIFICATION SETTINGS (FIXED ROUTE) ---
app.get('/api/user/notifications/:userName', async (req, res) => {
  try {
    const user = await User.findOne({ userName: req.params.userName.trim() });
    if (!user) return res.status(404).json({ status: 'Error', message: 'User not found' });
    
    // Return default settings if none exist
    const settings = user.notificationSettings || {
      push: true,
      email: false,
      sms: true,
      updates: true
    };

    res.json({ status: 'Success', data: settings });
  } catch (error) {
    res.status(500).json({ status: 'Error', message: error.message });
  }
});

// Update notification settings
app.put('/api/user/notifications/update', async (req, res) => {
  try {
    const { userName, settings } = req.body;
    const user = await User.findOneAndUpdate(
      { userName: userName.trim() },
      { $set: { notificationSettings: settings } },
      { returnDocument: 'after', runValidators: true }
    );
    if (!user) return res.status(404).json({ status: 'Error', message: 'User not found' });
    res.json({ status: 'Success', message: 'Settings updated' });
  } catch (error) {
    res.status(500).json({ status: 'Error', message: error.message });
  }
});

// --- PROFILE & SERVER ---
app.get('/api/profile/:userName', async (req, res) => {
  const profile = await Profile.findOne({ userName: req.params.userName });
  profile ? res.json({ status: 'Success', data: profile }) : res.status(404).json({ status: 'Error' });
});

app.put('/api/profile/update', async (req, res) => {
  const updated = await Profile.findOneAndUpdate({ userName: req.body.userName }, req.body, { new: true, upsert: true });
  res.json({ status: 'Success', data: updated });
});

const PORT = process.env.PORT || 3000;
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ status: 'Error', message: 'Internal Server Error' });
});

// --- BROADCAST NOTIFICATION ROUTE ---
app.post('/api/notifications/create', async (req, res) => {
  try {
    const { title, details, recipient, type } = req.body;
    
    // Create the notification record
    const newNotif = new Notification({
      recipient: recipient || 'all',
      title,
      details,
      type: type || 'update',
      isUnread: true
    });

    await newNotif.save();
    
    console.log(`🚀 Broadcast Sent: ${title}`);
    res.status(201).json({ status: 'Success', message: 'Notification Broadcasted' });
  } catch (error) {
    console.error("❌ Broadcast Error:", error.message);
    res.status(500).json({ status: 'Error', message: error.message });
  }
});

app.use((req, res) => {
  res.status(404).json({ status: 'Error', message: `Route ${req.url} not found` });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server active on port ${PORT}`);
  console.log(`📡 Network IP: 192.168.100.228`);
});