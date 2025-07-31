const bcrypt = require("bcryptjs");
const User = require("../models/userModal");
const { OAuth2Client } = require("google-auth-library");
const Otp = require("../models/otpModel");
const generateUserToken = require("../authentication/generateUserToken");
const sendOTP = require("../helper/otpHelper");
const { upload } = require("../helper/s3Helper");
const { mongoose } = require("mongoose");
const { generateDeviceInfo } = require("../helper/deviceinfoHelper");
const Review = require("../models/reviewModel");
const Purchase = require("../models/purchaseModel");
const { sendNotificationToAdmins } = require("../connections/socketConnection");
const Notification = require("../models/notificationModel");
const Live = require("../models/liveModel");
const crypto = require("crypto");
const util = require("util");
const exec = util.promisify(require("child_process").exec);
const fs = require("fs");
const path = require("path");
const { S3Client, PutObjectCommand } = require("@aws-sdk/client-s3");
const os = require("os");
const Enquiry = require("../models/enquireyModel");
const UnverifiedUsers = require('../models/unverifiedUserModel')
const nodemailer = require("nodemailer");
const Alumni = require("../models/alumniModel");
const Cart = require("../models/cartModel");

const mailjet = require('node-mailjet').apiConnect(
  process.env.API_KEY,
  process.env.API_SECRET
);

const CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const client = new OAuth2Client(CLIENT_ID);


const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res
        .status(404)
        .json({ message: "User with this email doesn't exist" });
    }

    const otp = generateOTP();
    const otpExpiry = Date.now() + 600000;
    const hashedOTP = await bcrypt.hash(otp, 10);

    user.resetPasswordOTP = hashedOTP;
    user.resetPasswordExpiry = otpExpiry;
    await user.save();

    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
        <h2 style="color: #4CAF50;">Password Reset Request</h2>
        <p>You requested a password reset. Please use the following OTP to reset your password:</p>
        <h1 style="background: #f4f4f4; padding: 10px; text-align: center; border-radius: 5px;">${otp}</h1>
        <p>If you didn't request this, please ignore this email.</p>
        <p><strong>Note:</strong> This OTP will expire in 10 minutes.</p>
      </div>
    `;

    const request = mailjet.post("send", { version: "v3.1" }).request({
      Messages: [
        {
          From: {
            Email: process.env.FROM_EMAIL,  // Verified sender email in Mailjet
            Name: "Creepy Natural Care Academy",
          },
          To: [
            {
              Email: user.email,
              Name: user.name || "User",
            },
          ],
          Subject: "Password Reset OTP",
          TextPart: `You requested a password reset. Use this OTP: ${otp}. This OTP will expire in 10 minutes.`,
          HTMLPart: htmlContent,
        },
      ],
    });

    await request;

    return res.status(200).json({
      message: "OTP sent to your email",
      success: true,
      email: user.email,
    });
  } catch (error) {
    console.error("Forgot password error:", error.response ? error.response.body : error);
    return res.status(500).json({ message: "Error processing your request" });
  }
};

const verifyOTPAndResetPassword = async (req, res) => {
  try {
    const { email, otp, password, confirmPassword } = req.body;

    if (!email || !otp || !password || !confirmPassword) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ message: "Passwords do not match" });
    }

    const user = await User.findOne({
      email,
      resetPasswordExpiry: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid email or expired OTP" });
    }

    const isValidOTP = await bcrypt.compare(otp, user.resetPasswordOTP);
    if (!isValidOTP) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    user.password = hashedPassword;
    user.resetPasswordOTP = undefined;
    user.resetPasswordExpiry = undefined;
    await user.save();

    return res.status(200).json({
      message: "Password reset successful",
      success: true,
    });
  } catch (error) {
    console.error("Reset password error:", error);
    return res.status(500).json({ message: "Error processing your request" });
  }
};

const userRegister = async (req, res) => {
  try {
    console.log('hello')
    const { username, email, mobile, password, confirmPassword } = req.body;

    if (!username || !email || !mobile || !password || !confirmPassword) {
      return res.status(400).json({ message: "All fields are required!" });
    }


    const existingUser = await User.findOne({ email });
    console.log(existingUser, 'user')
    if (existingUser) {
      return res.status(400).json({ message: "Email already in use!" });
    }

    const existingUserWithPhone = await User.findOne({ mobile })
    if (existingUserWithPhone) {
      return res.status(400).json({ message: "user already exists with this phone number!" })
    }

    // const existingPending = await UnverifiedUsers.findOne({ email });
    // if (existingPending) {
    //   console.log('heyy')
    //   await UnverifiedUsers.deleteOne({ email });
    // }
    // console.log(existingPending, 'pending')

    const hashedPassword = await bcrypt.hash(password, 10);
    // const otp = `${Math.floor(1000 + Math.random() * 9000)}`;
    // const hashedOtp = await bcrypt.hash(otp, 10);

    const newUser = new User({
      username,
      email,
      mobile,
      password: hashedPassword,
      is_verified: true,
    });

    await newUser.save();

    await Cart.create({ user: newUser._id, courses: [] });

    // await newPending.save();
    // await sendOTP(email, otp);

    const token = generateUserToken(res, newUser._id);
    const userData = await User.findById(newUser._id).select("-password").lean();

    const adminNotification = new Notification({
      recipientType: "Admin",
      message: `New user registered, ${userData.username} (${userData.email})`,
      type: "new_user",
    });
    await adminNotification.save();

    sendNotificationToAdmins({
      message: `New user registered: ${userData.username}`,
      type: "new_user",
    });

    return res.status(201).json({
      message: "User verified and registered successfully!",
      user: userData,
      token,
    });
  } catch (error) {
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};


const userLogin = async (req, res) => {
  try {
    const { email, password, forceLogin } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const userExist = await User.findOne({ email });

    if (!userExist) {
      return res.status(402).json({ message: "User doesn't exist" });
    }

    if (userExist.is_blocked) {
      return res.status(400).json({ message: "Account Blocked!, Please Contact the Support." })
    }

    if (userExist.isGoogle === true) {
      if (userExist.password === undefined) {
        return res.status(402).json({ message: "you authenticated via google signin,Please create a strong password for this email or else reset password if you forget the password!" })
      }
    }

    if (userExist.is_blocked) {
      return res.status(403).json({ message: "Your account is blocked" });
    }

    const passwordMatch = await bcrypt.compare(password, userExist.password);

    if (!passwordMatch) {
      return res.status(400).json({ message: "Incorrect password" });
    }



    const deviceInfo = generateDeviceInfo(req);
    console.log(deviceInfo, "info");
    console.log(userExist.activeDevice.browserFingerprint, "device");

    const hasActiveDevice =
      userExist.activeDevice &&
      userExist.activeDevice.browserFingerprint &&
      userExist.activeDevice.ipAddress;

    console.log(hasActiveDevice, "dev");

    if (hasActiveDevice && !forceLogin) {
      if (
        userExist.activeDevice.deviceId !== deviceInfo.deviceId ||
        userExist.activeDevice.browserFingerprint !==
        deviceInfo.browserFingerprint ||
        userExist.activeDevice.ipAddress !== deviceInfo.ipAddress
      ) {
        console.log("hello");
        return res.status(403).json({
          message:
            "You are already logged in on another device,Please logout from that device!!",
          requiresForceLogin: true,
          activeDevice: {
            ipAddress: userExist.activeDevice.ipAddress,
            lastLogin: userExist.activeDevice.lastLogin,
          },
        });
      }
    }

    userExist.activeDevice = {
      deviceId: deviceInfo.deviceId,
      ipAddress: deviceInfo.ipAddress,
      browserFingerprint: deviceInfo.browserFingerprint,
      lastLogin: new Date(),
    };

    await userExist.save();

    const token = generateUserToken(res, userExist._id);

    return res.status(200).json({
      user: userExist,
      message: "User logged in successfully",
      token,
    });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ message: error.message });
  }
};

const googleLogin = async (req, res) => {
  try {
    const { code } = req.body;
    if (!code) {
      return res
        .status(400)
        .json({ message: "Authorization code is required" });
    }

    const client = new OAuth2Client(
      CLIENT_ID,
      CLIENT_SECRET,
      process.env.FRONTEND_URL
    );

    console.log(client, "client");
    const { tokens } = await client.getToken(code);
    const idToken = tokens.id_token;

    if (!idToken) {
      return res.status(400).json({ message: "Failed to retrieve ID Token" });
    }

    const ticket = await client.verifyIdToken({
      idToken: idToken,
      audience: CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const googleId = payload.sub;
    const email = payload.email;
    const name = payload.name;
    const profileImage = payload.picture;

    let user = await User.findOne({ $or: [{ googleId }, { email }] });

    if (user) {
      if (user.is_blocked) {
        return res.status(401).json({ message: "Your account is blocked" });
      }
    } else {
      user = new User({
        username: name,
        email,
        profileImage,
        role: "user",
        user_type: "online",
        is_verified: true,
        googleId,
        isGoogle: true
      });

      await user.save();
    }

    user.activeDevice = {
      deviceId: req.headers["user-agent"], // Using user-agent as deviceId
      ipAddress: req.ip,
      browserFingerprint: req.headers["sec-ch-ua"], // Optional fingerprinting
      lastLogin: new Date(),
    };
    await user.save();
    const generatedToken = generateUserToken(res, user._id);

    return res.status(200).json({
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        profileImage: user.profileImage,
        role: user.role,
        user_type: user.user_type,
        is_verified: user.is_verified,
      },
      token: generatedToken,
    });
  } catch (error) {
    console.error("Google Login Error:", error.message);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

const sendOTPVerificationEmail = async ({ id, email }, res) => {
  try {
    const otp = `${Math.floor(1000 + Math.random() * 9000)}`;
    const userId = id;

    const saltRounds = 10;
    const hashedOtp = await bcrypt.hash(otp, saltRounds);

    const newOtpModel = new Otp({
      _id: userId,
      otp: hashedOtp,
      createdAt: Date.now(),
      expiresAt: Date.now() + 3600000,
    });

    await newOtpModel.save();

    await sendOTP(email, otp);
  } catch (error) {
    if (error) {
      res.status(500).json({ message: error.message });
      return;
    } else {
      res.status(500).json({ message: "An unknown error occurred" });
      return;
    }
  }
};

const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ message: "Email and OTP are required" });
    }

    const unverifiedUser = await UnverifiedUsers.findOne({ email });
    if (!unverifiedUser) {
      return res.status(404).json({ message: "Pending registration not found" });
    }

    if (unverifiedUser.expiresAt < Date.now() + 5 * 60 * 1000) {
      await UnverifiedUsers.deleteOne({ email });
      return res.status(400).json({ message: "OTP expired, please register again" });
    }

    const isOtpValid = await bcrypt.compare(otp, unverifiedUser.otp);
    if (!isOtpValid) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    const { username, mobile, password } = unverifiedUser;
    const newUser = new User({
      username,
      email,
      mobile,
      password,
      is_verified: true,
    });

    await newUser.save();

    await Cart.create({ user: newUser._id, courses: [] });
    await UnverifiedUsers.deleteOne({ email });

    const token = generateUserToken(res, newUser._id);
    const userData = await User.findById(newUser._id).select("-password").lean();

    const adminNotification = new Notification({
      recipientType: "Admin",
      message: `New user registered, ${userData.username} (${userData.email})`,
      type: "new_user",
    });
    await adminNotification.save();

    sendNotificationToAdmins({
      message: `New user registered: ${userData.username}`,
      type: "new_user",
    });

    return res.status(201).json({
      message: "User verified and registered successfully!",
      user: userData,
      token,
    });
  } catch (error) {
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};


const userLogout = async (req, res) => {
  try {
    const userId = req?.user?._id;
    console.log(userId, "id");

    if (!userId) {
      return res.status(401).json({ message: "User not authenticated" });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.activeDevice = {};
    await user.save();

    res.cookie("jwt", "", {
      httpOnly: true,
      expires: new Date(0),
    });

    return res.status(200).json({ message: "User logged out successfully" });
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ message: error.message });
  }
};

const getProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    console.log("Reeived userId:", userId);

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "user not found!" });
    }

    return res.status(200).json({ user });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ message: error.message });
  }
};

const updateProfile = async (req, res) => {
  try {
    upload(req, res, async (err) => {
      if (err) {
        console.error(err);
        return res
          .status(500)
          .json({ message: "Error uploading files: " + err.message });
      }

      console.log(req.files, "file");

      const userId = req.user._id;

      const user = await User.findById({ _id: userId });

      if (!user) {
        return res.status(404).json({ message: "user not found!" });
      }

      if (req.files) {
        user.profileImage =
          req.files?.profileImage?.[0]?.location || user.profileImage;
      }
      console.log(req.body);
      user.username = req.body.username || user.username;
      user.mobile = req.body.phoneno || user.mobile;
      user.city = req.body.city || user.city;
      user.address = req.body.address || user.address;
      user.state = req.body.state || user.state;
      user.Institution = req.body.Institution || user.Institution;
      user.company = req.body.company || user.company;
      user.startDate = req.body.date || user.date;
      user.endDate = req.body.endDate || user.endDate;
      user.startDate = req.body.startDate || user.startDate;
      user.designation = req.body.designation || user.designation;

      await user.save();

      return res
        .status(200)
        .json({ message: "profile updated successfully!", user });
    });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ message: error.message });
  }
};

const postReview = async (req, res) => {
  try {
    const userId = req.user._id;
    console.log(userId);

    const { courseId } = req.params;

    const { rating, review } = req.body;

    if (!rating || !review) {
      return res.status(400).json({ message: "missing required fields!" });
    }

    const purchase = await Purchase.findOne({
      user: userId,
      "courses.course": courseId,
    });
    console.log(purchase, "purchase");
    if (!purchase) {
      return res.status(404).json({
        message: "You havent purchased our course,Please purchase any course!",
      });
    }

    const existingReview = await Review.findOne({
      user: userId,
      "courses.course": courseId,
    });

    if (existingReview) {
      return res
        .status(400)
        .json({ message: "you have already submitted your review!" });
    }

    const reviewDoc = new Review({
      user: userId,
      course: courseId,
      rating: rating,
      review: review,
    });

    await reviewDoc.save();

    const user = await User.findById({ _id: userId });

    const adminNotification = new Notification({
      recipientType: "Admin",
      message: `Review added by, ${user.username}`,
      type: "new_user",
    });

    await adminNotification.save();

    sendNotificationToAdmins("new_review", {
      message: `New review added by ${user.username}`,
    });

    return res.status(200).json({ reviewDoc });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ message: error.message });
  }
};

const getReview = async (req, res) => {
  try {
    const userId = req.user._id;
    const { courseId } = req.params;
    const review = await Review.findOne({ user: userId, course: courseId })
      .populate("user")
      .populate("course");

    return res.status(200).json({ review });
  } catch (error) {
    console.log(error.message);
    return res.status(200).json({ message: error.message });
  }
};

const getAllReviews = async (req, res) => {
  try {
    const review = await Review.find({ reviewedByAdmin: true }).populate("user").populate("course");

    return res.status(200).json({ review });
  } catch (error) {
    console.log(error.message);
    return res.status(200).json({ message: error.message });
  }
};

const liveSession = async (req, res) => {
  try {

    const latestLive = await Live.findOne().sort({ createdAt: -1 });

    if (!latestLive) {
      return res.status(404).json({ message: "No live session available." });
    }

    let videoId = null;
    const videoUrl = latestLive.live_video_url;

    if (videoUrl.includes("youtu.be/")) {
      videoId = videoUrl.split("youtu.be/")[1].split("?")[0];
    } else if (videoUrl.includes("youtube.com/watch")) {
      const urlParams = new URL(videoUrl);
      videoId = urlParams.searchParams.get("v");
    }

    let thumbnailUrl = null;
    if (videoId) {
      thumbnailUrl = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;

      if (!latestLive.thumbnail_url) {
        latestLive.thumbnail_url = thumbnailUrl;
        await latestLive.save();
      }
    }
    res.json({
      live_video_url: `/api/users/secure-stream`,

      thumbnail_url: latestLive.thumbnail_url || thumbnailUrl || null,
    });
  } catch (error) {
    console.error("Error generating live session token:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const getLiveLink = async (req, res) => {
  try {
    const latestLive = await Live.findOne().sort({ createdAt: -1 });

    const videoUrl = latestLive.live_video_url;
    if (!videoUrl) {
      return res.status(403).json({ message: "Expired or invalid link." });
    }

    return res.json({ videoUrl });
  } catch (error) {
    console.error("Error validating live session token:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const getUsers = async (req, res) => {
  try {
    const users = await User.find(); // Fetch all users
    res.status(200).json(users); // Return users array
  } catch (error) {
    res.status(500).json({ message: "Error fetching users", error });
  }
};

const sendMessage = async (req, res) => {
  const { name, email, message, subject, phoneno } = req.body;

  if (!name || !email || !message || !subject || !phoneno) {
    return res.status(400).json({ error: "All fields are required" });
  }

  try {
    const request = mailjet.post("send", { version: "v3.1" }).request({
      Messages: [
        {
          From: {
            Email: process.env.FROM_EMAIL,
            Name: "Creepy Natural Care Academy",
          },
          To: [
            {
              Email: process.env.FROM_EMAIL,
              Name: "Creepy Natural Care Academy",
            },
          ],
          Subject: `New Contact Form Submission from ${name}`,
          TextPart: `Name: ${name}\nEmail: ${email}\nPhone: ${phoneno}\nSubject: ${subject}\nMessage:\n${message}`,
          HTMLPart: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
              <h2 style="color: #4CAF50;">New Contact Form Submission</h2>
              <p><strong>Name:</strong> ${name}</p>
              <p><strong>Email:</strong> ${email}</p>
              <p><strong>Phone:</strong> ${phoneno}</p>
              <p><strong>Subject:</strong> ${subject}</p>
              <p><strong>Message:</strong></p>
              <p style="background: #f9f9f9; padding: 10px; border-radius: 4px;">${message}</p>
              <hr />
              <p style="font-size: 12px; color: #888;">This message was sent from your website contact form.</p>
            </div>
          `,
          ReplyTo: {
            Email: email,
            Name: name,
          },
        },
      ],
    });

    await request;

    const newEnquiry = new Enquiry({
      name,
      email,
      message,
      subject,
      phoneno,
    });

    await newEnquiry.save();

    const adminNotification = new Notification({
      recipientType: "Admin",
      message: `New Enquiry, ${name} (${email})`,
      type: "enquiry",
    });
    await adminNotification.save();


    res.status(200).json({ message: "Message sent successfully!" });
  } catch (error) {
    console.error("Error sending email:", error.response ? error.response.body : error);
    res.status(500).json({ error: "Failed to send message" });
  }
};


const getCertificate = async (req, res) => {
  try {
    const userId = req.user._id;

    const user = await User.findById(userId)
      .populate("certificates.courseId", "course_title")
      .select("certificates");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({ certificates: user.certificates });
  } catch (error) {
    console.error("Error fetching certificates:", error);
    res.status(500).json({ message: "Error fetching certificates" });
  }
};

const getNotifications = async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found!" });
    }

    const notifications = await Notification.find({
      recipientType: "User",
      createdAt: { $gte: user.createdAt },
    })
      .populate("recipient", "name")
      .sort({ createdAt: -1 });

    const totalNotifications = await Notification.countDocuments({
      recipientType: "Admin",
    });

    if (!notifications.length) {
      return res.status(404).json({ message: "No notifications found!" });
    }

    return res.status(200).json({
      total: totalNotifications,
      notifications,
    });
  } catch (error) {
    console.error("Error fetching notifications:", error.message);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};


const markRead = async (req, res) => {
  try {
    const { id } = req.params;

    const notification = await Notification.findByIdAndUpdate(
      id,
      { isRead: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }

    res.json({ success: true, notification });
  } catch (error) {
    console.log(error.message)
    return res.status(500).json({ message: error.message })
  }
}

const getAllAlumni = async (req, res) => {
  try {
    const alumni = await Alumni.find({})
    return res.status(200).json({ alumni })
  }
  catch (error) {
    console.log(error.message)
    return res.status(500).json({ message: error.message })
  }
}

const deleteProfileImage = async (req, res) => {
  try {
    const userId = req.user._id;
    const { profileImageUrl } = req.body;
    const user = await User.findById(userId)
    if (!user) {
      return res.status(404).json({ message: "user not found!!" })
    }

    await User.findByIdAndUpdate(
      userId,
      { $unset: { profileImage: "" } }
    );

    try {
      await deleteFileFromStorage(profileImageUrl);
    } catch (storageError) {
      console.error('Failed to delete attachment from storage:', storageError);
    }

    return res.status(200).json({
      message: "Profile image deleted successfully",
      success: true
    });

  }
  catch (error) {
    console.log(error.message)
    return res.status(500).json({ message: error.message })
  }
}



module.exports = {
  userRegister,
  userLogin,
  verifyOtp,
  userLogout,
  getProfile,
  updateProfile,
  postReview,
  getReview,
  getAllReviews,
  liveSession,
  getLiveLink,
  getUsers,
  sendMessage,
  getCertificate,
  getNotifications,
  googleLogin,
  forgotPassword,
  verifyOTPAndResetPassword,
  markRead,
  getAllAlumni,
  deleteProfileImage
};
