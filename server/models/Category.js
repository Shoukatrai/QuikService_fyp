import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Subcategory name is required"],
      trim: true,
      minlength: [2, "Subcategory name must be at least 2 characters"],
      maxlength: [80, "Subcategory name cannot exceed 80 characters"],
    },
    parentCategory: {
      type: String,
      required: [true, "Main category is required"],
      trim: true,
      index: true,
    },
    description: {
      type: String,
      trim: true,
      maxlength: [250, "Description cannot exceed 250 characters"],
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

categorySchema.index(
  { parentCategory: 1, name: 1 },
  { unique: true, collation: { locale: "en", strength: 2 } },
);

const Category = mongoose.model("Category", categorySchema);
export default Category;
