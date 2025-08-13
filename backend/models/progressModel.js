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
        qaSubmit: {
            type: Boolean,
            default: false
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
                startedAt: {
                    type: Date,
                    default: null,
                },
                status: {
                    type: String,
                    enum: ["not_started", "ongoing", "completed"],
                    default: "not_started",
                },
                videoProgress: {
                    currentVideoIndex: {
                        type: Number,
                        default: 0
                    },
                    totalVideos: {
                        type: Number,
                        default: 0
                    },
                    completedVideos: {
                        type: Map,
                        of: {
                            completed: { type: Boolean, default: false },
                            completedAt: { type: Date, default: null },
                            watchTime: { type: Number, default: 0 }
                        },
                        default: new Map()
                    }
                }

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

courseProgressSchema.index({ user: 1, course: 1 }, { unique: true });

const CourseProgress = mongoose.model("CourseProgress", courseProgressSchema);
module.exports = CourseProgress;
