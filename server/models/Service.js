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
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true,
      index: true,
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [1, "Price must be greater than 0"],
    },
    duration: {
      type: String,
      trim: true,
      default: "1–2 hrs",
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    image: {
      type: String,
      trim: true,
      default: "",
      required: true,
    },
    icon: {
      type: String,
      trim: true,
      default: "layers",
    },
    rating: {
      type: Number,
      default: 0,
      min: [0, "Rating cannot be less than 0"],
      max: [5, "Rating cannot be greater than 5"],
      set: (val) => Math.round(Number(val || 0) * 10) / 10,
    },
    numReviews: {
      type: Number,
      default: 0,
      min: [0, "Review count cannot be negative"],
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

const Service = mongoose.model("Service", serviceSchema);
export default Service;
