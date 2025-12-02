import Category from "../models/Category.js";
import slugify from "slugify";

// ----------------------------------------------------------------------
// 1. Create Category (POST)
// ----------------------------------------------------------------------
export const createCategory = async (req, res) => {
  try {
    const { name, description } = req.body;
    // Handle image path if uploaded
    const image = req.file ? req.file.path.replace(/\\/g, "/") : null;

    if (!name) {
      return res.status(400).json({ message: "Name is required" });
    }

    // Check duplicates
    const existingCategory = await Category.findOne({ name });
    if (existingCategory) {
      return res.status(400).json({ message: "Category already exists" });
    }

    // Create new category
    const category = await new Category({
      name,
      slug: slugify(name, { lower: true }),
      description,
      image,
    }).save();

    res.status(201).json({
      success: true,
      message: "Category created successfully",
      category,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Error while creating category",
      error: error.message,
    });
  }
};

// ----------------------------------------------------------------------
// 2. Get All Categories (GET)
// ----------------------------------------------------------------------
export const getCategories = async (req, res) => {
  try {
    const categories = await Category.find({}).sort({ createdAt: -1 });
    res.status(200).json({ success: true, categories });
  } catch (error) {
    console.error("Error fetching categories:", error);
    res.status(500).json({ success: false, message: "Failed to fetch categories" });
  }
};