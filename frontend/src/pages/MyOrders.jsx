// src/pages/MyOrders.jsx
import React, { useEffect, useState } from "react";
import api from "../api";

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        console.log("Calling /orders/my ...");
        const { data } = await api.get("/orders/my"); // uses baseURL + /orders/my
        console.log("Orders response:", data);
        setOrders(data);
      } catch (err) {
        console.error("Error in /orders/my:", err);
        setError(
          err.response?.data?.message ||
            err.message ||
            "Failed to load orders"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  if (loading) return <div>Loading orders...</div>;
  if (error) return <div style={{ color: "red" }}>{error}</div>;

  if (!orders.length) {
    return (
      <div style={{ padding: "1rem" }}>
        <h2>My Orders</h2>
        <p>You have no orders yet.</p>
      </div>
    );
  }

  return (
    <div style={{ padding: "1rem" }}>
      <h2>My Orders</h2>
      <ul style={{ listStyle: "none", padding: 0 }}>
        {orders.map((order) => (
          <li
            key={order._id}
            style={{
              border: "1px solid #ccc",
              marginBottom: "1rem",
              padding: "0.75rem",
              borderRadius: "4px",
            }}
          >
            <div><strong>Order ID:</strong> {order._id}</div>
            <div><strong>Status:</strong> {order.status}</div>
            <div><strong>Total:</strong> ₹{order.totalPrice}</div>

            <div>
              <strong>Items:</strong>
              <ul>
                {order.orderItems.map((item, idx) => (
                  <li key={idx}>
                    {item.name} x {item.qty} @ ₹{item.price}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <strong>Shipping:</strong>{" "}
              {order.shippingAddress.fullName},{" "}
              {order.shippingAddress.address},{" "}
              {order.shippingAddress.city} -{" "}
              {order.shippingAddress.postalCode},{" "}
              {order.shippingAddress.country}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
