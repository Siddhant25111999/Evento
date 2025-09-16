const express = require("express");
const router = express.Router();
const registrationController = require("../controllers/registration.controller");
const authMiddleware = require("../middleware/auth"); // JWT auth middleware

// Confirm payment & register user
router.post("/confirm", authMiddleware, registrationController.confirmRegistration);

// Get logged-in user's registrations
router.get("/me", authMiddleware, registrationController.myRegistrations);

module.exports = router;
