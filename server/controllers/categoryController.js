import Category from "../models/Category.js";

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

const ALLOWED_MAIN_CATEGORIES = [
  "Home Cleaning",
  "Plumbing",
  "Electrical",
  "Carpentry",
  "Painting",
  "Moving",
];



export const createCategory = async (req, res) => {
  try {
    const name = req.body.name?.trim();
    const parentCategory = req.body.parentCategory?.trim();
    const description = (req.body.description || "").trim();
    const icon = (req.body.icon || "layers").trim();
    const isActive =
      typeof req.body.isActive === "boolean" ? req.body.isActive : true;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Subcategory name is required.",
      });
    }

    if (!parentCategory) {
      return res.status(400).json({
        success: false,
        message: "Main category (parentCategory) is required.",
      });
    }

    const matchedMain = ALLOWED_MAIN_CATEGORIES.find(
      (cat) => cat.toLowerCase() === parentCategory.toLowerCase(),
    );

    if (!matchedMain) {
      return res.status(400).json({
        success: false,
        message: `Invalid main category. Allowed: ${ALLOWED_MAIN_CATEGORIES.join(", ")}`,
      });
    }

    const existing = await Category.findOne({
      parentCategory: {
        $regex: `^${escapeRegex(matchedMain)}$`,
        $options: "i",
      },
      name: { $regex: `^${escapeRegex(name)}$`, $options: "i" },
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: `Subcategory "${name}" already exists under ${matchedMain}.`,
      });
    }

    const category = await Category.create({
      name,
      parentCategory: matchedMain,
      description,
      icon,
      isActive,
    });

    return res.status(201).json({
      success: true,
      message: "Subcategory created successfully.",
      category,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This subcategory already exists in this category.",
      });
    }
    console.error("createCategory error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create subcategory.",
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
