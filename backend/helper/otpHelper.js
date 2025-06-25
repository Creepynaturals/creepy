const mailjet = require('node-mailjet').apiConnect(
  process.env.API_KEY,
  process.env.API_SECRET
);


const sendOTP = async (email, otp) => {
  try {
    const request = mailjet
      .post('send', { version: 'v3.1' })
      .request({
        Messages: [
          {
            From: {
              Email: process.env.FROM_EMAIL,
              Name: process.env.FROM_NAME
            },
            To: [
              {
                Email: email,
                Name: "User"
              }
            ],
            Subject: 'Your OTP Code',
            TextPart: `Your OTP code is: ${otp}`,
            HTMLPart: `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <h2 style="color: #333; text-align: center;">Your OTP Code</h2>
                <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0;">
                  <p style="font-size: 16px; color: #666; margin-bottom: 10px;">Your OTP code is:</p>
                  <h1 style="color: #007bff; font-size: 32px; letter-spacing: 5px; margin: 10px 0;">${otp}</h1>
                  <p style="font-size: 14px; color: #999; margin-top: 10px;">This code will expire in 1 hour</p>
                </div>
                <p style="font-size: 14px; color: #666; text-align: center;">
                  If you didn't request this code, please ignore this email.
                </p>
              </div>
            `
          }
        ]
      });

    const result = await request;
    console.log('OTP sent successfully:', result.body);
    return true;
  } catch (error) {
    console.error('Error sending OTP:', error.statusCode, error.message);
    throw new Error(`Failed to send OTP: ${error.message}`);
  }
};

module.exports = sendOTP;