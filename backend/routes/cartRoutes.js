import express from "express";
import { Item } from "../models/item_model.js";
import { User } from "../models/user_model.js";
import { requireLogin } from "../middleware/auth.js";

const router = express.Router();

// Get logged-in user's cart
router.get("/", requireLogin, async (req, res) => {
  try {
    const user = await User.findById(req.session.userId).populate("cart.item");
    if (!user) return res.status(404).send("User not found");
    return res.status(200).json(user.cart);
  } catch (err) {
    console.error("Error fetching cart:", err);
    return res.status(500).send("Server error");
  }
});

// Add item to cart
router.post("/:itemId", requireLogin, async (req, res) => {
  try {
    const { itemId } = req.params;
    const { quantity = 1 } = req.body;

    if (quantity < 1) {
      return res.status(400).json({ error: "Quantity must be at least 1" });
    }

    const item = await Item.findById(itemId);
    if (!item) return res.status(404).json({ error: "Item not found" });
    if (item.quantity < quantity) {
      return res
        .status(400)
        .json({ error: `Only ${item.quantity} items available in stock` });
    }

    const user = await User.findById(req.session.userId);
    if (!user) return res.status(404).send("User not found");

    const existingCartItem = user.cart.find((c) => c.item.toString() === itemId);

    if (existingCartItem) {
      const newQuantity = existingCartItem.quantity + quantity;
      if (newQuantity > item.quantity) {
        return res.status(400).json({
          error: `Cannot add ${quantity} more items. Only ${
            item.quantity - existingCartItem.quantity
          } more available`,
        });
      }
      existingCartItem.quantity = newQuantity;
    } else {
      user.cart.push({ item: itemId, quantity });
    }

    await user.save();

    const updatedUser = await User.findById(req.session.userId).populate(
      "cart.item"
    );
    return res.status(200).json(updatedUser.cart);
  } catch (err) {
    console.error("Error adding to cart:", err);
    return res.status(500).send("Server error");
  }
});

// Update quantity
router.put("/:itemId", requireLogin, async (req, res) => {
  try {
    const { itemId } = req.params;
    const { quantity } = req.body;

    if (!quantity || quantity < 1) {
      return res.status(400).json({ error: "Quantity must be at least 1" });
    }

    const item = await Item.findById(itemId);
    if (!item) return res.status(404).json({ error: "Item not found" });
    if (quantity > item.quantity) {
      return res
        .status(400)
        .json({ error: `Only ${item.quantity} items available in stock` });
    }

    const user = await User.findById(req.session.userId);
    if (!user) return res.status(404).send("User not found");

    const cartItem = user.cart.find((c) => c.item.toString() === itemId);
    if (!cartItem) return res.status(404).json({ error: "Item not in cart" });

    cartItem.quantity = quantity;
    await user.save();

    const updatedUser = await User.findById(req.session.userId).populate(
      "cart.item"
    );
    return res.status(200).json(updatedUser.cart);
  } catch (err) {
    console.error("Error updating cart:", err);
    return res.status(500).send("Server error");
  }
});

// Remove item
router.delete("/:itemId", requireLogin, async (req, res) => {
  try {
    const { itemId } = req.params;
    const user = await User.findById(req.session.userId);
    if (!user) return res.status(404).send("User not found");

    user.cart = user.cart.filter((c) => c.item.toString() !== itemId);
    await user.save();

    const updatedUser = await User.findById(req.session.userId).populate(
      "cart.item"
    );
    return res.status(200).json(updatedUser.cart);
  } catch (err) {
    console.error("Error removing from cart:", err);
    return res.status(500).send("Server error");
  }
});

export default router;
