const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();
const app = express();

// middlewares
app.use(express.json());
app.use(cors());

// routes
const authRoute = require("./routes/auth");
const productRoute = require("./routes/products");
const orderRoute = require("./routes/orders");
const cartRoute = require("./routes/cart");
const addressRoute = require("./routes/addresses");

app.use("/api/auth", authRoute);      // ⬅️ NO auth middleware here
app.use("/api/products", productRoute);
app.use("/api/orders", orderRoute);
app.use("/api/cart", cartRoute);
app.use("/api/addresses", addressRoute); 

// simple test route
app.get("/", (req, res) => {
  res.send("Ecommerce backend is running...");
});

// connect to MongoDB
mongoose
  .connect(process.env.MONGO_URL)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log("Mongo Error:", err));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
