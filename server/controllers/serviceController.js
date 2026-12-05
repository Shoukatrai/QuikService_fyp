import Service from "../models/Service.js";
import User from "../models/User.js";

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
