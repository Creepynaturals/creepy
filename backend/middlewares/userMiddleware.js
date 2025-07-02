const jwt = require('jsonwebtoken')
const User = require('../models/userModal')

const authenticateUser = async (req, res, next) => {
    try {
        const token = req.cookies.userjwt;
        console.log('Cookies received:', req.cookies);

        if (!token) {
            console.log('No token in cookies');
            return res.status(401).json({ message: 'No token provided' });
        }

        const decoded = jwt.verify(token, process.env.JWT_USER_SECRET);
        const user = await User.findById(decoded.id).select('-password');

        if (!user) {
            console.log('User not found for id:', decoded.id);
            return res.status(401).json({ message: 'User not found' });
        }

        if (user.is_blocked) {
            console.log(`Blocked user attempted access: ${user.email}`);
            return res.status(403).json({
                message: 'Your account has been blocked. Please contact support.',
                code: 'USER_BLOCKED',
                blocked: true
            });
        }
        req.user = user;
        req.role = "user";

        next();
    } catch (error) {
        console.error('Auth error:', error);
        res.status(401).json({ message: 'Authentication failed' });
    }
};

module.exports = authenticateUser;