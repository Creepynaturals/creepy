const { Resend } = require('resend');
require("dotenv").config();

const sendOTP = async (email, otp) => {
    try {
        console.log('Preparing to send OTP email');
        console.log('Recipient:', email);
        console.log('OTP:', otp);
        
        const resend = new Resend(process.env.RESEND_API_KEY);

        const { data, error } = await resend.emails.send({
            from: process.env.USER_EMAIL, // Must be a verified domain in Resend
            to: email,
            subject: 'Your OTP Code',
            html: `<p>Your OTP code is: <strong>${otp}</strong></p>`,
            // text: `Your OTP code is: ${otp}`, // Alternative plain text version
        });

        if (error) {
            console.error('Resend API error:', error);
            throw new Error('Failed to send OTP email');
        }

        console.log('Email sent successfully:', data.id);
        return true;
    } catch (error) {
        console.error('Error in sendOTP:', error.message);
        throw error; // Re-throw to handle in calling function
    }
};

module.exports = sendOTP;