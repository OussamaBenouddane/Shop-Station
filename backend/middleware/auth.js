import mongoose from "mongoose";
import { Item } from "../models/item_model.js";

/**
 * Middleware to check if the user is logged in
 */
export function requireLogin(req, res, next) {
  if (!req.session || !req.session.userId) {
    return res.status(401).json({
      error: "Unauthorized",
      message: "Please log in first",
    });
  }
  next();
}

/**
 * Middleware to check if the logged-in user owns the item
 */
export async function requireOwner(req, res, next) {
  try {
    if (!req.session || !req.session.userId) {
      return res.status(401).json({
        error: "Unauthorized",
        message: "Please log in first",
      });
    }

    const { id } = req.params;

    // Validate ID format
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        error: "Bad Request",
        message: "Invalid item ID",
      });
    }

    // Find item
    const item = await Item.findById(id);
    if (!item) {
      return res.status(404).json({
        error: "Not Found",
        message: "Item not found",
      });
    }

    // Check ownership
    if (item.owner.toString() !== req.session.userId) {
      return res.status(403).json({
        error: "Forbidden",
        message: "You do not own this item",
      });
    }

    // Attach item to request so controllers can use it
    req.item = item;
    next();
  } catch (err) {
    console.error("Error in requireOwner:", err);
    return res.status(500).json({
      error: "Server Error",
      message: "Something went wrong",
    });
  }
}

/**
 * Middleware to check if the logged-in user has a specific role
 * Example usage: app.get("/admin", requireRole("admin"), handler)
 */
export function requireRole(role) {
  return function (req, res, next) {
    if (!req.session || !req.session.userRole) {
      return res.status(401).json({
        error: "Unauthorized",
        message: "Please log in first",
      });
    }

    if (req.session.userRole !== role) {
      return res.status(403).json({
        error: "Forbidden",
        message: "Insufficient privileges",
      });
    }

    next();
  };
}

/**
 * Route handler example: quickly check login status
 * You can mount this inside your Express app:
 * app.get("/auth/check", checkAuthStatus)
 */
export function checkAuthStatus(req, res) {
  if (req.session && req.session.userId) {
    return res.json({
      loggedIn: true,
      userId: req.session.userId,
      role: req.session.userRole || "user",
    });
  }
  return res.json({ loggedIn: false });
}
