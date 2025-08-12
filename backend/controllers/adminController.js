const Admin = require("../models/adminModel");
const Review = require("../models/reviewModel");
const generateAdminToken = require("../authentication/generateAdminToken");
const User = require("../models/userModal");
const CourseProgress = require("../models/progressModel");
const bcrypt = require("bcryptjs");
const { upload, deleteFileFromStorage } = require("../helper/s3Helper");
const Otp = require("../models/otpModel");
const sendOTP = require("../helper/otpHelper");
const mongoose = require("mongoose");
const Live = require("../models/liveModel");
const CourseAccess = require("../models/accessModel");
const Enquiry = require("../models/enquireyModel");
const Course = require("../models/courseModel");
const Notification = require("../models/notificationModel");
const Alumni = require('../models/alumniModel')

const mailjet = require('node-mailjet').apiConnect(
  process.env.API_KEY,
  process.env.API_SECRET
);

const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};


const adminLogin = async (req, res) => {
  try {
    const { email, passkey } = req.body;

    if (!email || !passkey) {
      return res.status(400).json({ message: "Missing required fields!" });
    }

    const admin = await Admin.findOne({ email });
    console.log(admin, "admin");

    if (admin) {
      const validPasskey = await bcrypt.compare(passkey, admin.passkey);

      if (!validPasskey) {
        return res.status(400).json({ message: "Invalid passkey" });
      }

      admin.lastLogin = new Date();
      await admin.save();

      console.log(admin._id, "id");

      const token = generateAdminToken(res, admin._id);
      console.log(token, "tok");

      return res.status(200).json({
        admin,
        message: "Admin logged in successfully",
        token,
      });
    } else {
      if (
        email !== process.env.ADMIN_EMAIL ||
        passkey !== process.env.ADMIN_PASSKEY
      ) {
        return res
          .status(401)
          .json({ message: "Unauthorized, Invalid credentials" });
      }

      console.log("hey");

      const hashedPasskey = await bcrypt.hash(passkey, 10);

      const newAdmin = new Admin({
        email: email,
        passkey: hashedPasskey,
        lastLogin: new Date(),
      });

      await newAdmin.save();

      const token = generateAdminToken(res, newAdmin._id);
      console.log(token, "token");

      return res.status(200).json({
        admin: newAdmin,
        message: "New admin created and logged in successfully",
        token,
      });
    }
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ message: error.message });
  }
};

const updateAdminPassword = async (req, res) => {
  try {
    upload(req, res, async (err) => {
      if (err) {
        console.error(err);
        return res
          .status(500)
          .json({ message: "Error uploading files: " + err.message });
      }
      const { oldPassword, newPassword, name } = req.body;
      const adminId = req.admin.id;

      const admin = await Admin.findById(adminId);
      if (!admin) {
        return res.status(404).json({ message: "Admin not found" });
      }

      if (oldPassword || newPassword) {
        if (!oldPassword || !newPassword) {
          return res.status(400).json({ message: "Both old and new passwords are required" });
        }

        const isValid = await bcrypt.compare(oldPassword, admin.passkey);
        if (!isValid) {
          return res.status(400).json({ message: "Current password is incorrect" });
        }

        const hashedNewPasskey = await bcrypt.hash(newPassword, 10);
        admin.passkey = hashedNewPasskey;
      }

      if (req.files?.profileImage?.[0]?.location) {
        admin.profileImage = req.files.profileImage[0].location;
      }

      if (name) {
        admin.name = name;
      }

      await admin.save();

      return res.status(200).json({ message: "Profile updated successfully !" });
    })
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const adminLogout = async (req, res) => {
  try {
    res.cookie("adminjwt", "", {
      httpOnly: true,
      expires: new Date(0),
    });
    return res.status(200).json({ message: "logout user" });
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ message: error.message });
  }
};

const getAllusers = async (req, res) => {
  try {
    const users = await User.find({}).sort({ createdAt: -1 });
    if (!users) {
      return res.status(400).json({ message: "users not found" });
    }
    return res.status(200).json({ users });
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ message: error.message });
  }
};

const getProfile = async (req, res) => {
  try {
    const { name } = req.query;
    const admin = await Admin.findOne({ name: name });

    if (!admin) {
      return res.status(404).json({ message: "Admin not found!" });
    }

    return res.status(200).json({ message: "profile updated!", admin });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ message: error.message });
  }
};


const deleteAdminImage = async (req, res) => {
  try {
    const adminId = req.admin._id;
    const { profileImageUrl } = req.body;
    const admin = await Admin.findById(adminId)
    if (!admin) {
      return res.status(404).json({ message: 'admin not found!!' })
    }

    await Admin.findByIdAndUpdate(
      adminId, {
      $unset: {
        profileImage: ""
      }
    })

    try {
      await deleteFileFromStorage(profileImageUrl)
    }
    catch (error) {
      console.log(error.message)
    }
    return res.status(200).json({
      message: "Profile image deleted successfully",
      success: true
    });
  }
  catch (error) {
    console.log(error.message)
  }
}

const getAllReviews = async (req, res) => {
  try {
    const review = await Review.find({}).sort({ createdAt: -1 })
      .populate("user")
      .populate({
        path: "course",
        populate: { path: "category" },
      });

    return res.status(200).json({ review });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ message: error.message });
  }
};

const replyReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { adminReply } = req.body;

    if (!reviewId) {
      return res.status(400).json({ message: "missing required fields!" });
    }

    const review = await Review.findById({ _id: reviewId });

    if (!review) {
      return res.status(404).json({ message: "review not found!" });
    }

    if (review.adminReply) {
      return res.status(400).json({ message: "you already added an reply!!" });
    }

    review.adminReply = adminReply;
    await review.save();

    return res.status(200).json({
      message: "Reply added successfully!",
      review,
    });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ message: error.message });
  }
};

const grantAccess = async (req, res) => {
  try {
    const { userId, courseId, lessonIds, accessType, duration } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.user_type !== "offline") {
      return res.status(400).json({ message: "User is already online" });
    }

    let grantedLessons = lessonIds.map((lessonId) => ({
      lessonId,
      accessExpiresAt:
        accessType === "Temporary"
          ? new Date(Date.now() + duration * 24 * 60 * 60 * 1000)
          : null,
    }));

    let accessRecord = await CourseAccess.findOne({
      user: userId,
      course: courseId,
    });

    if (accessRecord) {
      accessRecord.accessType = accessType;

      const existingLessonIds = new Set(accessRecord.grantedLessons.map(lesson => lesson.lessonId.toString()));

      grantedLessons.forEach((lesson) => {
        if (!existingLessonIds.has(lesson.lessonId.toString())) {
          accessRecord.grantedLessons.push(lesson);
        }
      });

    } else {
      accessRecord = new CourseAccess({
        user: userId,
        course: courseId,
        accessType,
        grantedLessons,
      });
    }


    await accessRecord.save();

    return res
      .status(200)
      .json({ message: "Access granted successfully", accessRecord });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

const getGrantedLessons = async (req, res) => {
  try {
    const { userId, courseId } = req.query;

    if (!userId || !courseId) {
      return res.status(400).json({
        message: "Both userId and courseId are required",
      });
    }

    const accessRecord = await CourseAccess.findOne({
      user: userId,
      course: courseId,
    })
      .populate("user", "name email")
      .populate("course");

    if (!accessRecord) {
      return res.status(404).json({
        message: "No access record found for this user and course",
      });
    }

    const currentDate = new Date();
    const expiredLessons = accessRecord.grantedLessons.filter(
      (lesson) =>
        lesson.accessExpiresAt && new Date(lesson.accessExpiresAt) < currentDate
    );

    return res.status(200).json({
      success: true,
      accessRecord,
      hasExpiredLessons: expiredLessons.length > 0,
      expiredLessonsCount: expiredLessons.length,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

const switchToOnline = async (req, res) => {
  try {
    const { userId } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.user_type === "online") {
      return res.status(400).json({ message: "User is already online" });
    }

    user.user_type = "online";
    await user.save();

    await CourseAccess.deleteMany({ user: userId });

    return res
      .status(200)
      .json({ message: "User successfully switched to online mode" });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

const getCompletedUsers = async (req, res) => {
  try {
    const users = await CourseProgress.aggregate([
      {
        $match: { status: "Completed" },
      },
      {
        $lookup: {
          from: "users",
          localField: "user",
          foreignField: "_id",
          as: "userDetails",
        },
      },
      {
        $unwind: "$userDetails",
      },
      {
        $project: {
          _id: 0,
          userId: "$userDetails._id",
          username: "$userDetails.username",
          email: "$userDetails.email",
          course: 1,
          completedLessons: 1,
          status: 1,
        },
      },
    ]);

    if (!users.length) {
      return res
        .status(404)
        .json({ message: "No users found with completed courses." });
    }

    return res.status(200).json({ users });
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

const addOfflineUser = async (req, res) => {
  try {
    const adminId = req.admin._id;
    const { username, email, mobile, password, confirmPassword } = req.body;

    if (!username || !email || !mobile || !password || !confirmPassword) {
      return res.status(400).json({ message: "All fields are required!" });
    }

    if (username.length < 3) {
      return res
        .status(400)
        .json({ message: "Username must be at least 3 characters long!" });
    }

    if (!/^[0-9]{10}$/.test(mobile)) {
      return res
        .status(400)
        .json({ message: "Enter a valid 10-digit mobile number!" });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters long!" });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ message: "Passwords do not match!" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already in use!" });
    }
    const hashedPassword = await bcrypt.hash(password, 10);

    if (adminId) {
      const newUser = new User({
        username,
        email,
        mobile,
        password: hashedPassword,
        user_type: "offline",
      });

      await newUser.save();

      // await sendOTPVerificationEmail({ id: newUser._id, email: newUser.email }, res);

      const userData = await User.findById(newUser._id)
        .select("-password")
        .lean();

      return res.status(201).json({
        message: "User registered successfully!",
        user: userData,
      });
    }
  } catch (error) {
    res.status(500).json({ message: "Server Error", error: error.message });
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
    console.log(req.body);

    if (!email || !otp) {
      res.status(400).json({ message: "Email and OTP are required" });
      return;
    }

    const user = await User.findOne({ email });
    if (!user) {
      res.status(404).json({ message: "User record not found" });
      return;
    }

    const userId = new mongoose.Types.ObjectId(user._id); // Get the user's ObjectId
    console.log(userId);
    const OtpVerifyRecord = await Otp.findOne({ _id: userId });

    if (!OtpVerifyRecord) {
      res.status(404).json({
        message: "OTP record doesn't exist or has already been verified",
      });
      return;
    }

    const { expiresAt, otp: hashedOtp } = OtpVerifyRecord;

    if (expiresAt.getTime() < Date.now()) {
      await Otp.deleteMany({ userId });
      res
        .status(400)
        .json({ message: "Code has expired, please request again" });
      return;
    }

    const validOtp = await bcrypt.compare(otp, hashedOtp);

    if (!validOtp) {
      res.status(400).json({
        message: "The provided code is invalid. Please check your inbox",
      });
      return;
    }
    await User.updateOne({ _id: userId }, { $set: { is_verified: true } });
    await Otp.deleteMany({ userId });

    res.status(200).json({ user, status: "verified" });
  } catch (error) {
    res.status(500).json({
      status: "Failed",
      message: error ? error.message : "An unknown error occurred",
    });
  }
};

const manageUsers = async (req, res) => {
  try {
    const { userId } = req.params;
    const id = new mongoose.Types.ObjectId(userId);

    const user = await User.findById(id);
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    const isBlocking = !user.is_blocked;

    const updateFields = {
      is_blocked: isBlocking,
    };

    if (isBlocking) {
      updateFields.activeDevice = "";
    }

    const updatedUser = await User.findByIdAndUpdate(id, updateFields, {
      new: true,
    });

    return res.status(200).json({
      message: `User ${updatedUser.is_blocked ? "blocked" : "unblocked"} successfully`,
      user: updatedUser,
    });
  } catch (error) {
    console.error("Error in manageUsers:", error.message);
    return res.status(500).json({ message: error.message });
  }
};




const uploadCertificate = async (req, res) => {
  try {
    const { userId, certificate, courseId } = req.body;

    console.log(req.body, "bodyyy");

    if (!userId || !certificate || !courseId) {
      return res.status(400).json({
        message: "User ID, course ID, and certificate URL are required.",
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    const course = await Course.findById({ _id: courseId });

    if (!course) {
      return res.status(400).json({ message: "course not found!!" });
    }

    const existingCertificate = user.certificates.find(
      (cert) => cert.courseId.toString() === courseId
    );

    if (existingCertificate) {
      return res
        .status(400)
        .json({ message: "Certificate for this course already uploaded!" });
    }

    user.certificates.push({ courseId, certificate });

    await user.save();

    res.status(200).json({
      message: "Certificate saved successfully!",
      certificates: user.certificates,
      course: course,
    });
  } catch (error) {
    console.error("Error saving certificate:", error);
    res.status(500).json({ message: "Failed to save certificate" });
  }
};

const liveUpload = async (req, res) => {
  try {
    const { live_video_url } = req.body;

    if (!live_video_url) {
      return res.status(400).json({ message: "Live video URL is required" });
    }

    let liveSession = await Live.findOne().sort({ createdAt: -1 });

    if (liveSession) {
      liveSession.live_video_url = live_video_url;
      await liveSession.save();
    } else {
      liveSession = await Live.create({ live_video_url });
    }

    res
      .status(200)
      .json({ message: "Live session updated successfully", liveSession });
  } catch (error) {
    console.error("Error updating live video URL:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const getLiveSession = async (req, res) => {
  try {
    const liveSession = await Live.findOne().sort({ createdAt: -1 });

    if (!liveSession) {
      return res.status(404).json({ message: "No live session found" });
    }

    res.status(200).json({ live_video_url: liveSession.live_video_url });
  } catch (error) {
    console.error("Error fetching live video URL:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const getAllEnquiries = async (req, res) => {
  try {
    const enquiries = await Enquiry.find().sort({ createdAt: -1 }); // Fetch all inquiries, sorted by latest
    res.status(200).json(enquiries);
  } catch (error) {
    console.error("Error fetching enquiries:", error);
    res.status(500).json({ error: "Failed to fetch enquiries" });
  }
};

const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ recipientType: "Admin" })
      .populate("recipient", "username email")
      .sort({ createdAt: -1 })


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

const addReview = async (req, res) => {
  try {
    const { review, rating, userEmail, userName, courseId } = req.body;

    let newReviewData = {
      rating,
      review,
      course: null
    };

    if (req.role === 'admin') {
      if (userName) {
        newReviewData.userName = userName;
        newReviewData.reviewedByAdmin = true;
      } else {
        return res.status(400).json({ message: "Either userEmail or userName is required." });
      }

      const newReview = new Review(newReviewData);
      await newReview.save();

      return res.status(200).json({ message: "Review added successfully by admin." });
    }
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ message: error.message });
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

const addAlumni = async (req, res) => {
  upload(req, res, async (err) => {
    if (err)
      return res
        .status(400)
        .json({ message: "File upload failed", error: err.message });

    try {
      const { name, description } = req.body;

      const image = req.files?.image?.[0]?.location || "";

      const newAlumni = new Alumni({
        name,
        description,
        image
      });

      await newAlumni.save();
      res.status(201).json(newAlumni);
    } catch (error) {
      res
        .status(500)
        .json({ message: "Error creating blog", error: error.message });
    }
  });
}

const getAlumni = async (req, res) => {
  try {
    const allAlumni = await Alumni.find({})
    return res.status(200).json({ allAlumni })
  }
  catch (error) {
    console.log(error.message)
    return res.status(500).json({ message: error.message })
  }
}

const editAlumni = async (req, res) => {
  upload(req, res, async (err) => {
    if (err)
      return res
        .status(400)
        .json({ message: "File upload failed", error: err.message });

    try {
      const { name, description } = req.body;
      const { alumniId } = req.body;
      if (!alumniId) {
        return res.status(400).json({ message: 'alumni Id is missing' })
      }

      const alumni = await Alumni.findById(alumniId)

      if (req.files?.image?.[0]
        ?.location) {
        alumni.image = req.files.image[0].location;
      }

      alumni.name = name || alumni.name
      alumni.description = description || alumni.description

      await alumni.save();

      return res.status(200).json({ message: "alumni updated successfully", alumni })

    } catch (error) {
      res
        .status(500)
        .json({ message: "Error creating blog", error: error.message });
    }
  });
}

const deleteAlumni = async (req, res) => {
  try {
    const { alumniId } = req.body;
    if (!alumniId) {
      return res.status(400).json({ message: "missing required fields" })
    }

    await Alumni.deleteOne({ _id: alumniId })
    return res.status(200).json({ message: "Alumni deleted successfully" });
  }
  catch (error) {
    console.log(error.message)
    return res.status(500).json({ message: error.message })
  }
}

const forgotPasswordAdmin = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const adminId = req.admin._id;
    console.log(adminId)

    const user = await Admin.findById(adminId)

    if (!user) {
      return res
        .status(404)
        .json({ message: "Admin doesn't exist" });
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
              Email: email,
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
    console.log(error.message)
    return res.status(500).json({ message: error.message })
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

    const adminId = req.admin._id;

    const user = await Admin.findById({
      _id: adminId,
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





module.exports = {
  adminLogin,
  adminLogout,
  getAllusers,
  getProfile,
  getAllReviews,
  replyReview,
  grantAccess,
  switchToOnline,
  getCompletedUsers,
  addOfflineUser,
  manageUsers,
  verifyOtp,
  uploadCertificate,
  liveUpload,
  getLiveSession,
  getAllEnquiries,
  getGrantedLessons,
  getNotifications,
  addReview,
  markRead,
  addAlumni,
  getAlumni,
  editAlumni,
  deleteAlumni,
  updateAdminPassword,
  deleteAdminImage,
  forgotPasswordAdmin,
  verifyOTPAndResetPassword
};
