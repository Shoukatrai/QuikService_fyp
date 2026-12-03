import Category from "../models/Category.js";

// GET /api/categories
// Public: active categories return karta hai; ?all=true ho to saari categories
export const getCategories = async (req, res) => {
  try {
    const includeAll = req.query.all === "true";
    const filter = includeAll ? {} : { isActive: true };

    const categories = await Category.find(filter).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: categories.length,
      categories,
    });
  } catch (error) {
    console.error("getCategories error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch categories.",
    });
  }
};

// POST /api/admin/categories
// Admin only: nayi category create karta hai
export const createCategory = async (req, res) => {
  try {
    const name = req.body.name?.trim();
    const description = (req.body.description || "").trim();
    const icon = (req.body.icon || "layers").trim();
    const isActive =
      typeof req.body.isActive === "boolean" ? req.body.isActive : true;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Category name is required.",
      });
    }

    const existing = await Category.findOne({
      name: { $regex: `^${escapeRegex(name)}$`, $options: "i" },
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "A category with this name already exists.",
      });
    }

    const category = await Category.create({
      name,
      description,
      icon,
      isActive,
    });

    return res.status(201).json({
      success: true,
      message: "Category created successfully.",
      category,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A category with this name already exists.",
      });
    }
    console.error("createCategory error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create category.",
    });
  }
};

// PATCH /api/admin/categories/:id
// Admin only: category update ya enable/disable (isActive) karta hai
export const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = {};

    if (typeof req.body.name === "string") {
      const trimmedName = req.body.name.trim();
      if (!trimmedName) {
        return res.status(400).json({
          success: false,
          message: "Category name cannot be empty.",
        });
      }
      updates.name = trimmedName;
    }

    if (typeof req.body.description === "string") {
      updates.description = req.body.description.trim();
    }

    if (typeof req.body.icon === "string") {
      updates.icon = req.body.icon.trim();
    }

    if (typeof req.body.isActive === "boolean") {
      updates.isActive = req.body.isActive;
    }

    const category = await Category.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Category updated successfully.",
      category,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A category with this name already exists.",
      });
    }
    console.error("updateCategory error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update category.",
    });
  }
};

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}