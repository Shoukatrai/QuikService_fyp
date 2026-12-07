export const requireProvider = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized: please log in." });
  }
  if (req.user.role !== "provider" && req.user.role !== "admin") {
    return res.status(403).json({
      message: "Access denied: provider role required.",
    });
  }
  next();
};

export const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({
      message: "Access denied: admin privileges required.",
    });
  }
  next();
};

// Bookings, Services, Earnings waghera ke routes par lagayein
export const requireVerifiedProvider = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized: please log in." });
  }

  if (req.user.role === "admin") {
    return next();
  }

  const verified =
    Boolean(req.user.isVerified) || req.user.verificationStatus === "approved";

  if (!verified) {
    return res.status(403).json({
      code: "VERIFICATION_REQUIRED",
      verificationStatus: req.user.verificationStatus || "unverified",
      message:
        "Pehle apni provider verification mukammal aur approve karwayein, uske baad bookings aur baaqi features access honge.",
    });
  }

  next();
};
