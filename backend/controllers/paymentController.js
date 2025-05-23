const Purchase = require("../models/purchaseModel");
const Razorpay = require("razorpay");
const crypto = require("crypto");
const User = require("../models/userModal");
const { fetchPaymentDetails } = require("../helper/paymentHelper");
const { sendNotificationToAdmins } = require("../connections/socketConnection");
const Notification = require("../models/notificationModel");
const Cart = require("../models/cartModel");
const fastCsv = require("fast-csv");
const { Readable } = require("stream");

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

      const existing = await Purchase.findOne({
      user: userId,
      "courses.course": { $all: courseId },
      "payment.status": "Pending",
    });


        if (existing) {
            // from their side (even if no webhook was sent to you).
            if (existing.createdAt < fifteenMinutesAgo) {
                console.log(`Found stale pending purchase (orderId: ${existing.payment.razorpayOrderId}), creating new one.`);
                // We'll proceed to create a new order below.
                // You might also want to mark the old one as "Abandoned" or "Expired" here.
                await Purchase.updateOne(
                    { _id: existing._id },
                    { $set: { "payment.status": "Abandoned", "payment.failureReason": "Payment attempt abandoned or expired" } }
                );
            } else {
                // Option B: Reuse the existing recent pending order.
                // This is ideal to prevent multiple Razorpay orders for the same purchase intent.
                // Send the existing Razorpay Order ID back to the client so they can try to pay for it again.
                return res.status(200).json({
                    message: "Reusing existing purchase (still pending)",
                    purchase: existing,
                    razorpayOrderId: existing.payment.razorpayOrderId, // Send this back for client to retry
                });
            }
        }
    const options = {
      amount: amount * 100,
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);
    const coursesArray = courseId.map((id) => ({ course: id }));

    const purchase = new Purchase({
      user: userId,
      courses: coursesArray,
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

    console.log(req.body, "body");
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

    if (generatedSignature !== razorpay_signature) {
      purchase.payment.status = "Failed";
      await purchase.save();
      return res.status(400).json({ error: "Payment verification failed" });
    }

    const paymentDetails = await fetchPaymentDetails(razorpay_payment_id);
    console.log(paymentDetails, 'details')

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

    await purchase.save();

    await Cart.updateOne(
      { user: purchase.user },
      {
        $pull: {
          courses: { course: { $in: purchase.courses.map((c) => c.course) } },
        },
      }
    );

    const userExist = await User.findById(purchase.user);

    const adminNotification = new Notification({
      recipientType: "Admin",
      message: `New course purchased by ${userExist.username} (${userExist.email})`,
      type: "Course Purchase",
    });

    await adminNotification.save();

    sendNotificationToAdmins("Course Purchase", {
      message: `New course purchased by ${userExist.username}`,
    });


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

const paymentStatus = async (req, res) => {
  console.log('trigger')
  try {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    console.log(secret, 'secret')
    const signature = req.headers["x-razorpay-signature"];
    const rawBody = req.body.toString("utf8");
    console.log(rawBody, 'rawww')

    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(rawBody)
      .digest("hex");

    if (expectedSignature !== signature) {
      return res.status(400).json({ error: "Invalid signature" });
    }

    const event = JSON.parse(rawBody);
    console.log(event, 'event')

    if (event.event === "payment.failed") {
      const payment = event.payload.payment.entity;
      console.log(payment,'payment')
      const orderId = payment.order_id;
      console.log(orderId,'id')
      const failureReason = payment.error_description;
 
      const updateResult = await Purchase.updateOne(
        { "payment.razorpayOrderId": orderId },
        {
          $set: {
            "payment.status": "Failed",
            "payment.razorpayPaymentId": payment.id,
            "payment.failureReason": failureReason,
          },
        }
      );


      console.log("📝 Update Result:", updateResult);

      if (updateResult.matchedCount === 0) {
        console.log("No matching purchase found for order:", orderId);
      } else if (updateResult.modifiedCount === 0) {
        console.log("Document matched but not modified.");
      } else {
        console.log("Purchase status updated successfully.");
      }
    }



    res.status(200).json({ success: true });
  }
  catch (error) {
    console.log(error.message)
    return res.status(500).json({ message: error.message })
  }
}

const getAllpayments = async (req, res) => {
  try {
    const payments = await Purchase.find({}).populate("user");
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
    const userId = req.user._id;
    console.log("Reeived userId:", userId);

    const payments = await Purchase.find({ user: userId }).populate(
      "courses.course"
    );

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

    const user = await User.findOne({ email: email, user_type: "offline" });

    if (!user) {
      return res
        .status(404)
        .json({ message: "User not found in the offline mode!" });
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
      status: "Completed",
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



const downloadPayments = async (req, res) => {
  try {
    const payments = await Purchase.find({})
      .populate("user", "username email")
      .populate("courses.course", "course_title");

    console.log(payments, "payyy");

    if (!payments.length) {
      return res.status(404).json({ message: "No payments found" });
    }

    const csvStream = fastCsv.format({ headers: true });

    const readableStream = new Readable({
      read() { },
    });

    res.setHeader("Content-Disposition", "attachment; filename=bookings.csv");
    res.setHeader("Content-Type", "text/csv");

    csvStream.pipe(res);

    payments.forEach((payment) => {
      payment.courses.forEach((courseItem) => {
        const paymentId =
          payment.bookingType === "Offline"
            ? payment.offline_payment?.transactionId || "N/A"
            : payment.payment?.razorpayOrderId || "N/A";

        const paymentStatus = payment.payment?.status || "N/A";

        csvStream.write({
          "Payment ID": paymentId,
          "User Name": payment.user?.username || "N/A",
          "User Email": payment.user?.email || "N/A",
          "Course Name": courseItem.course?.course_title || "N/A",
          "Payment Date": payment.paymentDate,
          "Payment Status": paymentStatus,
          "Payment Amount": payment.amount,
        });
      });
    });

    csvStream.end();
  } catch (error) {
    console.error("Error generating CSV:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = {
  createPayment,
  verifyPayment,
  getAllpayments,
  getPaymentHistory,
  offlineBookings,
  downloadPayments,
  paymentStatus
};
