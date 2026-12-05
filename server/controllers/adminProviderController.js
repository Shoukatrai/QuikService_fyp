import User from "../models/User.js";
import mongoose from "mongoose";

export const getAdminProviders = async (req, res) => {
  try {
    const providers = await User.find({ role: "provider" })
      .select("-password")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      providers,
    });
  } catch (error) {
    console.error("getAdminProviders error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch service providers.",
    });
  }
};

export const updateProviderVerification = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, isVerified, decisionNote } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid provider ID.",
      });
    }

    const allowedStatuses = ["approved", "rejected", "pending"];
    let nextStatus = status;

    if (!nextStatus && typeof isVerified === "boolean") {
      nextStatus = isVerified ? "approved" : "pending";
    }

    if (!allowedStatuses.includes(nextStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status. Allowed values: approved, rejected, pending.",
      });
    }

    const nextVerified = nextStatus === "approved";

    const provider = await User.findOne({ _id: id, role: "provider" });

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider not found.",
      });
    }

    provider.isVerified = nextVerified;
    provider.verificationStatus = nextStatus;
    provider.providerDetails = {
      ...(provider.providerDetails || {}),
      isVerified: nextVerified,
      verificationStatus: nextStatus,
      ...(typeof decisionNote === "string"
        ? { decisionNote: decisionNote.trim() }
        : {}),
    };

    await provider.save();

    const sanitizedProvider = provider.toObject();
    delete sanitizedProvider.password;

    return res.status(200).json({
      success: true,
      message: `Provider ${nextStatus} successfully.`,
      provider: sanitizedProvider,
    });
  } catch (error) {
    console.error("updateProviderVerification error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update provider verification status.",
    });
  }
};
