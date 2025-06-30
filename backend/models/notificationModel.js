const mongoose = require('mongoose')

const notificationSchema = mongoose.Schema({
    recipientType: {
        type: String,
        enum: ["User", "Admin"],
        required: true,
    },
    recipient: {
        type: mongoose.Schema.Types.ObjectId,
        refPath: "recipientType",
        required: false,
    },
    message:
    {
        type: String,
        required: true
    },
    type:
    {
        type: String,
        enum: ["Course Purchase","new_user",'new_course','new_review','enquiry'],
        required: true
    },
    isRead:
    {
        type: Boolean,
        default: false
    },
    createdAt:
    {
        type: Date,
        default: Date.now
    },
}, { timestamps: true })

const Notification = mongoose.model('Notification', notificationSchema)
module.exports = Notification;