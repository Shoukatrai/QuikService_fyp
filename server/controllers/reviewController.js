import mongoose from "mongoose";
import Review from "../models/Review.js";
import User from "../models/User.js";
import Service from "../models/Service.js";
import Booking from "../models/Bookings.js";

async function recalculateProviderAndServiceRating(providerId, serviceId) {
  if (providerId) {
    const providerObjectId = new mongoose.Types.ObjectId(providerId);

    const providerStats = await Review.aggregate([
      { $match: { providerId: providerObjectId } },
      {
        $group: {
          _id: "$providerId",
          avgRating: { $avg: "$rating" },
          totalReviews: { $sum: 1 },
        },
      },
    ]);

    const avgRating = providerStats[0]
      ? Number(providerStats[0].avgRating.toFixed(1))
      : 0;
    const totalReviews = providerStats[0]?.totalReviews || 0;

    await User.findByIdAndUpdate(providerId, {
      $set: {
        rating: avgRating,
        reviewCount: totalReviews,
        numReviews: totalReviews,
        "providerDetails.rating": avgRating,
        "providerDetails.reviewCount": totalReviews,
        "providerDetails.numReviews": totalReviews,
      },
    });
  }

  if (serviceId) {
    const serviceObjectId = new mongoose.Types.ObjectId(serviceId);

    const serviceStats = await Review.aggregate([
      { $match: { serviceId: serviceObjectId } },
      {
        $group: {
          _id: "$serviceId",
          avgRating: { $avg: "$rating" },
          totalReviews: { $sum: 1 },
        },
      },
    ]);

    const avgServiceRating = serviceStats[0]
      ? Number(serviceStats[0].avgRating.toFixed(1))
      : 0;
    const totalServiceReviews = serviceStats[0]?.totalReviews || 0;

    // Service schema ke exact fields: `rating` aur `numReviews`
    await Service.findByIdAndUpdate(serviceId, {
      $set: {
        rating: avgServiceRating,
        numReviews: totalServiceReviews,
      },
    });
  }
}

export async function createReview(req, res, next) {
  try {
    const userId = String(req.user?._id || req.user?.id || "");
    const { bookingId, rating, comment = "" } = req.body;

    const numericRating = Number(rating);
    if (
      !bookingId ||
      !Number.isFinite(numericRating) ||
      numericRating < 1 ||
      numericRating > 5
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid bookingId and rating (1 to 5) are required.",
      });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found.",
      });
    }

    if (String(booking.customerId) !== userId) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to review this booking.",
      });
    }

    if (String(booking.status || "").toLowerCase() !== "completed") {
      return res.status(400).json({
        success: false,
        message: "You can only leave a review after the booking is completed.",
      });
    }

    // Check 1: Booking flag ya Review collection mein pehle se review maujood toh nahi
    const existing = await Review.findOne({ bookingId: booking._id });
    if (booking.isReviewed || booking.reviewId || existing) {
      return res.status(409).json({
        success: false,
        message: "You have already submitted a review for this booking.",
      });
    }

    const providerId = booking.providerId?._id || booking.providerId;
    const serviceId = booking.serviceId?._id || booking.serviceId || null;

    const review = await Review.create({
      bookingId: booking._id,
      customerId: booking.customerId,
      providerId,
      serviceId,
      rating: numericRating,
      comment: String(comment || "").trim(),
    });

    // Check 2: Atomic booking lock taake parallel requests se bhi duplicate review na bane
    const lockedBooking = await Booking.findOneAndUpdate(
      { _id: booking._id, isReviewed: { $ne: true } },
      { $set: { isReviewed: true, reviewId: review._id } },
      { new: true },
    );

    if (!lockedBooking) {
      await Review.findByIdAndDelete(review._id);
      return res.status(409).json({
        success: false,
        message: "You have already submitted a review for this booking.",
      });
    }

    // Service (`rating`, `numReviews`) aur Provider rating recalculate karein
    await recalculateProviderAndServiceRating(providerId, serviceId);

    const populatedReview = await Review.findById(review._id)
      .populate("customerId", "name avatar profileImage")
      .populate("serviceId", "title category rating numReviews")
      .lean();

    return res.status(201).json({
      success: true,
      message: "Review submitted successfully.",
      review: populatedReview,
    });
  } catch (err) {
    // Check 3: MongoDB unique index (bookingId: unique) fallback
    if (err?.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A review already exists for this booking.",
      });
    }
    next(err);
  }
}

export async function getMyReviews(req, res, next) {
  try {
    const userId = String(req.user?._id || req.user?.id || "");
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized." });
    }

    const reviews = await Review.find({ customerId: userId })
      .populate("providerId", "name email avatar profileImage")
      .populate("serviceId", "title category rating numReviews")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      reviews,
    });
  } catch (err) {
    next(err);
  }
}

export async function getReviewByBooking(req, res, next) {
  try {
    const { bookingId } = req.params;
    const review = await Review.findOne({ bookingId })
      .populate("customerId", "name avatar profileImage")
      .populate("serviceId", "title category rating numReviews")
      .lean();

    return res.status(200).json({
      success: true,
      review: review || null,
    });
  } catch (err) {
    next(err);
  }
}

export async function getProviderReviews(req, res, next) {
  try {
    const { providerId } = req.params;
    const reviews = await Review.find({ providerId })
      .populate("customerId", "name avatar profileImage")
      .populate("serviceId", "title category rating numReviews")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      reviews,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateReview(req, res, next) {
  try {
    const userId = String(req.user?._id || req.user?.id || "");
    const { id } = req.params;
    const { rating, comment } = req.body;

    const review = await Review.findById(id);
    if (!review) {
      return res
        .status(404)
        .json({ success: false, message: "Review not found." });
    }

    if (String(review.customerId) !== userId) {
      return res.status(403).json({
        success: false,
        message: "You can only edit your own review.",
      });
    }

    if (rating !== undefined) {
      const numericRating = Number(rating);
      if (
        !Number.isFinite(numericRating) ||
        numericRating < 1 ||
        numericRating > 5
      ) {
        return res.status(400).json({
          success: false,
          message: "Rating must be between 1 and 5.",
        });
      }
      review.rating = numericRating;
    }

    if (comment !== undefined) {
      review.comment = String(comment || "").trim();
    }

    await review.save();
    await recalculateProviderAndServiceRating(
      review.providerId,
      review.serviceId,
    );

    const updated = await Review.findById(review._id)
      .populate("providerId", "name email avatar profileImage")
      .populate("serviceId", "title category rating numReviews")
      .lean();

    return res.status(200).json({
      success: true,
      message: "Review updated successfully.",
      review: updated,
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteReview(req, res, next) {
  try {
    const userId = String(req.user?._id || req.user?.id || "");
    const { id } = req.params;

    const review = await Review.findById(id);
    if (!review) {
      return res
        .status(404)
        .json({ success: false, message: "Review not found." });
    }

    if (String(review.customerId) !== userId) {
      return res.status(403).json({
        success: false,
        message: "You can only delete your own review.",
      });
    }

    const { bookingId, providerId, serviceId } = review;
    await review.deleteOne();

    await Booking.findByIdAndUpdate(bookingId, {
      $set: { isReviewed: false, reviewId: null },
    });

    await recalculateProviderAndServiceRating(providerId, serviceId);

    return res.status(200).json({
      success: true,
      message: "Review deleted successfully.",
    });
  } catch (err) {
    next(err);
  }
}

// controllers/reviewController.js mein add karein:

// GET /api/provider/reviews — Logged-in provider ke sare reviews + summary
export async function getProviderMyReviews(req, res, next) {
  try {
    const providerId = String(req.user?._id || req.user?.id || "");
    if (!providerId) {
      return res.status(401).json({ success: false, message: "Unauthorized." });
    }

    const providerObjectId = new mongoose.Types.ObjectId(providerId);

    const reviews = await Review.find({ providerId: providerObjectId })
      .populate("customerId", "name email avatar profileImage")
      .populate("serviceId", "title category rating numReviews")
      .populate("bookingId", "scheduledDate status")
      .sort({ createdAt: -1 })
      .lean();

    const totalReviews = reviews.length;
    const averageRating =
      totalReviews > 0
        ? Number(
            (
              reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) /
              totalReviews
            ).toFixed(1),
          )
        : 0;

    return res.status(200).json({
      success: true,
      summary: {
        averageRating,
        totalReviews,
      },
      reviews,
    });
  } catch (err) {
    next(err);
  }
}

// POST /api/provider/reviews/:id/reply — Provider ka reply save/update karna
export async function replyToReview(req, res, next) {
  try {
    const providerId = String(req.user?._id || req.user?.id || "");
    const { id } = req.params;
    const replyText = String(req.body?.reply || "").trim();

    if (!providerId) {
      return res.status(401).json({ success: false, message: "Unauthorized." });
    }

    if (!replyText) {
      return res.status(400).json({
        success: false,
        message: "Reply text is required.",
      });
    }

    const review = await Review.findById(id);
    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found.",
      });
    }

    if (String(review.providerId) !== providerId) {
      return res.status(403).json({
        success: false,
        message: "You can only reply to reviews for your own services.",
      });
    }

    review.reply = replyText;
    review.repliedAt = new Date();
    await review.save();

    const populatedReview = await Review.findById(review._id)
      .populate("customerId", "name email avatar profileImage")
      .populate("serviceId", "title category rating numReviews")
      .populate("bookingId", "scheduledDate status")
      .lean();

    return res.status(200).json({
      success: true,
      message: "Reply saved successfully.",
      review: populatedReview,
    });
  } catch (err) {
    next(err);
  }
}