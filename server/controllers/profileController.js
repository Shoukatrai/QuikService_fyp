import User from "../models/User.js";

const SAFE_USER_FIELDS =
  "name email phone avatar role isVerified verificationStatus primaryCategory serviceArea experienceYears bio verificationDocument rejectionReason verificationSubmittedAt verifiedAt createdAt updatedAt";

// GET /api/profile (ya /api/providers/profile)
export const getProfile = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    const user = await User.findById(userId).select(SAFE_USER_FIELDS);

    if (!user) {
      return res.status(404).json({ message: "User nahi mila." });
    }

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("getProfile error:", error);
    return res.status(500).json({
      message: "Profile details fetch karne mein server error aaya.",
    });
  }
};

// PUT /api/profile (ya /api/providers/profile)
export const updateProfile = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;

    const {
      name,
      phone,
      avatar,
      primaryCategory,
      serviceArea,
      experienceYears,
      bio,
    } = req.body;

    const updates = {};

    if (name !== undefined) {
      const cleanName = String(name).trim();
      if (cleanName.length < 2 || cleanName.length > 60) {
        return res.status(400).json({
          message: "Name 2 se 60 characters ke darmiyan hona chahiye.",
        });
      }
      updates.name = cleanName;
    }

    if (phone !== undefined) {
      const cleanPhone = String(phone).trim();
      if (cleanPhone.length > 25) {
        return res.status(400).json({
          message: "Phone number valid nahi hai.",
        });
      }
      updates.phone = cleanPhone;
    }

    if (avatar !== undefined) {
      const cleanAvatar = String(avatar).trim();
      // Allow http(s) URL, relative path, ya base64 image data URL
      const isValidAvatar =
        cleanAvatar === "" ||
        /^https?:\/\/.+/i.test(cleanAvatar) ||
        cleanAvatar.startsWith("/") ||
        /^data:image\/(png|jpe?g|webp|gif);base64,/i.test(cleanAvatar);

      if (!isValidAvatar) {
        return res.status(400).json({
          message: "Avatar ke liye valid image URL ya image file dein.",
        });
      }
      updates.avatar = cleanAvatar;
    }

    if (primaryCategory !== undefined) {
      updates.primaryCategory = String(primaryCategory).trim();
    }

    if (serviceArea !== undefined) {
      updates.serviceArea = String(serviceArea).trim();
    }

    if (experienceYears !== undefined && experienceYears !== "") {
      const years = Number(experienceYears);
      if (Number.isNaN(years) || years < 0 || years > 60) {
        return res.status(400).json({
          message: "Experience years 0 se 60 ke darmiyan hone chahiye.",
        });
      }
      updates.experienceYears = years;
    }

    if (bio !== undefined) {
      const cleanBio = String(bio).trim();
      if (cleanBio.length > 400) {
        return res.status(400).json({
          message: "Bio 400 characters se zyada nahi ho sakti.",
        });
      }
      updates.bio = cleanBio;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "Update karne ke liye koi valid field nahi mili.",
      });
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updates },
      { new: true, runValidators: true },
    ).select(SAFE_USER_FIELDS);

    if (!updatedUser) {
      return res.status(404).json({ message: "User nahi mila." });
    }

    return res.status(200).json({
      success: true,
      message: "Profile successfully update ho gayi hai.",
      user: updatedUser,
    });
  } catch (error) {
    console.error("updateProfile error:", error);
    return res.status(500).json({
      message: "Profile update karne mein server error aaya.",
    });
  }
};
