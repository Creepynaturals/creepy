const Purchase = require("../models/purchaseModel");
const Razorpay = require("razorpay");
const crypto = require("crypto");
const User = require("../models/userModal");
const { fetchPaymentDetails } = require("../helper/paymentHelper");

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

const createPayment = async (req, res) => {
  try {
    const { courseId, amount, currency } = req.body;
    const userId = req.user._id;

    if (!userId || !courseId || !amount) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    if (!Array.isArray(courseId)) {
      return res.status(400).json({ message: "courseId must be an array" });
    }

    const options = {
      amount: amount * 100,
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);

    const purchase = new Purchase({
      user: userId,
      courses: { course: courseId },
      bookingType: "Online",
      amount,
      currency,
      payment: {
        razorpayOrderId: order.id,
        status: "Pending",
      },
    });

    await purchase.save();

    res
      .status(200)
      .json({ message: "Payment verified successfully!", purchase });
  } catch (error) {
    console.log("Error creating payment:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: "Missing payment details" });
    }

    const purchase = await Purchase.findOne({
      "payment.razorpayOrderId": razorpay_order_id,
    });

    if (!purchase) {
      return res.status(404).json({ error: "Order not found" });
    }

    const generatedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

      console.log("RAZORPAY_KEY_SECRET:", process.env.RAZORPAY_KEY_SECRET);


    if (generatedSignature !== razorpay_signature) {
      purchase.payment.status = "Failed";
      await purchase.save();
      return res.status(400).json({ error: "Payment verification failed" });
    }

    let paymentDetails;
    try {
      paymentDetails = await fetchPaymentDetails(razorpay_payment_id);
    } catch (err) {
      console.error("Error fetching payment details:", err.message);
      return res.status(500).json({ error: "Failed to fetch payment details" });
    }
    

    const validUntil = new Date();
    validUntil.setDate(validUntil.getDate() + 30);

    purchase.courses = purchase.courses.map((course) => ({
      ...course,
      validUntil,
    }));

    purchase.payment.razorpayPaymentId = razorpay_payment_id;
    purchase.payment.razorpaySignature = razorpay_signature;
    purchase.payment.status = "Completed";
    purchase.payment.method = paymentDetails.method;
    purchase.isPaid = true;

    try {
        await purchase.save();
      } catch (err) {
        console.error("Error saving purchase:", err.message);
        return res.status(500).json({ error: "Failed to update purchase" });
      }
      

    res.status(200).json({
      success: true,
      message: "Payment verified successfully",
      purchase,
    });
  } catch (error) {
    console.log("Error verifying payment:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

const getAllpayments = async (req, res) => {
  try {
    const payments = await Purchase.find({});
    if (!payments) {
      return res.status(404).json({ message: "payments not found!" });
    }

    return res.status(200).json({ payments });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ message: error.message });
  }
};

const getPaymentHistory = async (req, res) => {
  try {
    const { userId } = req.params;

    const payments = await Purchase.findById({ user: userId });

    if (!payments) {
      return res.status(404).json({ payments });
    }

    return res.status(200).json({ payments });
  } catch (error) {
    console.log(error.message);
  }
};

const offlineBookings = async (req, res) => {
  try {
    const {
      email,
      paymentDate,
      amount,
      courseId,
      paymentMethod,
      transactionId,
    } = req.body;

    if (
      !email ||
      !courseId ||
      !amount ||
      !paymentDate ||
      !paymentMethod ||
      !transactionId
    ) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    if (!Array.isArray(courseId)) {
      return res.status(400).json({ message: "courseId must be an array" });
    }

    const user = await User.findOne({ email: email });

    if (!user) {
      return res.status(404).json({ message: "User not found!" });
    }

    const validUntil = new Date(paymentDate);
    validUntil.setDate(validUntil.getDate() + 30);

    const courses = courseId.map((course) => ({
      course,
      validUntil,
    }));

    const purchase = new Purchase({
      user: user._id,
      courses,
      bookingType: "Offline",
      amount,
      currency: "INR",
      offline_payment: {
        method: paymentMethod,
        transactionId,
        status: "Completed",
      },
      isPaid: true,
      paymentDate: paymentDate,
    });

    await purchase.save();

    return res.status(201).json({
      message: "Offline booking recorded successfully!",
      purchase,
    });
  } catch (error) {
    console.error(error.message);
    return res
      .status(500)
      .json({ message: "Server Error", error: error.message });
  }
};

module.exports = {
  createPayment,
  verifyPayment,
  getAllpayments,
  getPaymentHistory,
  offlineBookings,
};
