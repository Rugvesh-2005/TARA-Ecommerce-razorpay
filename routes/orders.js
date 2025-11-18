// routes/orders.js
const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const Order = require("../models/order");
const Cart = require("../models/cart");


// Create order (protected)
router.post("/", auth, async (req, res) => {
  try {
    const {
      orderItems,
      shippingAddress,
      paymentMethod,
      itemsPrice,
      shippingPrice,
      totalPrice,
    } = req.body;

    if (!orderItems || !orderItems.length) {
      return res.status(400).json({ message: "No order items" });
    }

    const order = new Order({
      user: req.user.id, // from token
      orderItems,
      shippingAddress,
      paymentMethod,
      itemsPrice,
      shippingPrice,
      totalPrice,
    });

    const created = await order.save();
    res.status(201).json({ message: "Order created", order: created });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get logged-in user's orders (protected)
router.get("/my", auth, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id }).sort({
      createdAt: -1,
    });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Cancel an order (only owner, if not shipped/delivered)
router.put("/:id/cancel", auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    // Only the user who created the order can cancel it
    if (order.user.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized to cancel this order" });
    }

    // Don't allow cancel if already shipped or delivered
    if (order.status === "shipped" || order.status === "delivered") {
      return res.status(400).json({ message: "Order cannot be cancelled now" });
    }

    order.status = "cancelled";
    const updated = await order.save();

    res.json({ message: "Order cancelled", order: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// Get single order by ID (only owner)
router.get("/:id", auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    // Only the user who created the order can see it
    if (order.user.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized to view this order" });
    }

    res.json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// Create order from current user's cart
router.post("/from-cart", auth, async (req, res) => {
  try {
    const { shippingAddress, paymentMethod } = req.body;

    if (!shippingAddress || !shippingAddress.fullName) {
      return res.status(400).json({ message: "Shipping address is required" });
    }

    const cart = await Cart.findOne({ user: req.user.id });

    if (!cart || !cart.items.length) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    // Compute prices
    const itemsPrice = cart.items.reduce(
      (sum, item) => sum + item.price * item.qty,
      0
    );
    const shippingPrice = 0; // can make dynamic later
    const totalPrice = itemsPrice + shippingPrice;

    const orderItems = cart.items.map((item) => ({
      product: item.product,
      name: item.name,
      qty: item.qty,
      price: item.price,
    }));

    const order = new Order({
      user: req.user.id,
      orderItems,
      shippingAddress,
      paymentMethod: paymentMethod || "COD",
      itemsPrice,
      shippingPrice,
      totalPrice,
    });

    const created = await order.save();

    // clear cart AFTER checkout
    cart.items = [];
    await cart.save();

    res.status(201).json({ message: "Order created from cart", order: created });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
