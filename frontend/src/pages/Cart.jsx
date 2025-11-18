// src/pages/Cart.jsx
import React, { useEffect, useState } from "react";
import api from "../api";

export default function Cart() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [placing, setPlacing] = useState(false);
  const [message, setMessage] = useState("");

  // 1) Load cart from backend
  const fetchCart = async () => {
    try {
      setLoading(true);
      setError("");
      const { data } = await api.get("/cart");   // GET /api/cart
      console.log("Cart from API:", data);
      setItems(data.items || []);
    } catch (err) {
      console.error("Error loading cart:", err);
      setError(err.response?.data?.message || "Failed to load cart");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  // 2) Compute total price
  const itemsPrice = items.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  );
  const shippingPrice = 0;
  const totalPrice = itemsPrice + shippingPrice;

  // 3) Increase quantity of item
  const handleIncrease = async (productId) => {
    try {
      await api.post("/cart/add", { productId, qty: 1 });
      fetchCart();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to update cart");
    }
  };

  // 4) Decrease quantity of item
  const handleDecrease = async (productId) => {
    try {
      await api.post("/cart/remove", { productId, qty: 1 });
      fetchCart();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to update cart");
    }
  };

  // 5) Clear cart completely
  const handleClear = async () => {
    try {
      await api.delete("/cart/clear");
      fetchCart();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to clear cart");
    }
  };

  // 6) Place order using current cart items
  const handlePlaceOrder = async () => {
    try {
      setPlacing(true);
      setMessage("");
      setError("");

      if (!items.length) {
        setError("Cart is empty.");
        return;
      }

      // Simple hard-coded shipping details for now
      const shippingAddress = {
        fullName: "Rugvesh",
        address: "Some street",
        city: "Warangal",
        postalCode: "506001",
        country: "India",
      };

      const body = {
        orderItems: items.map((i) => ({
          product: i.product,  // ObjectId of product
          name: i.name,
          qty: i.qty,
          price: i.price,
          image: i.image || "",
        })),
        shippingAddress,
        paymentMethod: "COD",
        itemsPrice,
        shippingPrice,
        totalPrice,
      };

      console.log("Placing order with body:", body);

      const { data } = await api.post("/orders", body); // POST /api/orders
      console.log("Order created:", data);

      setMessage("Order placed successfully!");
      // Optional: clear cart after order
      await api.delete("/cart/clear");
      setItems([]);

      // Redirect to My Orders page
      window.location.href = "/my-orders";
    } catch (err) {
      console.error("Error placing order:", err);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to place order"
      );
    } finally {
      setPlacing(false);
    }
  };

  // 7) Render UI
  if (loading) return <div style={{ padding: "1rem" }}>Loading cart...</div>;
  if (error) return <div style={{ padding: "1rem", color: "red" }}>{error}</div>;

  if (!items.length) {
    return (
      <div style={{ padding: "1rem" }}>
        <h2>My Cart</h2>
        <p>Your cart is empty.</p>
      </div>
    );
  }

  return (
    <div style={{ padding: "1rem" }}>
      <h2>My Cart</h2>

      {message && <div style={{ color: "green" }}>{message}</div>}
      {error && <div style={{ color: "red" }}>{error}</div>}

      <button onClick={handleClear} disabled={placing}>
        Clear Cart
      </button>

      <ul style={{ listStyle: "none", padding: 0, marginTop: "1rem" }}>
        {items.map((item) => (
          <li
            key={item.product}
            style={{
              border: "1px solid #ccc",
              marginBottom: "1rem",
              padding: "0.75rem",
              borderRadius: "4px",
            }}
          >
            <div><strong>{item.name}</strong></div>
            <div>Price: ₹{item.price}</div>
            <div>
              Qty: {item.qty}{" "}
              <button onClick={() => handleIncrease(item.product)} disabled={placing}>
                +
              </button>
              <button
                onClick={() => handleDecrease(item.product)}
                style={{ marginLeft: "0.5rem" }}
                disabled={placing}
              >
                -
              </button>
            </div>
            <div>Subtotal: ₹{item.price * item.qty}</div>
          </li>
        ))}
      </ul>

      <h3>Total: ₹{totalPrice}</h3>

      <button
        onClick={handlePlaceOrder}
        disabled={placing}
        style={{ marginTop: "1rem", padding: "0.5rem 1rem" }}
      >
        {placing ? "Placing order..." : "Place Order"}
      </button>
    </div>
  );
}
