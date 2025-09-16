const express = require("express");
const router = express.Router();
const path = require("path");
const multer = require("multer");
const Admin = require("../models/Admin");
const User = require("../models/User");
const Event = require("../models/Event");
const Registration = require("../models/Registration");
const adminAuth = require("../middleware/adminAuth");
const { Blog, BlogJoiSchema } = require('../models/Blog');
const { Comment } = require('../models/Comment');

const Imageupload = require('../helper/Imageupload');

// ========= Multer setup =========
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); // make sure /uploads folder exists
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// ========= Auth Routes =========

// Admin registration page
router.get("/register", async (req, res) => {
  res.render("admin/register");
});

// Handle registration
router.post("/register", async (req, res) => {
  try {
    const { username, password } = req.body;
    const existing = await Admin.findOne({ username });
    if (existing) {
      return res.render("admin/register", { error: "Username already exists" });
    }
    const admin = new Admin({ username, password });
    await admin.save();
    res.redirect("/admin/login");
  } catch (err) {
    console.error(err);
    res.render("admin/register", { error: "Something went wrong" });
  }
});

// Login page
router.get("/login", (req, res) => {
  res.render("admin/login");
});

// Handle login
router.post("/login", async (req, res) => {
  const { username, password } = req.body;
  const admin = await Admin.findOne({ username });
  if (admin && await admin.comparePassword(password)) {
    req.session.admin = admin;
    return res.redirect("/admin/dashboard");
  }
  res.render("admin/login", { error: "Invalid credentials" });
});

// Logout
router.get("/logout", (req, res) => {
  req.session.destroy();
  res.redirect("/admin/login");
});

// ========= Dashboard & Pages =========

// Dashboard
// ========= Dashboard & Pages =========

// Dashboard
// Dashboard
router.get("/dashboard", adminAuth, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalEvents = await Event.countDocuments();
    const totalRegistrations = await Registration.countDocuments();
    const totalRevenueAgg = await Registration.aggregate([
      { $group: { _id: null, total: { $sum: "$ticket.price" } } }
    ]);
    const totalRevenue = totalRevenueAgg.length > 0 ? totalRevenueAgg[0].total : 0;

    const stats = {
      totalUsers,
      totalEvents,
      totalRegistrations,
      totalRevenue
    };

    const users = await User.find();
    const events = await Event.find();
    const registrations = await Registration.find()
      .populate("user")
      .populate("event");

    res.render("admin/dashboard", {
      users,
      events,
      registrations,
      stats, // ✅ now your EJS has access
      activePage: "dashboard"
    });
  } catch (err) {
    console.error(err);
    res.render("admin/dashboard", {
      users: [],
      events: [],
      registrations: [],
      stats: { totalUsers: 0, totalEvents: 0, totalRegistrations: 0, totalRevenue: 0 },
      activePage: "dashboard",
      error: "Failed to load dashboard data"
    });
  }
});


// Users page
router.get("/users", adminAuth, async (req, res) => {
  const users = await User.find();
  res.render("admin/users", { 
    users, 
    activePage: "users" 
  });
});

// Events page
router.get("/events", adminAuth, async (req, res) => {
  const events = await Event.find();
  res.render("admin/events", { 
    events, 
    activePage: "events" 
  });
});

// Show add event form
router.get("/events/new", adminAuth, (req, res) => {
  res.render("admin/new-event", { 
    activePage: "events"  // still highlight Events in sidebar
  });
});
// ========= Create New Event =========
// Create new event (no banner upload)
// Create new event WITH banner upload
// POST /admin/events
// Create new event
router.post("/events", adminAuth, upload.single("banner"), async (req, res) => {
  try {
    const { title, location, category, start_time, end_time, description, price, total_tickets } = req.body;

    const event = new Event({
      title,
      location,
      category,
      start_time: start_time ? new Date(start_time) : null,
      end_time: end_time ? new Date(end_time) : null,
      description,
      price: price ? Number(price) : 0, // ensure numeric
      total_tickets: total_tickets ? Number(total_tickets) : 0, // capacity
      tickets_sold: 0, // default on creation
      banner_image: req.file ? "/uploads/" + req.file.filename : null,
      organizer_id: req.session.admin._id
    });

    await event.save();
    res.redirect("/admin/events");
  } catch (err) {
    console.error(err);
    res.render("admin/new-event", { 
      error: "Failed to create event", 
      activePage: "events" 
    });
  }
});

// Show edit form
router.get("/events/:id/edit", adminAuth, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).lean();
    if (!event) return res.redirect("/admin/events"); // event not found
    res.render("admin/edit", { event, activePage: "events" });
  } catch (err) {
    console.error(err);
    res.redirect("/admin/events");
  }
});

// Update event
router.put("/events/:id", adminAuth, upload.single("banner"), async (req, res) => {
  try {
    const { total_tickets, tickets_sold, price } = req.body;
    const update = {
      ...req.body,
      price: price ? Number(price) : 0,
      total_tickets: total_tickets ? Number(total_tickets) : 0,
      tickets_sold: tickets_sold ? Number(tickets_sold) : 0
    };

    if (req.file) update.banner_image = "/uploads/" + req.file.filename;

    // Prevent overselling
    if (update.tickets_sold > update.total_tickets) {
      return res.render("admin/edit", { 
        error: "Tickets sold cannot exceed total tickets available.", 
        event: await Event.findById(req.params.id).lean(),
        activePage: "events" 
      });
    }

    const event = await Event.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!event) return res.redirect("/admin/events");

    res.redirect("/admin/events");
  } catch (err) {
    console.error(err);
    res.redirect("/admin/events");
  }
});
// Delete event
router.delete("/events/:id", adminAuth, async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) return res.redirect("/admin/events");

    res.redirect("/admin/events");
  } catch (err) {
    console.error(err);
    res.redirect("/admin/events");
  }
});








// Registrations page
router.get("/registrations", adminAuth, async (req, res) => {
  try {
    const registrations = await Registration.find()
      .populate("user")
      .populate("event")
      .sort({ createdAt: -1 })
      .lean();

    res.render("admin/registrations", { 
      registrations, 
      activePage: "registrations" 
    });
  } catch (err) {
    console.error(err);
    res.render("admin/registrations", { 
      registrations: [], 
      error: "Failed to load registrations", 
      activePage: "registrations" 
    });
  }
});
// =============================
// Combined Controller + Routes
// =============================

// List blogs
// Admin Blog Routes (clean version — no flash messages)

router.get('/blogs', adminAuth,  async (req, res) => {
  try {
    const blogs = await Blog.find().populate('author', 'name email').lean();
    res.render('admin/blogs/list', {
      blogs,
      admin: req.user,
      activePage: 'blogs'
    });
  } catch (err) {
    res.redirect('/dashboard');
  }
});

// Show add blog form
router.get('/blogs/add', adminAuth,  (req, res) => {
  res.render('admin/blogs/add', {
    admin: req.user,
    activePage: 'blogAdd'
  });
});

// Handle Add Blog POST (with image upload)
router.post('/blogs/add', adminAuth, Imageupload.single('banner'), async (req, res) => {
  try {
    const { title, content } = req.body;

    const bannerPath = req.file ? "/uploads/" + req.file.filename : null;

    const blog = new Blog({
      title,
      content,
      banner: bannerPath,
      author: req.session.admin._id  // using session admin ID similar to your event code
    });

    await blog.save();
    res.redirect('/admin/blogs');
  } catch (err) {
    console.error('Failed to create blog:', err);
    res.render('admin/blogs/add', {
      error: 'Failed to create blog',
      activePage: 'blogAdd'
    });
  }
});

// Show edit form
router.get('/blogs/edit/:id', adminAuth, async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id).lean();
    if (!blog) return res.redirect('/admin/blogs');

    res.render('admin/blogs/edit', {
      blog,
      admin: req.user,
      activePage: 'blogEdit',
      editBlogId: blog._id
    });
  } catch (err) {
    res.redirect('/admin/blogs');
  }
});

// Handle edit POST (with image upload)
router.post('/blogs/edit/:id', adminAuth,  Imageupload.single('banner'), async (req, res) => {
  try {
    const { error } = BlogJoiSchema.validate({ ...req.body, author: req.session.admin._id });
    if (error) return res.redirect(`/admin/blogs/edit/${req.params.id}`);

    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.redirect('/admin/blogs');

    blog.title = req.body.title;
    blog.content = req.body.content;
    if (req.file) {
      blog.banner = `/uploads/${path.basename(req.file.path)}`;
    }
    await blog.save();
    res.redirect('/admin/blogs');
  } catch (err) {
    res.redirect(`/admin/blogs/edit/${req.params.id}`);
  }
});

// Delete blog
router.post('/blogs/delete/:id', adminAuth,  async (req, res) => {
  try {
    await Blog.findByIdAndDelete(req.params.id);
    res.redirect('/admin/blogs');
  } catch (err) {
    res.redirect('/admin/blogs');
  }
});

// View comments for a blog post
router.get('/blogs/:blogId/comments', adminAuth,  async (req, res) => {
  try {
    const blogId = req.params.blogId;
    const title = req.params.title;
    const comments = await Comment.find({ blogId })
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .lean();

    res.render('admin/blogs/comments', {
      blogId,
      title,
      comments,
      admin: req.user,
      activePage: 'blogComments'
    });
  } catch (err) {
    res.redirect('/admin/blogs');
  }
});

// Post reply to a comment (admin only)
router.post('/blogs/comments/reply/:commentId', adminAuth,  async (req, res) => {
  try {
    const commentId = req.params.commentId;
    const adminId =  req.session.admin._id ;
    const { replyText } = req.body;

    if (!replyText || replyText.trim() === '') {
      return res.redirect('/admin/blogs');
    }

    const comment = await Comment.findById(commentId);
    if (!comment) return res.redirect('/admin/blogs');

    comment.replies.push({
      adminId,
      replyText: replyText.trim()
    });

    await comment.save();
    res.redirect('/admin/blogs');
  } catch (err) {
    res.redirect('/admin/blogs');
  }
});

// Delete a comment
router.post('/blogs/comments/delete/:commentId', adminAuth,  async (req, res) => {
  try {
    const commentId = req.params.commentId;
    await Comment.findByIdAndDelete(commentId);
    res.redirect('/admin/blogs');
  } catch (err) {
    res.redirect('/admin/blogs');
  }
});


module.exports = router;
