const mongoose = require("mongoose");

const accessSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Course",
        required: true,
    },
    accessType: {
        type: String,
        enum: ["Temporary", "Permanent"],    
        required: true,
    },
    grantedLessons: [
        {
            lessonId: {
                type: mongoose.Schema.Types.ObjectId,
                required: true,
            },
            accessExpiresAt: {
                type: Date,
                default: null,
            },
        }
    ],
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

const CourseAccess = mongoose.model("CourseAccess", accessSchema);
module.exports = CourseAccess;
