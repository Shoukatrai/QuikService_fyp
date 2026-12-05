import mongoose from "mongoose";

const serviceSchema = new mongoose.Schema(
  {
    providerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Provider ID is required"],
      index: true,
    },
    title: {
      type: String,
      required: [true, "Service title is required"],
      trim: true,
      minlength: [2, "Title must be at least 2 characters"],
      maxlength: [100, "Title cannot exceed 100 characters"],
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true,
      index: true,
    },
    subCategory: {
      type: String,
      trim: true,
      maxlength: [80, "Subcategory cannot exceed 80 characters"],
      default: "",
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [1, "Price must be greater than 0"],
    },
    duration: {
      type: String,
      trim: true,
      maxlength: [50, "Duration cannot exceed 50 characters"],
      default: "1–2 hrs",
    },
    description: {
      type: String,
      trim: true,
      maxlength: [250, "Description cannot exceed 250 characters"],
      default: "",
    },
    icon: {
      type: String,
      trim: true,
      default: "layers",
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

serviceSchema.index({ providerId: 1, title: 1, category: 1, subCategory: 1 });

const Service = mongoose.model("Service", serviceSchema);
export default Service;
