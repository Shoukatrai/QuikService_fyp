import User from "../models/User.js";
import mongoose from "mongoose";

// GET /api/admin/providers
// Query params: ?status=pending|approved|rejected & ?search=...
export const getAdminProviders = async (req, res) => {
  try {
    const { status, search } = req.query;

    const filter = { role: "provider" };

    if (status === "approved") {
      filter.$or = [
        { "providerDetails.isVerified": true },
        { isVerified: true },
        { verificationStatus: "approved" },
      ];
    } else if (status === "rejected") {
      filter.$or = [{ verificationStatus: "rejected" }, { status: "rejected" }];
    } else if (status === "pending") {
      filter.$and = [
        {
          $nor: [
            { "providerDetails.isVerified": true },
            { isVerified: true },
            { verificationStatus: "rejected" },
            { status: "rejected" },
          ],
        },
      ];
    }

    if (search && search.trim()) {
      const escaped = escapeRegex(search.trim());
      const regex = new RegExp(escaped, "i");

      const searchClause = {
        $or: [
          { name: regex },
          { email: regex },
          { category: regex },
          { cnic: regex },
          { "providerDetails.category": regex },
          { "providerDetails.cnic": regex },
        ],
      };

      filter.$and = [...(filter.$and || []), searchClause];
    }

    const providers = await User.find(filter)
      .select("-password -passwordHash")
      .sort({ createdAt: -1 });

    const formatted = providers.map((u) => {
      const details = u.providerDetails || {};
      const isVerified = Boolean(details.isVerified ?? u.isVerified);
      const verificationStatus =
        u.verificationStatus ||
        u.status ||
        (isVerified ? "approved" : "pending");

      return {
        _id: u._id,
        id: u._id,
        name: u.name,
        email: u.email,
        role: u.role,
        category: details.category || u.category || "General",
        cnic: details.cnic || u.cnic || "Not provided",
        isVerified,
        status: verificationStatus,
        createdAt: u.createdAt,
        providerDetails: details,
      };
    });

    return res.status(200).json({
      success: true,
      count: formatted.length,
      providers: formatted,
    });
  } catch (error) {
    console.error("getAdminProviders error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch service providers.",
    });
  }
};

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// PATCH /api/admin/providers/:id/verification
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

    const nextVerified =
      typeof isVerified === "boolean" ? isVerified : nextStatus === "approved";

    const provider = await User.findOne({ _id: id, role: "provider" });

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider not found.",
      });
    }

    provider.providerDetails = {
      ...(provider.providerDetails || {}),
      isVerified: nextVerified,
    };
    provider.isVerified = nextVerified;
    provider.verificationStatus = nextStatus;
    provider.status = nextStatus;

    if (typeof decisionNote === "string") {
      provider.providerDetails.decisionNote = decisionNote.trim();
    }

    await provider.save();

    const details = provider.providerDetails || {};

    return res.status(200).json({
      success: true,
      message: `Provider ${nextStatus} successfully.`,
      provider: {
        _id: provider._id,
        id: provider._id,
        name: provider.name,
        email: provider.email,
        role: provider.role,
        category: details.category || provider.category || "General",
        cnic: details.cnic || provider.cnic || "Not provided",
        isVerified: nextVerified,
        status: nextStatus,
        decisionNote: details.decisionNote || "",
        createdAt: provider.createdAt,
      },
    });
  } catch (error) {
    console.error("updateProviderVerification error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update provider verification status.",
    });
  }
};
