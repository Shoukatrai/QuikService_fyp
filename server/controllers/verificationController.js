import User from "../models/User.js";

const CNIC_REGEX = /^\d{5}-\d{7}-\d{1}$/;

export const submitProviderVerification = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    const {
      cnic,
      primaryCategory,
      serviceArea,
      experienceYears = 0,
      bio = "",
    } = req.body;

    const cleanCnic = String(cnic || "").trim();
    const cleanCategory = String(primaryCategory || "").trim();
    const cleanArea = String(serviceArea || "").trim();

    if (!CNIC_REGEX.test(cleanCnic)) {
      return res.status(400).json({
        message: "Valid CNIC format enter karein (e.g. 42101-1234567-1).",
      });
    }

    if (!cleanCategory || !cleanArea) {
      return res.status(400).json({
        message: "Primary category aur service area lazmi hain.",
      });
    }

    const years = Number(experienceYears);
    if (Number.isNaN(years) || years < 0 || years > 60) {
      return res.status(400).json({
        message: "Experience years 0 se 60 ke darmiyan hone chahiye.",
      });
    }

    // Check karein ke yeh CNIC kisi aur account par already registered to nahi
    const duplicateCnic = await User.findOne({
      cnic: cleanCnic,
      _id: { $ne: userId },
    }).select("_id");

    if (duplicateCnic) {
      return res.status(409).json({
        message:
          "Yeh CNIC pehle se kisi doosre account ke sath registered hai.",
      });
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        role: "provider",
        cnic: cleanCnic,
        primaryCategory: cleanCategory,
        serviceArea: cleanArea,
        experienceYears: years,
        bio: String(bio || "").trim(),
        isVerified: false,
        verificationStatus: "pending",
        rejectionReason: "",
        verificationSubmittedAt: new Date(),
      },
      { new: true },
    ).select("-password -cnic");

    if (!updatedUser) {
      return res.status(404).json({ message: "User nahi mila." });
    }

    return res.status(200).json({
      message: "Verification request submit ho gayi hai.",
      user: updatedUser,
    });
  } catch (error) {
    console.error("submitProviderVerification error:", error);
    return res.status(500).json({
      message: "Verification submit karne mein server error aaya.",
    });
  }
};

// GET /api/providers/verification/status
export const getVerificationStatus = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    const user = await User.findById(userId).select(
      "name email role avatar isVerified verificationStatus primaryCategory serviceArea experienceYears bio rejectionReason verificationSubmittedAt verifiedAt",
    );

    if (!user) {
      return res.status(404).json({ message: "User nahi mila." });
    }

    return res.status(200).json({
      isVerified: Boolean(
        user.isVerified || user.verificationStatus === "approved",
      ),
      verificationStatus: user.verificationStatus,
      rejectionReason: user.rejectionReason,
      user,
    });
  } catch (error) {
    console.error("getVerificationStatus error:", error);
    return res.status(500).json({
      message: "Verification status fetch karne mein masla aaya.",
    });
  }
};

// GET /api/admin/verifications?status=pending
export const listProviderVerifications = async (req, res) => {
  try {
    const filter = { role: "provider" };
    if (req.query.status && req.query.status !== "all") {
      filter.verificationStatus = req.query.status;
    }

    const providers = await User.find(filter)
      .select(
        "name email phone avatar isVerified verificationStatus primaryCategory serviceArea experienceYears bio rejectionReason verificationSubmittedAt verifiedAt createdAt",
      )
      .sort({ verificationSubmittedAt: -1, createdAt: -1 });

    return res.status(200).json({ providers });
  } catch (error) {
    console.error("listProviderVerifications error:", error);
    return res.status(500).json({
      message: "Verification requests load karne mein masla aaya.",
    });
  }
};

// PATCH /api/admin/verifications/:userId
export const reviewProviderVerification = async (req, res) => {
  try {
    const { userId } = req.params;
    const { action, rejectionReason = "" } = req.body; // action: "approve" | "reject"

    if (!["approve", "reject"].includes(action)) {
      return res.status(400).json({
        message: "Action 'approve' ya 'reject' hona chahiye.",
      });
    }

    const provider = await User.findById(userId);
    if (!provider) {
      return res.status(404).json({ message: "Provider nahi mila." });
    }

    if (action === "approve") {
      provider.isVerified = true;
      provider.verificationStatus = "approved";
      provider.rejectionReason = "";
      provider.verifiedAt = new Date();
    } else {
      const cleanReason = String(rejectionReason || "").trim();
      if (!cleanReason) {
        return res.status(400).json({
          message: "Reject karte waqt reason likhna zaroori hai.",
        });
      }
      provider.isVerified = false;
      provider.verificationStatus = "rejected";
      provider.rejectionReason = cleanReason;
      provider.verifiedAt = null;
    }

    await provider.save();

    const safeUser = provider.toObject();
    delete safeUser.password;
    delete safeUser.cnic;

    return res.status(200).json({
      message:
        action === "approve"
          ? "Provider verification approve ho gayi hai."
          : "Provider verification reject kar di gayi hai.",
      user: safeUser,
    });
  } catch (error) {
    console.error("reviewProviderVerification error:", error);
    return res.status(500).json({
      message: "Verification review update karne mein masla aaya.",
    });
  }
};
