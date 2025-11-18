// routes/addresses.js
const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const Address = require("../models/address");

// Get logged-in user's addresses
router.get("/my", auth, async (req, res) => {
  try {
    const addresses = await Address.find({ user: req.user.id }).sort({
      createdAt: -1,
    });
    res.json(addresses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create new address
router.post("/", auth, async (req, res) => {
  try {
    const { fullName, address, city, postalCode, country, isDefault } = req.body;

    if (!fullName || !address || !city || !postalCode || !country) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // If new one is default, unset previous defaults
    if (isDefault) {
      await Address.updateMany(
        { user: req.user.id, isDefault: true },
        { $set: { isDefault: false } }
      );
    }

    const addr = new Address({
      user: req.user.id,
      fullName,
      address,
      city,
      postalCode,
      country,
      isDefault: !!isDefault,
    });

    const created = await addr.save();
    res.status(201).json({ message: "Address created", address: created });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update address
router.put("/:id", auth, async (req, res) => {
  try {
    const { fullName, address, city, postalCode, country, isDefault } = req.body;

    const addr = await Address.findById(req.params.id);

    if (!addr) {
      return res.status(404).json({ message: "Address not found" });
    }

    if (addr.user.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    if (fullName !== undefined) addr.fullName = fullName;
    if (address !== undefined) addr.address = address;
    if (city !== undefined) addr.city = city;
    if (postalCode !== undefined) addr.postalCode = postalCode;
    if (country !== undefined) addr.country = country;

    if (isDefault !== undefined) {
      if (isDefault) {
        await Address.updateMany(
          { user: req.user.id, isDefault: true },
          { $set: { isDefault: false } }
        );
      }
      addr.isDefault = !!isDefault;
    }

    const updated = await addr.save();
    res.json({ message: "Address updated", address: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete address
router.delete("/:id", auth, async (req, res) => {
  try {
    const addr = await Address.findById(req.params.id);

    if (!addr) {
      return res.status(404).json({ message: "Address not found" });
    }

    if (addr.user.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    await addr.deleteOne();
    res.json({ message: "Address deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
