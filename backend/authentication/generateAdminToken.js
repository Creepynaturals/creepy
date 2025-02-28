const jwt = require('jsonwebtoken');

const generateAdminToken = (res, adminId) => {
    if (!process.env.JWT_ADMIN_SECRET) {
        throw new Error('JWT_ADMIN_SECRET is missing!');
    }

    const token = jwt.sign({ id: adminId }, process.env.JWT_ADMIN_SECRET, {
        expiresIn: '30d',
    });

    console.log(token, 'Generated Token');

    res.cookie('adminjwt', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production', 
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
        path: '/',
        maxAge: 30 * 24 * 60 * 60 * 1000, 
    });

    return token;
};

module.exports = generateAdminToken;
