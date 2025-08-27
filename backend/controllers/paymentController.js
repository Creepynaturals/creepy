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

    const options = {
      amount: amount * 100,
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
      payment_capture: 1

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
      course_type:'course'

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

const paymentStatus = async (req, res) => {
  console.log('Webhook triggered');
  try {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    const signature = req.headers["x-razorpay-signature"];
    const rawBody = req.body.toString("utf8");

    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(rawBody)
      .digest("hex");

    if (expectedSignature !== signature) {
      return res.status(400).json({ error: "Invalid signature" });
    }

    const event = JSON.parse(rawBody);
    console.log('Webhook event:', event.event, 'at', new Date().toISOString());

    const eventTime = event.created_at * 1000;
    const currentTime = Date.now();
    const timeDifference = currentTime - eventTime;
    const maxAllowedDelay = 10 * 60 * 1000;

    if (timeDifference > maxAllowedDelay) {
      console.log(`Ignoring old webhook event. Event time: ${new Date(eventTime).toISOString()}, Current time: ${new Date(currentTime).toISOString()}`);
      return res.status(200).json({ success: true, message: "Old event ignored" });
    }

    if (event.event === "payment.failed") {
      const payment = event.payload.payment.entity;
      const orderId = payment.order_id;
      const failureReason = payment.error_description;

      console.log(`Processing payment failure for order: ${orderId}`);

      const existingPurchase = await Purchase.findOne({
        "payment.razorpayOrderId": orderId
      });

      if (!existingPurchase) {
        console.log(`No purchase found for order: ${orderId}`);
        return res.status(200).json({ success: true, message: "Purchase not found" });
      }

      if (existingPurchase.payment.status === "Failed") {
        console.log(`Payment failure already processed for order: ${orderId}`);
        return res.status(200).json({ success: true, message: "Already processed" });
      }

      const updateResult = await Purchase.updateOne(
        {
          "payment.razorpayOrderId": orderId,
          "payment.status": { $ne: "Failed" }
        },
        {
          $set: {
            "payment.status": "Failed",
            "payment.razorpayPaymentId": payment.id,
            "payment.failureReason": failureReason,
            "payment.updatedAt": new Date()
          },
        }
      );

      console.log("Update Result:", updateResult);

      if (updateResult.matchedCount === 0) {
        console.log("No matching purchase found or already processed");
      } else {
        console.log("Purchase status updated successfully to Failed");
      }
    }

    else if (event.event === "payment.captured") {
      const payment = event.payload.payment.entity;
      const orderId = payment.order_id;

      console.log(`Processing payment success for order: ${orderId}`);

      const updateResult = await Purchase.updateOne(
        {
          "payment.razorpayOrderId": orderId,
          "payment.status": "Pending"
        },
        {
          $set: {
            "payment.status": "Completed",
            "payment.razorpayPaymentId": payment.id,
            "payment.updatedAt": new Date()
          },
        }
      );

      console.log("Payment success update result:", updateResult);
    }

    else if (eventType === "refund.created" || eventType === "payment.refunded") {
      const updateResult = await Purchase.updateOne(
        { "payment.razorpayOrderId": orderId },
        {
          $set: {
            "payment.status": "Refunded",
            "payment.updatedAt": new Date(),
          },
        }
      );

      console.log("Refund update result:", updateResult);
    }

    else {
      console.log("Unhandled webhook event type:", eventType);
    }


    res.status(200).json({ success: true });
  }
  catch (error) {
    console.error('Webhook error:', error.message);
    return res.status(500).json({ message: error.message });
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

const checkPayment = async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId)
    if (!user) {
      return res.status(404).json({ message: "user not found!!" })
    }

    const payment = await Purchase.findOne({ user: userId, isPaid: true })

    return res.status(200).json({ payment })
  }
  catch (error) {
    console.log(error.message)
    return res.status(500).json({ message: error.message })
  }
}

const changePendingStatus = async (req, res) => {
  try {
    const { userEmail } = req.params;
    const { action, razorpayOrderId } = req.body;
    if (!razorpayOrderId || !action) {
      return res.status(400).json({ message: "missing order id or razorpayOrderId" })
    }

    const user = await User.findOne({ email: userEmail });
    if (!user) {
      return res.status(404).json({ message: 'User not found!' });
    }

    let purchase;
    if (razorpayOrderId) {
      console.log('hello')
      purchase = await Purchase.findOne({
        user: user._id,
        "payment.razorpayOrderId": razorpayOrderId,
        "payment.status": "Pending"
      });
      console.log(purchase, 'purchase-payment')
    } else {
      purchase = await Purchase.findOne({
        user: user._id,
        "payment.status": "Pending"
      }).sort({ createdAt: -1 });
    }

    if (!purchase) {
      return res.status(404).json({ message: 'No pending payment found for this user!' });
    }

    const orderDetails = await razorpay.orders.fetch(purchase.payment.razorpayOrderId);
    console.log(orderDetails, 'details')

    let capturedPayment = null;
    let paymentUpdateData = {};

    if (orderDetails) {
      if (action === 'complete') {
        if (orderDetails.status === 'paid') {
          const validUntil = new Date();
          validUntil.setDate(validUntil.getDate() + 30);

          purchase.courses = purchase.courses.map((course) => ({
            ...course,
            validUntil,
          }));

          purchase.payment.status = "Completed";
          purchase.payment.razorpayPaymentId = razorpayOrderId;
          purchase.payment.razorpaySignature = "admin-verified";
          purchase.isPaid = true;
          purchase.adminVerified = true;
          purchase.adminVerifiedBy = 'admin'
          purchase.adminVerifiedAt = new Date();

          await purchase.save();

          await Cart.updateOne(
            { user: purchase.user },
            {
              $pull: {
                courses: { course: { $in: purchase.courses.map((c) => c.course) } },
              },
            }
          );

          const userNotification = new Notification({
            recipient: purchase.user,
            recipientType: "User",
            message: `Your payment has been verified and course access has been granted.`,
            type: "new_course",
          });
          await userNotification.save();

          return res.status(200).json({
            success: true,
            message: 'Payment status updated to completed successfully!',
            data: {
              purchaseId: purchase._id,
              razorpayOrderId: purchase.payment.razorpayOrderId,
              razorpayPaymentId: razorpayOrderId,
              amount: orderDetails.amount / 100,
              capturedAt: new Date(orderDetails.created_at * 1000)
            }
          });

        } else {
          return res.status(400).json({
            success: false,
            message: 'No captured payment found for this order. Payment may not have been completed.',
            data: {
              orderStatus: orderDetails.status,
              orderAmount: orderDetails.amount / 100,
              amountPaid: orderDetails.amount_paid / 100,
              amountDue: orderDetails.amount_due / 100
            }
          });
        }

      } else if (action === 'fail') {
        purchase.payment.status = "Failed";
        purchase.adminVerified = true;
        purchase.adminVerifiedBy = 'admin';
        purchase.adminVerifiedAt = new Date();

        await purchase.save();

        return res.status(200).json({
          success: true,
          message: 'Payment status updated to failed.',
          data: {
            purchaseId: purchase._id,
            razorpayOrderId: purchase.payment.razorpayOrderId,
            orderStatus: orderDetails.status
          }
        });

      } else {
        return res.status(400).json({ message: 'no actual payment have been done.try to make payment on this course!' });
      }
    }


  } catch (error) {
    console.log('Error in changePendingStatus:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

const createWorkshopPayment = async (req, res) => {
  try {
    const { courseId, amount, currency, guestDetails } = req.body;

    if (!courseId || !amount) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    if (!guestDetails?.email) {
      return res.status(400).json({
        error: "Guest details are required for workshop booking"
      });
    }


    const options = {
      amount: amount * 100,
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
      payment_capture: 1
    };

    const order = await razorpay.orders.create(options);
    const coursesArray = Array.isArray(courseId)
      ? courseId.map((id) => ({ course: id }))
      : [{ course: courseId }];


    const purchase = new Purchase({
      user: req.user ? req.user._id : null,
      courses: coursesArray,
      bookingType: "Online",
      amount,
      currency,
      guestDetails: !req.user ? guestDetails : null,
      payment: {
        razorpayOrderId: order.id,
        status: "Pending",
      },
      course_type: 'workshop'
    });

    await purchase.save();

    res.status(200).json({
      message: "Payment order created successfully!",
      purchase,
      purchaseId: purchase._id
    });

  } catch (error) {
    console.log("Error creating payment:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

const verifyWorkshopPayment = async (req, res) => {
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

module.exports = {
  createPayment,
  verifyPayment,
  getAllpayments,
  getPaymentHistory,
  offlineBookings,
  downloadPayments,
  paymentStatus,
  checkPayment,
  changePendingStatus,
  createWorkshopPayment,
  verifyWorkshopPayment

};
