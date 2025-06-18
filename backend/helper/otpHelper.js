const nodemailer = require('nodemailer')

const sendOTP = async (email, otp) => {
    try {
        console.log('thasni')
        console.log('email = ', email)
        console.log('otp = ', otp)
        console.log('user_email = ', process.env.USER_EMAIL)
        console.log('user_email = ', process.env.USER_PASSWORD)
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.USER_EMAIL,
                pass: process.env.USER_PASSWORD,
            },
        });

        const mailOptions = {
            from: `Creepysnaturalcare2016@gmail.com`,
            to: email,
            subject: 'Your OTP',
            text: `Your OTP is: ${otp}`,
        };
        console.log(mailOptions)

        const response = await transporter.sendMail(mailOptions);
        console.log(response,'resp')      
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