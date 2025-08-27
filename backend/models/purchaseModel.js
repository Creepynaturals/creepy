const mongoose = require("mongoose");

const purchaseSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: function () {
        return !this.guestDetails;
      }
    },
    courses: [
      {
        _id: false,
        course:
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Course",
          required: true
        },
        validUntil:
        {
          type: Date
        },
      }
    ],
    bookingType: {
      type: String,
      enum: ["Online", "Offline"],
      default: "Online",
    },
    amount: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      default: "INR",
    },
    payment: {
      razorpayOrderId: { type: String },
      razorpayPaymentId: { type: String },
      razorpaySignature: { type: String },
      method: { type: String },
      status: {
        type: String,
        enum: ["Pending", "Completed", "Failed", "Unpaid"],
        default: "Pending",
      },
      failureReason: {
        type: String
      },
    },
    offline_payment: {
      transactionId: {
        type: String
      },
      method: {
        type: String
      },
      status: {
        type: String,
        enum: ["Pending", "Completed", "Failed", "Unpaid"],
        default: "Pending",
      },
    },
    paymentDate: {
      type: Date,
      default: Date.now,
    },
    isPaid: {
      type: Boolean,
      default: false,
    },
    adminVerified: {
      type: Boolean,
      default: false
    },
    adminVerifiedBy: {
      type: String
    },
    adminVerifiedAt: {
      type: Date,
      default: Date.now,
    },
    guestDetails: {
      email: String,
    },
    course_type:{
      type:String,
      enum:['course','workshop'],
      default:'course'
    },
  },
  { timestamps: true }
);

const Purchase = mongoose.model("Purchase", purchaseSchema);
module.exports = Purchase;
