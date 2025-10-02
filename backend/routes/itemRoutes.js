import express from "express";
import path from "path";
import fs from "fs";
import { Item } from "../models/item_model.js";
import { requireLogin, requireOwner } from "../middleware/auth.js";
import { upload } from "./utils/multer.js";
import { validateItemFields, ALLOWED_CATEGORIES } from "./utils/validation.js";

const router = express.Router();

// ---------------- ITEM ROUTES ---------------- //

// Create item
router.post("/", requireLogin, upload.array("images", 5), async (req, res) => {
  try {
    const { name, description, price, quantity, category } = req.body;
    const files = req.files;

    const errors = validateItemFields({
      name,
      description,
      price,
      quantity,
      category,
      files,
    });
    if (errors.length > 0) {
      // Delete uploaded files if validation fails
      if (files) files.forEach((f) => fs.unlinkSync(f.path));
      return res.status(400).json({ errors });
    }

    const imagePaths = files.map((f) => f.filename);

    const item = await Item.create({
      name,
      description,
      price,
      quantity: parseInt(quantity),
      category,
      images: imagePaths,
      owner: req.session.userId,
    });

    return res.status(201).json(item);
  } catch (err) {
    console.error("Error creating item:", err);
    return res.status(500).send("Server error");
  }
});

// Get all items (only available items with quantity > 0)
router.get("/", async (req, res) => {
  try {
    const items = await Item.find({ quantity: { $gt: 0 } }).limit(30);
    return res.status(200).json(items);
  } catch (err) {
    console.error("Error fetching items:", err);
    return res.status(500).send("Server error");
  }
});

// Get items by category (only available items with quantity > 0)
router.get("/category/:category", async (req, res) => {
  try {
    const { category } = req.params;
    if (!ALLOWED_CATEGORIES.includes(category)) {
      return res.status(400).json({
        error: `Invalid category. Must be one of: ${ALLOWED_CATEGORIES.join(", ")}`,
      });
    }
    const items = await Item.find({ category, quantity: { $gt: 0 } }).limit(30);
    return res.status(200).json(items);
  } catch (err) {
    console.error("Error fetching items by category:", err);
    return res.status(500).send("Server error");
  }
});

// Get logged-in user's items (show all items, even out of stock)
router.get("/my", requireLogin, async (req, res) => {
  try {
    const items = await Item.find({ owner: req.session.userId }).limit(30);
    return res.status(200).json(items);
  } catch (err) {
    console.error("Error fetching user's items:", err);
    return res.status(500).send("Server error");
  }
});

// Get item by ID
router.get("/:id", async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).send("Item not found");
    return res.status(200).json(item);
  } catch (err) {
    console.error("Error fetching item by id:", err);
    return res.status(500).send("Server error");
  }
});

// Update item (only owner)
router.put(
  "/:id",
  requireLogin,
  requireOwner,
  upload.array("images", 5),
  async (req, res) => {
    try {
      const {
        name,
        description,
        price,
        quantity,
        category,
        keepImages,
        removeImages,
      } = req.body;
      const newFiles = req.files || [];

      const errors = [];
      if (price !== undefined && (isNaN(price) || price < 1)) {
        errors.push("Price must be at least $1");
      }
      if (quantity !== undefined && (isNaN(quantity) || quantity < 0)) {
        errors.push("Quantity must be 0 or greater");
      }
      if (category !== undefined && !ALLOWED_CATEGORIES.includes(category)) {
        errors.push(`Category must be one of: ${ALLOWED_CATEGORIES.join(", ")}`);
      }

      let imagesToKeep = [];
      let imagesToRemove = [];

      try {
        if (keepImages) imagesToKeep = JSON.parse(keepImages);
        if (removeImages) imagesToRemove = JSON.parse(removeImages);
      } catch (parseError) {
        console.error("Error parsing image arrays:", parseError);
      }

      const totalImages = imagesToKeep.length + newFiles.length;
      if (totalImages === 0) {
        errors.push("At least one image is required");
      }

      if (errors.length > 0) {
        if (newFiles.length > 0) {
          newFiles.forEach((file) => {
            if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
          });
        }
        return res.status(400).json({ errors });
      }

      if (name !== undefined) req.item.name = name;
      if (description !== undefined) req.item.description = description;
      if (price !== undefined) req.item.price = price;
      if (quantity !== undefined) req.item.quantity = parseInt(quantity);
      if (category !== undefined) req.item.category = category;

      const currentImages = req.item.images || [];

      // Remove images
      imagesToRemove.forEach((img) => {
        if (currentImages.includes(img)) {
          const filePath = path.join("uploads", img);
          if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        }
      });

      // Keep only valid kept images
      const validKeptImages = imagesToKeep.filter((img) =>
        currentImages.includes(img)
      );

      const newImageNames = newFiles.map((f) => f.filename);

      req.item.images = [...validKeptImages, ...newImageNames];

      // Clean up orphaned images
      const allAccounted = [...imagesToKeep, ...imagesToRemove];
      const orphaned = currentImages.filter((img) => !allAccounted.includes(img));
      orphaned.forEach((img) => {
        const filePath = path.join("uploads", img);
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      });

      const updatedItem = await req.item.save();
      return res.status(200).json(updatedItem);
    } catch (err) {
      console.error("Error updating item:", err);

      if (req.files && req.files.length > 0) {
        req.files.forEach((file) => {
          if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
        });
      }
      return res.status(500).send("Server error");
    }
  }
);

// Delete item (only owner)
router.delete("/:id", requireLogin, requireOwner, async (req, res) => {
  try {
    req.item.images.forEach((img) => {
      const filePath = path.join("uploads", img);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    });

    await req.item.deleteOne();
    return res.status(200).send("Item deleted successfully");
  } catch (err) {
    console.error("Error deleting item:", err);
    return res.status(500).send("Server error");
  }
});

export default router;