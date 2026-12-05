import mongoose from "mongoose";
import Service from "../models/Service.js";
import User from "../models/User.js";

export const getMyServices = async (req, res) => {
  try {
    const providerId = req.user.id;
    const { search, active } = req.query;

    const filter = { providerId };

    if (active === "true") {
      filter.isActive = true;
    } else if (active === "false") {
      filter.isActive = false;
    }

    if (search && search.trim()) {
      const escaped = escapeRegex(search.trim());
      const regex = new RegExp(escaped, "i");
      filter.$or = [
        { title: regex },
        { category: regex },
        { description: regex },
      ];
    }

    const services = await Service.find(filter).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: services.length,
      services,
    });
  } catch (error) {
    console.error("getMyServices error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch your services.",
    });
  }
};
const MAIN_CATEGORY_MAP = {
  "home cleaning": { name: "Home Cleaning", icon: "sparkles" },
  plumbing: { name: "Plumbing", icon: "wrench" },
  electrical: { name: "Electrical", icon: "zap" },
  carpentry: { name: "Carpentry", icon: "hammer" },
  painting: { name: "Painting", icon: "paintbrush" },
  moving: { name: "Moving", icon: "truck" },
};
export const createService = async (req, res) => {
  try {
    const authUserId = req.user?._id || req.user?.id;
    if (!authUserId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please sign in again.",
      });
    }

    const provider = await User.findById(authUserId).select("role isVerified");
    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider account not found.",
      });
    }

    if (provider.role !== "provider" && provider.role !== "seller") {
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

    const title = String(req.body.title || "").trim();
    const rawCategory = String(req.body.category || "").trim();
    const subCategory = String(
      req.body.subCategory || req.body.subcategory || "",
    ).trim();
    const numericPrice = Number(req.body.price);
    const duration = String(req.body.duration || "1–2 hrs").trim() || "1–2 hrs";
    const description = String(req.body.description || "").trim();
    const isActive =
      typeof req.body.isActive === "boolean" ? req.body.isActive : true;

    if (title.length < 2) {
      return res.status(400).json({
        success: false,
        message: "Service title must be at least 2 characters.",
      });
    }

    const categoryMeta = MAIN_CATEGORY_MAP[rawCategory.toLowerCase()];
    if (!categoryMeta) {
      return res.status(400).json({
        success: false,
        message: `Invalid category. Allowed categories: ${Object.values(
          MAIN_CATEGORY_MAP,
        )
          .map((c) => c.name)
          .join(", ")}`,
      });
    }

    if (!Number.isFinite(numericPrice) || numericPrice < 1) {
      return res.status(400).json({
        success: false,
        message: "Price must be a valid number greater than 0.",
      });
    }

    const duplicate = await Service.findOne({
      providerId: provider._id,
      category: categoryMeta.name,
      subCategory: { $regex: `^${escapeRegex(subCategory)}$`, $options: "i" },
      title: { $regex: `^${escapeRegex(title)}$`, $options: "i" },
    });

    if (duplicate) {
      return res.status(409).json({
        success: false,
        message:
          "You already have a service with this title in this category and subcategory.",
      });
    }

    const allowedIcons = [
      "wrench",
      "zap",
      "sparkles",
      "hammer",
      "paintbrush",
      "truck",
      "layers",
    ];
    const requestedIcon = String(req.body.icon || "").trim();
    const icon = allowedIcons.includes(requestedIcon)
      ? requestedIcon
      : categoryMeta.icon;

    const service = await Service.create({
      providerId: provider._id,
      title,
      category: categoryMeta.name,
      subCategory,
      price: numericPrice,
      duration,
      description,
      icon,
      isActive,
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

export const updateMyService = async (req, res) => {
  try {
    const { id } = req.params;
    const providerId = req.user.id;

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

    if (typeof req.body.title === "string") {
      const trimmedTitle = req.body.title.trim();
      if (!trimmedTitle) {
        return res.status(400).json({
          success: false,
          message: "Service title cannot be empty.",
        });
      }
      service.title = trimmedTitle;
    }

    if (typeof req.body.category === "string") {
      const trimmedCat = req.body.category.trim();
      if (!trimmedCat) {
        return res.status(400).json({
          success: false,
          message: "Category cannot be empty.",
        });
      }
      service.category = trimmedCat;
    }

    if (req.body.price !== undefined) {
      const numericPrice = Number(req.body.price);
      if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
        return res.status(400).json({
          success: false,
          message: "Enter a valid price greater than 0.",
        });
      }
      service.price = numericPrice;
    }

    if (typeof req.body.duration === "string") {
      service.duration = req.body.duration.trim();
    }

    if (typeof req.body.description === "string") {
      service.description = req.body.description.trim();
    }

    if (typeof req.body.icon === "string") {
      service.icon = req.body.icon.trim();
    }

    if (typeof req.body.isActive === "boolean") {
      service.isActive = req.body.isActive;
    }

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

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}