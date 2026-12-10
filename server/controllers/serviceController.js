import Category from "../models/Category.js";
import Service from "../models/Service.js";
import User from "../models/User.js";
import mongoose from "mongoose";
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export const getPublicServices = async (req, res) => {
  try {
    const filter = { isActive: true };

    const sortQuery = { isFeatured: -1, rating: -1, createdAt: -1 };

    const rawServices = await Service.find(filter)
      .populate({
        path: "providerId",
        match: { isVerified: true },
      })
      .sort(sortQuery)
      .lean();

    const services = rawServices.filter((srv) => Boolean(srv.providerId));

    return res.status(200).json({
      success: true,
      count: services.length,
      services,
    });
  } catch (error) {
    console.error("getPublicServices error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch services.",
    });
  }
};

export const getPublicServiceById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service ID.",
      });
    }

    const service = await Service.findOne({ _id: id, isActive: true })
      .populate("providerId")
      .lean();

    if (!service || !service.providerId?.isVerified) {
      return res.status(404).json({
        success: false,
        message: "Service not found.",
      });
    }

    return res.status(200).json({
      success: true,
      service,
    });
  } catch (error) {
    console.error("getPublicServiceById error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch service details.",
    });
  }
};

export const getPublicCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 }).lean();

    return res.status(200).json({
      success: true,
      categories,
    });
  } catch (error) {
    console.error("getPublicCategories error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch categories.",
    });
  }
};
export const createService = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id;
    const { title, category, price, duration, description, icon, image } =
      req.body;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please sign in again.",
      });
    }
    if ((!title, !category, !price, !duration, !description, !icon, !image)) {
      return res.status(401).json({
        success: false,
        message: "All Fields are required!",
      });
    }
    const provider = await User.findById(userId);
    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider account not found.",
      });
    }

    if (provider?.role !== "provider") {
      return res.status(403).json({
        success: false,
        message: "Only service providers can create services.",
      });
    }

    if (provider.isVerified === false) {
      return res.status(403).json({
        success: false,
        message:
          "Your provider account must be verified before adding services.",
      });
    }
    if (!Number.isFinite(price) || price < 1) {
      return res.status(400).json({
        success: false,
        message: "Price must be a valid number greater than 0.",
      });
    }

    const duplicate = await Service.findOne({
      providerId: provider._id,
      category: category,
      title: { $regex: `^${escapeRegex(title)}$`, $options: "i" },
      price,
    });

    if (duplicate) {
      return res.status(409).json({
        success: false,
        message:
          "You already have a service with this title in this category and price.",
      });
    }

    const service = await Service.create({
      providerId: provider._id,
      title,
      category: category,
      price,
      duration,
      description,
      icon,
      image,
    });

    return res.status(201).json({
      success: true,
      message: "Service created successfully.",
      service,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const firstError = Object.values(error.errors)[0]?.message;
      return res.status(400).json({
        success: false,
        message: firstError || "Validation failed.",
      });
    }
    console.error("createService error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create service.",
    });
  }
};

export const updateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const providerId = req.user.id;
    const { isActive } = req.body;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service ID.",
      });
    }

    const service = await Service.findById(id);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found.",
      });
    }

    if (service.providerId.toString() !== providerId.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to modify this service.",
      });
    }
    service.isActive = isActive;
    await service.save();

    return res.status(200).json({
      success: true,
      message: "Service updated successfully.",
      service,
    });
  } catch (error) {
    console.error("updateMyService error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update service.",
    });
  }
};

export const updateService = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service ID",
      });
    }

    const updatedService = await Service.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true },
    );

    return res.status(200).json({
      success: true,
      message: "Service updated successfully",
      service: updatedService,
    });
  } catch (error) {
    console.error("Update service error:", error);

    if (error.name === "ValidationError") {
      const firstError = Object.values(error.errors)[0]?.message;
      return res.status(400).json({
        success: false,
        message: firstError || "Validation failed",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update service",
    });
  }
};

export const getAllServices = async (req, res) => {
  try {
    const services = await Service.find({ isActive: true }).sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      message: "All services got",
      services,
    });
  } catch (error) {
    console.error("Get all services error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch services",
    });
  }
};

export const deleteService = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service ID",
      });
    }

    const service = await Service.findById(id);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found",
      });
    }

    const userId = req.user?._id || req.user?.id;
    const isOwner =
      service.providerId &&
      userId &&
      service.providerId.toString() === userId.toString();
    const isAdmin = req.user?.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to delete this service",
      });
    }

    await Service.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Service deleted successfully",
      deletedId: id,
    });
  } catch (error) {
    console.error("Delete service error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete service",
    });
  }
};
