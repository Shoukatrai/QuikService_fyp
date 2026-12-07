import bcrypt from "bcryptjs";
import User from "../models/User.js";

const SAFE_USER_FIELDS =
  "name email phone avatar role isVerified verificationStatus primaryCategory serviceArea experienceYears bio workingHoursNote verificationDocument rejectionReason createdAt updatedAt";

// PUT /api/providers/settings
export const updateWorkingHours = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    const rawHours = req.body.workingHoursNote;

    if (typeof rawHours !== "string" || !rawHours.trim()) {
      return res.status(400).json({
        message: "Working hours enter karna zaroori hai.",
      });
    }

    const cleanHours = rawHours.trim().slice(0, 150);

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: { workingHoursNote: cleanHours } },
      { new: true, runValidators: true },
    ).select(SAFE_USER_FIELDS);

    if (!updatedUser) {
      return res.status(404).json({ message: "User nahi mila." });
    }

    return res.status(200).json({
      success: true,
      message: "Working hours update ho gaye hain.",
      user: updatedUser,
    });
  } catch (error) {
    console.error("updateWorkingHours error:", error);
    return res.status(500).json({
      message: "Working hours update karne mein server error aaya.",
    });
  }
};

// PUT /api/profile/password
export const changePassword = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        message: "Current password aur new password dono zaroori hain.",
      });
    }

    if (String(newPassword).length < 8) {
      return res.status(400).json({
        message: "Naya password kam az kam 8 characters ka hona chahiye.",
      });
    }

    const user = await User.findById(userId).select("+password");
    if (!user) {
      return res.status(404).json({ message: "User nahi mila." });
    }

    if (!user.password) {
      return res.status(400).json({
        message: "Is account par password set nahi hai (Google login account).",
      });
    }

    const isMatch = await bcrypt.compare(
      String(currentPassword),
      user.password,
    );
    if (!isMatch) {
      return res.status(401).json({
        message: "Current password galat hai.",
      });
    }

    // Agar aapke User model mein pre("save") bcrypt hash hai to direct assign karein,
    // warna yahan hash karein:
    const hasPreSaveHash =
      typeof user.schema?.s?.hooks?._pres?.get("save") === "function" ||
      user.schema?.preSaveHookExists;

    user.password = hasPreSaveHash
      ? String(newPassword)
      : await bcrypt.hash(String(newPassword), 10);

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password successfully change ho gaya hai.",
    });
  } catch (error) {
    console.error("changePassword error:", error);
    return res.status(500).json({
      message: "Password change karne mein server error aaya.",
    });
  }
};
