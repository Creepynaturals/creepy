const mongoose = require('mongoose');

const courseModel = mongoose.Schema({
    course_title: {
        type: String,
        unique: true,
    },
    category: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
        required: true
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
    course_pdf:{
        type: String
    },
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
            {
                type: String,
            },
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
    course_link: {
        type: String
    }
}, { timestamps: true });

const Course = mongoose.model('Course', courseModel);
module.exports = Course;

