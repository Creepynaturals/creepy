const { S3Client, PutObjectCommand, GetObjectCommand } = require("@aws-sdk/client-s3");

const Course = require('../models/courseModel')
const multer = require("multer");
const multerS3 = require("multer-s3");
require("dotenv").config();

// const { uploadCourseImage, uploadLessonVideos } = require('../helper/s3Helper')

const s3Client = new S3Client({
    region: process.env.DIGITAL_OCEAN_REGION,
    endpoint: process.env.DIGITAL_OCEAN_SPACE_URL,
    credentials: {
        accessKeyId: process.env.DIGITAL_OCEAN_ACCESS_KEY,
        secretAccessKey: process.env.DIGITAL_OCEAN_S3_SECRET,
    }
});

const getAllcourses = async (req, res) => {
    try {
        const courses = await Course.find({})
        if (!courses) {
            return res.status(404).json({ message: "courses not found" })
        }

        return res.status(200).json({ courses })
    }
    catch (error) {
        console.log(error.message)
        return res.status(500).json({ message: error.message })
    }
}

const viewCourses = async (req, res) => {
    try {
        const { courseId } = req.params;

        const course = await Course.findById({ _id: courseId })

        if (!course) {
            return res.status(404).json({ message: "course not found!" })
        }

        return res.status(200).json({ course })
    }
    catch (error) {
        console.log(error.message)
        return res.status(500).json({ message: error.message })
    }
}

const deleteCourse = async (req, res) => {
    try {

        const { courseId } = req.params;

        const course = await Course.findById({ _id: courseId })

        if (!course) {
            return res.status(404).json({ message: "course not found!" })
        }

        await Course.findByIdAndDelete(courseId);
    }
    catch (error) {
        console.log(error.message)
        return res.status(500).json({ message: error.message })
    }
}


const addCourse = async (req, res) => {
    try {
        const upload = multer({
            storage: multerS3({
                s3: s3Client,
                bucket: process.env.DIGITAL_OCEAN_s3_BUCKET_NAME,
                acl: "public-read",
                contentType: multerS3.AUTO_CONTENT_TYPE,
                key: (req, file, cb) => {
                    const folder = file.fieldname === "course_image" ? "lms-images" : "lms-videos";
                    cb(null, `${folder}/${Date.now()}_${file.originalname}`);
                }
            })
        }).fields([
            { name: 'course_image', maxCount: 1 },
            { name: 'lesson_videos', maxCount: 10 }
        ]);

        upload(req, res, async (err) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ message: "Error uploading files: " + err.message });
            }

            if (!req.files.course_image || req.files.course_image.length === 0) {
                return res.status(400).json({ message: "Course image is required" });
            }

            if (!req.files.lesson_videos || req.files.lesson_videos.length === 0) {
                return res.status(400).json({ message: "At least one lesson video must be uploaded" });
            }

            const { course_title, course_description, price, course_duration, category } = req.body;

            const existingCourse = await Course.findOne({ course_title });
            if (existingCourse) {
                return res.status(400).json({ message: "Course title already exists" });
            }

            const lessons = req.files.lesson_videos.map((file, index) => ({
                title: req.body[`lessons[${index}][title]`],
                video_url: file.location,
                duration: req.body[`lessons[${index}][duration]`],
                description: req.body[`lessons[${index}][description]`] || ""
            }));

            const newCourse = new Course({
                course_title,
                category,
                price,
                course_description,
                course_duration,
                lessons,
                course_image: req.files.course_image[0].location
            });

            await newCourse.save();
            return res.status(201).json({ message: "Course created successfully", course: newCourse });
        });
    } catch (error) {
        console.error(error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};



module.exports = {
    getAllcourses,
    viewCourses,
    deleteCourse,
    addCourse
}