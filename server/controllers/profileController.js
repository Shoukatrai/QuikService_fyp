import User from "../models/User.js";

export const getProfile = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    const user = await User.findById(userId).select("-password");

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

export const updateProfile = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;

    const updates = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updates },
      { new: true, runValidators: true },
    ).select("-password");

    if (!updatedUser) {
      return res.status(404).json({ message: "User not Found." });
    }

    return res.status(200).json({
      success: true,
      message: "Profile successfully updated!",
      user: updatedUser,
    });
  } catch (error) {
    console.error("updateProfile error:", error);
    return res.status(500).json({
      message: "Profile update Error",
    });
  }
};
