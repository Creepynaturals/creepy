const nodemailer = require("nodemailer");
require("dotenv").config();

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT),
  secure: true, // Port 465 requires secure:true
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const sendOTP = async (email, otp) => {
  try {
    console.log(process.env.SMTP_USER,'guj')
    console.log(process.env.SMTP_PASS,'passs')
    const info = await transporter.sendMail({
      from: process.env.SMTP_USER,
      to: email,
      subject: "Your OTP Code",
      text: `Your OTP is: ${otp}`,
    });

    console.log("Email sent: ", info.messageId);
  } catch (error) {
    console.error("Error sending OTP:", error.message);
  }
};

module.exports = sendOTP;
