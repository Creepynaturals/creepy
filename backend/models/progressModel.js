const mongoose = require("mongoose");

const courseProgressSchema = new mongoose.Schema(
    {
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
        qaSubmit:{
            type:Boolean,
            default:false
        },
        completedLessons: [
            {
                lessonId: {
                    type: mongoose.Schema.Types.ObjectId,
                    required: true,
                },
                watched: {
                    type: Boolean,
                    default: false,
                },
                watchedAt: {
                    type: Date,
                    default: null,
                },
            }
        ],
        status: {
            type: String,
            enum: ["Not Started", "Ongoing", "Completed"],
            default: "Not Started",
        },
    },
    { timestamps: true }
);

const CourseProgress = mongoose.model("CourseProgress", courseProgressSchema);
module.exports = CourseProgress;
