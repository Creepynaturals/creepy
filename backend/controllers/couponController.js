const Coupon = require("../models/couponModel");

const addCoupon = async (req, res) => {
  try {
    let {
      coupon_code,
      coupon_type,
      max_times,
      remain,
      percentage,
      status,
      min_order,
      expiry,
    } = req.body;

    if (!percentage || !expiry) {
      return res.status(400).json({
        message: "Coupon code, percentage, and expiry date are required.",
      });
    }

    // Normalize coupon_type (e.g., convert "percent" to "percentage")
    const validCouponTypes = { percent: "percentage", fixed: "fixed" };
    coupon_type = validCouponTypes[coupon_type] || coupon_type; // Convert if needed

    const existingCoupon = await Coupon.findOne({ coupon_code });
    if (existingCoupon) {
      return res.status(400).json({ message: "Coupon code already exists." });
    }

    const newCoupon = new Coupon({
      coupon_code,
      coupon_type,
      max_times,
      remain: remain || max_times,
      percentage,
      status,
      min_order,
      expiry,
    });

    await newCoupon.save();

    return res
      .status(201)
      .json({ message: "Coupon added successfully", coupon: newCoupon });
  } catch (error) {
    console.error("Database Save Error:", error.message);
    return res
      .status(500)
      .json({ message: "Internal Server Error", error: error.message });
  }
};

const editCoupon = async (req, res) => {
  try {
    const { id } = req.params; // Ensure ID is coming from URL params

    if (!id) {
      return res.status(400).json({ message: "Coupon ID is required." });
    }

    const {
      coupon_code,
      coupon_type,
      max_times,
      remain,
      percentage,
      status,
      min_order,
      expiry,
    } = req.body;

    if (!coupon_code || !percentage || !expiry) {
      return res.status(400).json({
        message: "Coupon code, percentage, and expiry date are required.",
      });
    }

    // Normalize coupon_type (e.g., convert "percent" to "percentage")
    const validCouponTypes = { percent: "percentage", fixed: "fixed" };
    const normalizedCouponType = validCouponTypes[coupon_type] || coupon_type;

    const updatedCoupon = await Coupon.findByIdAndUpdate(
      id,
      {
        coupon_code,
        coupon_type: normalizedCouponType,
        max_times,
        remain,
        percentage,
        status,
        min_order,
        expiry,
      },
      { new: true, runValidators: true }
    );

    if (!updatedCoupon) {
      return res.status(404).json({ message: "Coupon not found." });
    }

    return res.status(200).json({
      message: "Coupon updated successfully",
      coupon: updatedCoupon,
    });
  } catch (error) {
    console.error("Edit Coupon Error:", error.message);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

const deleteCoupon = async (req, res) => {
  try {
    const { couponId } = req.params;

    const coupon = await Coupon.findById(couponId);
    if (!coupon) {
      return res.status(404).json({ message: "Category not found!" });
    }

    await Coupon.findByIdAndDelete(couponId);

    return res.status(200).json({ message: "Coupon deleted successfully!" });
  } catch (error) {
    console.error("Error deleting category:", error.message);
    return res.status(500).json({ message: error.message });
  }
};

const getCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.find({}).sort({ createdAt:-1 })
    if (!coupon) {
      return res.status(404).json({ message: "coupon not found!" });
    }

    return res.status(200).json({ coupon });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ message: error.message });
  }
};

const viewCoupon = async (req, res) => {
  try {
    const { couponId } = req.params;
    const coupon = await Coupon.findById({ _id: couponId });
    if (!coupon) {
      return res.status(404).json({ message: "coupon not found" });
    }
    return res.status(200).json({ coupon });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ message: error.message });
  }
};

module.exports = {
  addCoupon,
  editCoupon,
  deleteCoupon,
  getCoupon,
  viewCoupon,
};
