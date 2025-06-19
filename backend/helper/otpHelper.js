const nodemailer = require('nodemailer')

const sendOTP = async (email, otp) => {
    try {
        console.log('thasni')
        console.log('email = ', email)
        console.log('otp = ', otp)
        console.log('user_email = ', process.env.USER_EMAIL)
        console.log('user_email = ', process.env.USER_PASSWORD)
        const transporter = nodemailer.createTransport({
            host: "smtp.gmail.com",
            port: 465, // Secure port for SSL
            secure: true, // Must be true for port 465
            auth: {
                user: process.env.USER_EMAIL,      // your Gmail address
                pass: process.env.USER_PASSWORD,   // your App Password
            },
        });


        const mailOptions = {
            from: process.env.USER_EMAIL,
            to: email,
            subject: 'Your OTP',
            text: `Your OTP is: ${otp}`,
        };
        console.log(mailOptions)

        const response = await transporter.sendMail(mailOptions);
        console.log(response, 'resp')
    }
    catch (error) {
        if (error instanceof Error) {
            console.log(error.message);
        } else {
            console.log('An unknown error occurred');
        }
    }
}

module.exports = sendOTP