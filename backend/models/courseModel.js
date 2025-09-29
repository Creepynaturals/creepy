const mongoose = require('mongoose');

const courseModel = mongoose.Schema({
    course_title: {
        type: String,
        unique: true,
    },
    category: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
    },
    price: {
        type: String,
        required: true
    },
    course_description: {
        type: String
    },
    course_duration: {
        type: Number
    },
    course_image: {
        type: String
    },
    course_pdf: [{
        type: String
    }],
    lessons: [
        {
            _id: {
                type: mongoose.Schema.Types.ObjectId,
                auto: true
            },
            title:
            {
                type: String,
            },
            video_url:
                [
                    {
                         type: mongoose.Schema.Types.Mixed,     
                    }
                ],
            duration:
            {
                type: Number,
            },
            description:
            {
                type: String
            },
            attachments: [
                {
                    pdf_url:
                    {
                        type: String
                    }
                }
            ]
        }
    ],
    qanda: [
        {
            _id: {
                type: mongoose.Schema.Types.ObjectId,
                auto: true
            },
            question: {
                type: String,
                required: true,
            },
            options: {
                type: [String],
                required: true,
                validate: {
                    validator: function (v) {
                        return v && v.length > 1;
                    },
                    message: 'A question must have at least two options.',
                },
            },
            correctAnswer: {
                type: String,
                required: true,
            },
            isActive: {
                type: Boolean,
                default: true
            },
            order: {
                type: Number,
                default: 0
            }
        }
    ],
    course_link: {
        type: String
    },
    course_type: {
        type: String,
        enum: ['Offline', 'Online'],
        default: "Online"
    },
    syllabus: [{
        lesson_name: String,
        lesson_keys: [{
            type: String,
        }]
    }],
    certficates: {
        type: String
    },
    type: {
        type: String,
        enum: ['course', 'workshop'],
        default: 'course'
    },
    keyPoints: [{
        type: String
    }],
}, { timestamps: true });

const Course = mongoose.model('Course', courseModel);
module.exports = Course;

