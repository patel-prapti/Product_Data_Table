const express = require("express");
const router = express.Router();
const Product = require("../models/Product");

// GET PRODUCTS
router.get("/", async (req, res) => {
    try {
        const { search, category, sort } = req.query;
        let filter = {};

        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: "i" } },
                { brand: { $regex: search, $options: "i" } },
                { category: { $regex: search, $options: "i" } }
            ];
        }

        if (category && category !== "All") {
            filter.category = category;
        }

        let sortOption = {};

        if (sort === "price-asc") sortOption.price = 1;
        else if (sort === "price-desc") sortOption.price = -1;
        else if (sort === "name-asc") sortOption.name = 1;
        else if (sort === "name-desc") sortOption.name = -1;
        else sortOption.createdAt = -1;

        const products = await Product.find(filter).sort(sortOption);
        res.json(products);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ADD PRODUCT
router.post("/", async (req, res) => {
    try {
        const product = await Product.create(req.body);
        res.status(201).json(product);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// UPDATE PRODUCT
router.put("/:id", async (req, res) => {
    try {
        const product = await Product.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.json(product);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// DELETE PRODUCT
router.delete("/:id", async (req, res) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id);

        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.json({ message: "Product deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;