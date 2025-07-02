const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
    },
    email: {
      type: String,
      unique: true,
    },
    password: {
      type: String,
    },
    mobile: {
      type: String,
      unique: true
    },
    profileImage: {
      type: String,
      default: null,
    },
    role: {
      type: String,
      enum: ["admin", "user"],
      default: "user",
    },
    user_type: {
      type: String,
      enum: ["online", "offline"],
      default: "online",
    },
    is_blocked: {
      type: Boolean,
      default: false,
    },
    is_verified: {
      type: Boolean,
      default: false,
    },
    certificates: [
      {
        courseId: { type: mongoose.Schema.Types.ObjectId, ref: "Course" },
        certificate: { type: String },
        issuedAt: { type: Date, default: Date.now },
      },
    ],
    activeDevice: {
      deviceId: {
        type: String,
      },
      ipAddress: {
        type: String,
      },
      browserFingerprint: {
        type: String,
      },
      lastLogin: {
        type: Date,
      },
    },
    created_at: {
      type: Date,
      default: Date.now,
    },
    city: { type: String },
    address: { type: String },
    state: { type: String },
    Institution: { type: String },
    company: { type: String },
    startDate: { type: Date },
    endDate: { type: Date },
    designation: { type: String },
    resetPasswordOTP: {
      type: String,
    },
    resetPasswordExpiry: {
      type: Date,
    },
    isGoogle:{
      type: Boolean,
      default: false,
    }
  },

  { timestamps: true }
);

const User = mongoose.model("User", userSchema);

module.exports = User;
