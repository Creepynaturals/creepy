const mongoose = require("mongoose");

const pendingUserSchema = new mongoose.Schema({
    username: {
        type: String
    },
    email: {
        type: String
    },
    mobile: {
        type: String
    },
    password: {
        type: String
    },
    otp: {
        type: String
    },
    createdAt:
    {
        type: Date,
        default: Date.now
    },
    expiresAt: {
        type: Date
    },
});

const UnverifiedUsers = mongoose.model('UnverifiedUsers', pendingUserSchema)
module.exports = UnverifiedUsers
