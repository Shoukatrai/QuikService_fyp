import mongoose from "mongoose";
import Service from "../models/Service.js";

// GET /api/provider/services
// Logged-in provider ki apni services return karta hai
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

// POST /api/provider/services
// Logged-in provider ke liye nayi service create karta hai
export const createMyService = async (req, res) => {
  try {
    const providerId = req.user.id;
    const title = req.body.title?.trim();
    const category = req.body.category?.trim();
    const price = Number(req.body.price);
    const duration = (req.body.duration || "1–2 hrs").trim();
    const description = (req.body.description || "").trim();
    const icon = (req.body.icon || "layers").trim();
    const isActive =
      typeof req.body.isActive === "boolean" ? req.body.isActive : true;

    if (!title) {
      return res.status(400).json({
        success: false,
        message: "Service title is required.",
      });
    }

    if (!category) {
      return res.status(400).json({
        success: false,
        message: "Service category is required.",
      });
    }

    if (!Number.isFinite(price) || price <= 0) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid price greater than 0.",
      });
    }

    const duplicate = await Service.findOne({
      providerId,
      title: { $regex: `^${escapeRegex(title)}$`, $options: "i" },
      category: { $regex: `^${escapeRegex(category)}$`, $options: "i" },
    });

    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: "You already have a service with this title in this category.",
      });
    }

    const service = await Service.create({
      providerId,
      title,
      category,
      price,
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
    console.error("createMyService error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create service.",
    });
  }
};

// PATCH /api/provider/services/:id
// Sirf service ka owner (provider) apni service update ya enable/disable kar sakta hai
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