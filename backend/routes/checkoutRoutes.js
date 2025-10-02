import express from "express";
import { requireLogin } from "../middleware/auth.js";
import { User } from "../models/user_model.js";
import { Item } from "../models/item_model.js";

const router = express.Router();

// ✅ Fetch current user's cart with items populated
router.get("/my", requireLogin, async (req, res) => {
  try {
    const user = await User.findById(req.session.userId).populate("cart.item");
    if (!user) return res.status(404).json({ error: "User not found" });

    const items = user.cart.map((entry) => ({
      _id: entry.item._id,
      name: entry.item.name,
      price: entry.item.price,
      quantity: entry.quantity,
    }));

    return res.status(200).json({ items });
  } catch (err) {
    console.error("Error fetching cart:", err);
    return res.status(500).json({ error: "Server error" });
  }
});

// ✅ Handle payment with comprehensive validation
router.post("/pay", requireLogin, async (req, res) => {
  try {
    const {
      cardNumber,
      cardName,
      expiryMonth,
      expiryYear,
      cvv,
      billingAddress,
      city,
      zipCode,
      country,
    } = req.body;

    // Validate card number
    if (!cardNumber || cardNumber.length !== 16 || !/^\d+$/.test(cardNumber)) {
      return res.status(400).json({ error: "Invalid card number. Must be 16 digits." });
    }

    // Validate cardholder name
    if (!cardName || cardName.trim().length < 3) {
      return res.status(400).json({ error: "Invalid cardholder name" });
    }

    // Validate expiry date
    if (!expiryMonth || !expiryYear) {
      return res.status(400).json({ error: "Expiry date is required" });
    }

    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth() + 1;
    const expiryYearNum = parseInt(expiryYear);
    const expiryMonthNum = parseInt(expiryMonth);

    if (expiryYearNum < currentYear || 
        (expiryYearNum === currentYear && expiryMonthNum < currentMonth)) {
      return res.status(400).json({ error: "Card has expired" });
    }

    // Validate CVV
    if (!cvv || cvv.length !== 3 || !/^\d+$/.test(cvv)) {
      return res.status(400).json({ error: "Invalid CVV. Must be 3 digits." });
    }

    // Validate billing address
    if (!billingAddress || billingAddress.trim().length < 5) {
      return res.status(400).json({ error: "Invalid billing address" });
    }

    if (!city || city.trim().length < 2) {
      return res.status(400).json({ error: "Invalid city" });
    }

    if (!zipCode || zipCode.trim().length < 3) {
      return res.status(400).json({ error: "Invalid ZIP code" });
    }

    if (!country) {
      return res.status(400).json({ error: "Country is required" });
    }

    // Get user's cart to verify it's not empty
    const user = await User.findById(req.session.userId).populate("cart.item");
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    if (!user.cart || user.cart.length === 0) {
      return res.status(400).json({ error: "Cart is empty" });
    }

    // Calculate total
    const total = user.cart.reduce((sum, entry) => {
      return sum + (entry.item.price * entry.quantity);
    }, 0);

    // Log payment details (in production, send to payment gateway)
    console.log("💳 Payment processed:", {
      userId: req.session.userId,
      cardLast4: cardNumber.slice(-4),
      cardName,
      total: total.toFixed(2),
      billingAddress: {
        street: billingAddress,
        city,
        zipCode,
        country,
      },
      timestamp: new Date().toISOString(),
    });

    // TODO: Integrate real payment gateway (Stripe/PayPal)
    // Example: const paymentIntent = await stripe.paymentIntents.create({...})

    // Decrease inventory quantities for each item in cart
    for (const cartEntry of user.cart) {
      const item = cartEntry.item;
      const quantityPurchased = cartEntry.quantity;

      // Check if enough stock is available
      if (item.quantity < quantityPurchased) {
        return res.status(400).json({ 
          error: `Insufficient stock for ${item.name}. Only ${item.quantity} available.` 
        });
      }

      // Decrease the item quantity
      item.quantity -= quantityPurchased;
      await item.save();

      // ✅ Notify the OWNER if item is out of stock
      if (item.quantity === 0) {
        const owner = await User.findById(item.owner);
        if (owner) {
          owner.notifications.push({
            message: `Your item "${item.name}" is now out of stock!`,
          });
          await owner.save();
        }
      }
    }

    // Clear the user's cart after successful payment
    user.cart = [];
    await user.save();

    return res.status(200).json({ 
      message: "Payment successful",
      orderTotal: total.toFixed(2),
      transactionId: `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
    });
  } catch (err) {
    console.error("Error in /checkout/pay:", err);
    return res.status(500).json({ error: "Server error" });
  }
});

export default router;