// routes/cart.js
const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const Cart = require("../models/cart");
const Product = require("../models/product");

// Get current user's cart
router.get("/", auth, async (req, res) => {
  try {
    let cart = await Cart.findOne({ user: req.user.id });

    if (!cart) {
      // return empty cart shape
      return res.json({ user: req.user.id, items: [] });
    }

    res.json(cart);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add item to cart (or increase qty)
router.post("/add", auth, async (req, res) => {
  try {
    const { productId, qty } = req.body;

    if (!productId || !qty || qty <= 0) {
      return res.status(400).json({ message: "productId and positive qty are required" });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    let cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      cart = new Cart({ user: req.user.id, items: [] });
    }

    const existingItem = cart.items.find(
      (item) => item.product.toString() === productId
    );

    if (existingItem) {
      existingItem.qty += qty;
    } else {
      cart.items.push({
        product: product._id,
        name: product.title,
        qty,
        price: product.price,
      });
    }

    const saved = await cart.save();
    res.json({ message: "Cart updated", cart: saved });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Remove item from cart (or decrease qty)
router.post("/remove", auth, async (req, res) => {
  try {
    const { productId, qty } = req.body;

    if (!productId) {
      return res.status(400).json({ message: "productId is required" });
    }

    let cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    const index = cart.items.findIndex(
      (item) => item.product.toString() === productId
    );

    if (index === -1) {
      return res.status(404).json({ message: "Item not in cart" });
    }

    if (qty && qty > 0) {
      // decrease qty
      cart.items[index].qty -= qty;
      if (cart.items[index].qty <= 0) {
        cart.items.splice(index, 1);
      }
    } else {
      // remove completely
      cart.items.splice(index, 1);
    }

    const saved = await cart.save();
    res.json({ message: "Cart updated", cart: saved });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Clear cart
router.delete("/clear", auth, async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id });

    if (!cart) {
      return res.json({ message: "Cart already empty" });
    }

    cart.items = [];
    const saved = await cart.save();

    res.json({ message: "Cart cleared", cart: saved });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
