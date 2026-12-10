import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: 2,
      maxlength: 60,
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: [
        function () {
          return !this.googleId;
        },
        "Password is required",
      ],
      minlength: 8,
      select: false,
    },
    address: {
      type: String,
      default: "",
    },
    googleId: {
      type: String,
      unique: true,
      sparse: true,
      index: true,
    },

    avatar: {
      type: String,
      default: "",
    },

    phone: {
      type: String,
      trim: true,
      default: "",
    },

    role: {
      type: String,
      enum: ["customer", "provider", "admin"],
      default: "customer",
    },

    isVerified: {
      type: Boolean,
      default: false,
    },

    verificationStatus: {
      type: String,
      enum: ["incomplete", "pending", "approved", "rejected"],
      default: "incomplete",
    },

    cnic: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
      select: false,
    },

    verificationDocument: {
      type: String,
      default: "",
    },

    rejectionReason: {
      type: String,
      trim: true,
      default: "",
    },

    category: {
      type: [String],
      trim: true,
      default: [],
    },

    serviceArea: {
      type: String,
      trim: true,
      default: "",
    },

    experienceYears: {
      type: Number,
      min: 0,
      default: 0,
    },
    workingHoursNote: {
      type: String,
      trim: true,
      maxlength: 150,
      default: "Mon–Sat, 9:00 AM – 7:00 PM",
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 400,
      default: "",
    },

    verificationSubmittedAt: {
      type: Date,
      default: null,
    },

    verifiedAt: {
      type: Date,
      default: null,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
    resetPasswordToken: {
      type: String,
      default: null,
    },

    resetPasswordExpire: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

export default mongoose.model("User", userSchema);
