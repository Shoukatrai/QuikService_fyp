import User from "../../models/User.js";
const PROVIDER_KYC_FIELDS =
  "name email phone avatar role isVerified verificationStatus cnic primaryCategory serviceArea experienceYears bio verificationDocument rejectionReason verificationSubmittedAt verifiedAt createdAt";

// GET /api/admin/verifications?status=pending
export const getVerificationRequests = async (req, res) => {
  try {
    const statusFilter = String(req.query.status || "all").toLowerCase();
    const query = { role: "provider" };

    if (statusFilter !== "all") {
      query.verificationStatus = statusFilter;
    }

    const providers = await User.find(query)
      .select(PROVIDER_KYC_FIELDS)
      .sort({ verificationSubmittedAt: -1, createdAt: -1 });

    return res.status(200).json({
      success: true,
      providers,
    });
  } catch (error) {
    console.error("getVerificationRequests error:", error);
    return res.status(500).json({
      message: "Verification requests fetch karne mein server error aaya.",
    });
  }
};

// PATCH /api/admin/verifications/:providerId/approve
export const approveProviderVerification = async (req, res) => {
  try {
    const { providerId } = req.params;

    const provider = await User.findById(providerId);
    if (!provider || provider.role !== "provider") {
      return res.status(404).json({ message: "Provider nahi mila." });
    }

    provider.verificationStatus = "approved";
    provider.isVerified = true;
    provider.rejectionReason = "";
    provider.verifiedAt = new Date();

    await provider.save();

    const safeProvider =
      await User.findById(providerId).select(PROVIDER_KYC_FIELDS);

    return res.status(200).json({
      success: true,
      message: `${provider.name} ka provider account verify/approve ho gaya hai.`,
      provider: safeProvider,
    });
  } catch (error) {
    console.error("approveProviderVerification error:", error);
    return res.status(500).json({
      message: "Provider approve karne mein server error aaya.",
    });
  }
};

// PATCH /api/admin/verifications/:providerId/reject
export const rejectProviderVerification = async (req, res) => {
  try {
    const { providerId } = req.params;
    const reason = String(req.body?.reason || "").trim();

    if (!reason) {
      return res.status(400).json({
        message: "Rejection reason likhna zaroori hai.",
      });
    }

    const provider = await User.findById(providerId);
    if (!provider || provider.role !== "provider") {
      return res.status(404).json({ message: "Provider nahi mila." });
    }

    provider.verificationStatus = "rejected";
    provider.isVerified = false;
    provider.rejectionReason = reason.slice(0, 300);

    await provider.save();

    const safeProvider =
      await User.findById(providerId).select(PROVIDER_KYC_FIELDS);

    return res.status(200).json({
      success: true,
      message: `${provider.name} ki verification request reject kar di gayi hai.`,
      provider: safeProvider,
    });
  } catch (error) {
    console.error("rejectProviderVerification error:", error);
    return res.status(500).json({
      message: "Provider reject karne mein server error aaya.",
    });
  }
};

// GET /api/admin/providers
export const getAllProviders = async (req, res) => {
  try {
    const providers = await User.find({ role: "provider" })
      .select(PROVIDER_KYC_FIELDS)
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      providers,
    });
  } catch (error) {
    console.error("getAllProviders error:", error);
    return res.status(500).json({
      message: "Providers load karne mein server error aaya.",
    });
  }
};

// PATCH /api/admin/providers/:providerId/verification
export const updateProviderVerification = async (req, res) => {
  try {
    const { providerId } = req.params;
    const { status, isVerified, rejectionReason } = req.body;

    const provider = await User.findById(providerId);
    if (!provider || provider.role !== "provider") {
      return res.status(404).json({ message: "Provider nahi mila." });
    }

    const nextStatus =
      status === "approved" || isVerified === true
        ? "approved"
        : status === "rejected" || isVerified === false
          ? "rejected"
          : "pending";

    provider.verificationStatus = nextStatus;
    provider.isVerified = nextStatus === "approved";

    if (nextStatus === "approved") {
      provider.rejectionReason = "";
      provider.verifiedAt = new Date();
    } else if (nextStatus === "rejected") {
      provider.rejectionReason = String(rejectionReason || "Rejected by admin.")
        .trim()
        .slice(0, 300);
    }

    await provider.save();

    const safeProvider =
      await User.findById(providerId).select(PROVIDER_KYC_FIELDS);

    return res.status(200).json({
      success: true,
      message: `Provider status updated to ${nextStatus}.`,
      provider: safeProvider,
    });
  } catch (error) {
    console.error("updateProviderVerification error:", error);
    return res.status(500).json({
      message: "Verification status update karne mein server error aaya.",
    });
  }
};
