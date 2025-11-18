// src/App.js
import React from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import Cart from "./pages/cart1";
import MyOrders from "./pages/MyOrders";

function App() {
  return (
    <BrowserRouter>
      <div style={{ padding: "0.5rem", borderBottom: "1px solid #ccc" }}>
        <Link to="/" style={{ marginRight: "1rem" }}>Cart</Link>
        <Link to="/my-orders">My Orders</Link>
      </div>

      <Routes>
        <Route path="/" element={<Cart />} />
        <Route path="/my-orders" element={<MyOrders />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
