import Category from "../models/Category.js";

export const createCategory = async (req, res) => {
  try {
    const { name, description, icon } = req.body;
    if ((!name, !description, !icon)) {
      return res.status(400).json({
        success: false,
        message: "All fields are required.",
      });
    }
    const duplicateCategory = await Category.findOne({
      name: { $regex: `^${name.trim()}$`, $options: "i" },
    });
    if (duplicateCategory) {
      return res.status(409).json({
        success: false,
        message: `Category "${name}" already exists.`,
      });
    }

    const category = await Category.create({
      name,
      description,
      icon,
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
        message: "This category already exists.",
      });
    }
    console.error("createCategory error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create category.",
    });
  }
};
export const getCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({
      createdAt: -1,
    });
    return res.status(200).json({
      success: true,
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

export const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const isActive = req.body;
    const category = await Category.findByIdAndUpdate(id, isActive, {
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

export const getAllActiveCategories = async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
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
