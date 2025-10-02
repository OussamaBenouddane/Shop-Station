import express from "express";
import bcrypt from "bcrypt";
import { User } from "../models/user_model.js";

const router = express.Router();

/**
 * Middleware: require login
 */
function requireLogin(req, res, next) {
  if (!req.session || !req.session.userId) {
    return res.status(401).json({ error: "Unauthorized: Please log in first" });
  }
  next();
}

/**
 * Middleware: check auth status
 */
function checkAuthStatus(req, res) {
  if (!req.session || !req.session.userId) {
    return res.status(200).json({ loggedIn: false });
  }
  return res.status(200).json({
    loggedIn: true,
    userId: req.session.userId,
  });
}

/**
 * Register user
 */
// Register user (signin route)
router.post("/signin", async (req, res) => {
  try {
    const { username, email, password } = req.body;
    const errors = [];

    // Username validation
    if (!username) {
      errors.push("Username is required");
    } else if (username.length < 8 || username.length > 30) {
      errors.push("Username must be between 8 and 30 characters");
    }

    // Email validation
    if (!email) {
      errors.push("Email is required");
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        errors.push("Invalid email format");
      }
    }

    // Password validation
    if (!password) {
      errors.push("Password is required");
    } else if (password.length < 8 || password.length > 30) {
      errors.push("Password must be between 8 and 30 characters");
    }

    // If input validation fails
    if (errors.length > 0) {
      return res.status(400).json({ errors });
    }

    // Check duplicates
    const existingUser = await User.findOne({
      $or: [{ username }, { email }],
    });

    if (existingUser) {
      if (existingUser.username === username) {
        errors.push("Username is already taken");
      }
      if (existingUser.email === email) {
        errors.push("Email is already registered");
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({ errors });
    }

    // ⚠️ Ensure hashing happens in User model (pre-save hook)
    const user = await User.create({ username, email, password });

    req.session.userId = user._id;

    return res.status(201).json({
      message: "User created successfully",
      userId: user._id,
      username: user.username,
    });
  } catch (err) {
    console.error("Error creating user:", err);
    return res.status(500).json({ error: "Server error" });
  }
});


/**
 * Login user
 */
// Login user
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    const errors = [];

    // Validate inputs
    if (!username) errors.push("Username is required");
    if (!password) errors.push("Password is required");

    if (errors.length > 0) {
      return res.status(400).json({ errors });
    }

    const user = await User.findOne({ username });
    if (!user) {
      return res.status(404).json({ errors: ["User not found"] });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ errors: ["Invalid password"] });
    }

    req.session.userId = user._id;

    return res.status(200).json({
      message: "Login successful",
      userId: user._id,
      username: user.username,
    });
  } catch (err) {
    console.error("Error logging in:", err);
    return res.status(500).json({ error: "Server error" });
  }
});


/**
 * Logout user
 */
router.post("/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error("Error destroying session:", err);
      return res.status(500).json({ error: "Error logging out" });
    }
    res.clearCookie("connect.sid"); // default cookie name
    return res.status(200).json({ message: "Logged out successfully" });
  });
});

/**
 * Check login status
 */
router.get("/check", checkAuthStatus);

/**
 * Protected route: Get current user info
 */
router.get("/me", requireLogin, async (req, res) => {
  try {
    const user = await User.findById(req.session.userId).select("-password");
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    return res.status(200).json({ loggedIn: true, user });
  } catch (err) {
    console.error("Error in /me:", err);
    return res.status(500).json({ error: "Server error" });
  }
});

/**
 * Get user notifications
 */
router.get("/notifications", requireLogin, async (req, res) => {
  try {
    const user = await User.findById(req.session.userId).select("notifications");
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    return res.status(200).json({ notifications: user.notifications });
  } catch (err) {
    console.error("Error fetching notifications:", err);
    return res.status(500).json({ error: "Server error" });
  }
});

/**
 * Delete a specific notification
 */
router.delete("/notifications/:notificationId", requireLogin, async (req, res) => {
  try {
    const { notificationId } = req.params;
    
    const user = await User.findById(req.session.userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const notificationIndex = user.notifications.findIndex(
      (notif) => notif._id.toString() === notificationId
    );

    if (notificationIndex === -1) {
      return res.status(404).json({ error: "Notification not found" });
    }

    user.notifications.splice(notificationIndex, 1);
    await user.save();

    return res.status(200).json({ message: "Notification deleted successfully" });
  } catch (err) {
    console.error("Error deleting notification:", err);
    return res.status(500).json({ error: "Server error" });
  }
});

/**
 * Delete all notifications
 */
router.delete("/notifications", requireLogin, async (req, res) => {
  try {
    const user = await User.findById(req.session.userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    user.notifications = [];
    await user.save();

    return res.status(200).json({ message: "All notifications deleted successfully" });
  } catch (err) {
    console.error("Error deleting all notifications:", err);
    return res.status(500).json({ error: "Server error" });
  }
});

export default router;
