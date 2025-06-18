const nodemailer = require('nodemailer')

const sendOTP = async (email, otp) => {
    try {
        console.log('Starting email send process...');
        console.log('email =', email);
        console.log('otp =', otp);
        console.log('USER_EMAIL =', process.env.USER_EMAIL);
        console.log('USER_PASSWORD exists:', !!process.env.USER_PASSWORD);
        
        const transporter = nodemailer.createTransporter({
            host: 'smtp.gmail.com',
            port: 587,
            secure: false,
            auth: {
                user: process.env.USER_EMAIL,
                pass: process.env.USER_PASSWORD,
            },
            // Add connection timeouts
            connectionTimeout: 15000,  // 15 seconds
            greetingTimeout: 10000,    // 10 seconds
            socketTimeout: 15000,      // 15 seconds
            // Enable debugging
            debug: true,
            logger: true
        });

        // Test connection first
        console.log('Testing SMTP connection...');
        const verifyPromise = transporter.verify();
        const verifyTimeout = new Promise((_, reject) => 
            setTimeout(() => reject(new Error('SMTP verification timeout')), 10000)
        );
        
        await Promise.race([verifyPromise, verifyTimeout]);
        console.log('✅ SMTP connection verified');

        const mailOptions = {
            from: process.env.USER_EMAIL, // Use env variable, not hardcoded
            to: email,
            subject: 'Your OTP Code',
            text: `Your OTP verification code is: ${otp}`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2>Email Verification</h2>
                    <p>Your OTP verification code is:</p>
                    <div style="background-color: #f0f0f0; padding: 20px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 2px;">
                        ${otp}
                    </div>
                    <p>This code will expire in 1 hour.</p>
                </div>
            `
        };

        console.log('Sending email with options:', {
            from: mailOptions.from,
            to: mailOptions.to,
            subject: mailOptions.subject
        });

        // Send email with timeout
        const emailPromise = transporter.sendMail(mailOptions);
        const emailTimeout = new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Email sending timeout after 20 seconds')), 20000)
        );

        const response = await Promise.race([emailPromise, emailTimeout]);
        console.log('✅ Email sent successfully:', {
            messageId: response.messageId,
            accepted: response.accepted,
            rejected: response.rejected
        });
        
        return { success: true, messageId: response.messageId };

    } catch (error) {
        console.error('❌ Email sending failed:');
        console.error('Error name:', error.name);
        console.error('Error message:', error.message);
        console.error('Error code:', error.code);
        console.error('Error command:', error.command);
        console.error('Error response:', error.response);
        
        // Return error info instead of throwing
        return { 
            success: false, 
            error: error.message,
            code: error.code 
        };
    }
}
module.exports = sendOTP