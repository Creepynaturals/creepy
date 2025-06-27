const mongoose = require("mongoose");

const couponSchema = new mongoose.Schema({
  coupon_code: {
    type: String,
  },
  coupon_type: {
    type: String,
    enum: ["percentage", "fixed"], // Make sure "percent" is allowed if needed
    required: true,
  },
  max_times: {
    type: Number,
    default: 1,
  },
  remain: {
    type: Number,
  },
  percentage: {
    type: Number,
  },
  status: {
    type: String, // <-- Added type
    enum: ["active", "expired", "not-active"],
    default: "not-active",
  },
  min_order: {
    type: String,
  },
  expiry: {
    type: Date,
  },
},{ timestamps:true });

const Coupon = mongoose.model("Coupon", couponSchema);

module.exports = Coupon;
