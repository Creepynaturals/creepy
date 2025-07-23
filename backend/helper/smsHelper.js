const twilio = require('twilio');

const client = twilio(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
);

// Initialize Verify Service (run this once)
const setupVerifyService = async () => {
    try {
        const service = await client.verify.services.create({
            friendlyName: 'LMS Verification Service'
        });
        console.log('Verify Service SID:', service.sid);
        return service.sid;
    } catch (error) {
        console.error('Error creating Verify service:', error);
        throw error;
    }
};

// Store this SID in your environment variables
// process.env.TWILIO_VERIFY_SERVICE_SID = 'VAxxxxxxxxxxxxxxxxxxxxxxxx';

const formatPhoneNumber = (phoneNumber) => {
    let cleanNumber = phoneNumber.toString().replace(/\D/g, '');

    console.log('Original phone number:', phoneNumber);
    console.log('Cleaned phone number:', cleanNumber);

    // Handle different phone number formats
    if (cleanNumber.length === 10) {
        // 10-digit number - need to determine if it's US or Indian
        // You can determine this based on your app's target audience
        // Since you're in Bengaluru, India, let's assume Indian numbers by default

        // Check if it looks like a US number (starts with 2-9)
        if (cleanNumber[0] >= '2' && cleanNumber[0] <= '9') {
            // Could be US number - but let's assume Indian for your use case
            cleanNumber = '+91' + cleanNumber;
        } else {
            // Definitely not a valid US number, treat as Indian
            cleanNumber = '+91' + cleanNumber;
        }
    }
    else if (cleanNumber.length === 11 && cleanNumber.startsWith('1')) {
        cleanNumber = '+' + cleanNumber;
    }
    else if (cleanNumber.length === 12 && cleanNumber.startsWith('91')) {
        cleanNumber = '+' + cleanNumber;
    }
    else if (cleanNumber.length === 11 && cleanNumber.startsWith('91')) {
        cleanNumber = '+' + cleanNumber;
    }
    else {
        console.warn('Unknown phone number format:', cleanNumber);
        if (cleanNumber.length === 10) {
            cleanNumber = '+91' + cleanNumber;
        }
    }

    console.log('Formatted phone number:', cleanNumber);
    return cleanNumber;
};

const sendSMS = async (phoneNumber, message) => {
    try {
        const formattedNumber = formatPhoneNumber(phoneNumber);

        const verification = await client.verify.services(process.env.TWILIO_VERIFY_SERVICE_SID)
            .verifications
            .create({
                to: formattedNumber,
                channel: channel // 'sms' or 'call' or 'email'
            });

        console.log(`OTP sent via ${channel} to ${formattedNumber}`);
        return {
            success: true,
            verificationSid: verification.sid
        };
    } catch (error) {
        console.error('Error sending OTP:', error);
        return {
            success: false,
            error: error.message
        };
    }
};

const verifyOTPSMS = async (phoneNumber, otp) => {
    try {
        const formattedNumber = formatPhoneNumber(phoneNumber);

        const verificationCheck = await client.verify.services(process.env.TWILIO_VERIFICATION_SID)
            .verificationChecks
            .create({
                to: formattedNumber,
                code: otpCode
            });

        if (verificationCheck.status === 'approved') {
            console.log(`OTP verified for ${formattedNumber}`);
            return {
                success: true,
                valid: true
            };
        } else {
            console.log(`Invalid OTP for ${formattedNumber}`);
            return {
                success: true,
                valid: false
            };
        }
    } catch (error) {
        console.error('Error verifying OTP:', error);
        return {
            success: false,
            error: error.message
        };
    }
};


const validatePhoneNumber = (phoneNumber) => {
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    return phoneRegex.test(phoneNumber.replace(/\D/g, ''));
};

const sendVerificationCode = async (phoneNumber, channel = 'sms') => {
    try {
        const formattedNumber = formatPhoneNumber(phoneNumber);

        console.log(`Sending verification code to ${formattedNumber} via ${channel}`);

        const verification = await client.verify.v2
            .services(process.env.TWILIO_VERIFICATION_SID)
            .verifications
            .create({
                to: formattedNumber,
                channel: channel,
                customFriendlyName: 'Your LMS App'
            });

        console.log('Verification initiated:', {
            sid: verification.sid,
            status: verification.status,
            to: verification.to,
            channel: verification.channel
        });

        return {
            success: true,
            sid: verification.sid,
            status: verification.status,
            channel: verification.channel,
            to: verification.to
        };

    } catch (error) {
        console.error('Verification code sending failed:', error);
        console.error('Error details:', {
            status: error.status,
            code: error.code,
            message: error.message,
            moreInfo: error.moreInfo
        });

        return {
            success: false,
            error: error.message,
            code: error.code,
            status: error.status
        };
    }
};

const verifyCode = async (phoneNumber, code) => {
    try {
        const formattedNumber = formatPhoneNumber(phoneNumber);

        console.log(`Verifying code for ${formattedNumber}`);

        const verificationCheck = await client.verify.v2
            .services(process.env.TWILIO_VERIFICATION_SID)
            .verificationChecks
            .create({
                to: formattedNumber,
                code: code
            });

        console.log('Verification result:', {
            sid: verificationCheck.sid,
            status: verificationCheck.status,
            to: verificationCheck.to
        });

        return {
            success: verificationCheck.status === 'approved',
            status: verificationCheck.status,
            sid: verificationCheck.sid
        };

    } catch (error) {
        console.error('Code verification failed:', error);
        console.error('Error details:', {
            status: error.status,
            code: error.code,
            message: error.message,
            moreInfo: error.moreInfo
        });

        return {
            success: false,
            error: error.message,
            code: error.code,
            status: error.status
        };
    }
};

module.exports = {
    sendSMS,
    verifyOTPSMS,
    validatePhoneNumber,
    formatPhoneNumber,
    verifyCode,
    sendVerificationCode
};