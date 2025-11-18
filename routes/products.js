// routes/products.js
const express = require("express");
const router = express.Router();
const Product = require("../models/product");
const auth = require("../middleware/auth");

// prove file loaded
console.log("ROUTE LOADED: routes/products.js");

// CREATE product (protected)
router.post("/", auth, async (req, res) => {
  try {
    const { title, description, price, image, category, countInStock } = req.body;
    const p = new Product({ title, description, price, image, category, countInStock });
    const saved = await p.save();
    res.status(201).json({ message: "Product created", product: saved });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// READ all products (public) — with filtering, pagination, sorting
router.get("/", async (req, res) => {
  try {
    // pagination
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, parseInt(req.query.limit, 10) || 12);
    const skip = (page - 1) * limit;

    // query options
    const { search, category, min, max, sort } = req.query;
    const filter = {};

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    if (category) filter.category = category;

    if (min || max) {
      filter.price = {};
      if (min) filter.price.$gte = Number(min);
      if (max) filter.price.$lte = Number(max);
    }

    // sorting
    let sortObj = { createdAt: -1 };
    if (sort) {
      const [field, dir] = sort.split(":");
      sortObj = { [field]: dir === "asc" ? 1 : -1 };
    }

    // fetch + count
    const [total, products] = await Promise.all([
      Product.countDocuments(filter),
      Product.find(filter).sort(sortObj).skip(skip).limit(limit),
    ]);

    res.json({
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
      products,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// READ single product by id (public)
router.get("/:id", async (req, res) => {
  try {
    const id = req.params.id;
    console.log("ROUTE HIT: GET /api/products/:id ->", id);
    const product = await Product.findById(id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({ message: "Invalid ID format" });
    }
    res.status(500).json({ error: err.message });
  }
});

// UPDATE product (protected)
router.put("/:id", auth, async (req, res) => {
  try {
    const updated = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!updated) return res.status(404).json({ message: "Product not found" });
    res.json({ message: "Updated", product: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE product (protected)
router.delete("/:id", auth, async (req, res) => {
  try {
    const removed = await Product.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ message: "Product not found" });
    res.json({ message: "Deleted", product: removed });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
