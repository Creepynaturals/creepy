
const Course = require('../models/courseModel')
const Purchase = require('../models/purchaseModel')
const CourseProgress = require('../models/progressModel')
const Notification = require('../models/notificationModel')
const { sendNotificationToClients } = require('../connections/socketConnection')
require("dotenv").config();

const { upload } = require('../helper/s3Helper')



const getAllcourses = async (req, res) => {
    try {
        const courses = await Course.find({}).populate('category')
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

            const lessons = req.files.lesson_videos.map((file, index) => {
                const lessonAttachments = req.files[`lesson_pdfs_${index}`] || [];

                const pdfs = lessonAttachments.map(pdfFile => {
                    if (pdfFile.mimetype !== "application/pdf") {
                        throw new Error("Only PDF files are allowed");
                    }
                    if (pdfFile.size > 5 * 1024 * 1024) {
                        throw new Error("PDF file size exceeds 5MB");
                    }
                    return { pdf_url: pdfFile.location };
                });

                return {
                    title: req.body[`lessons[${index}][title]`],
                    video_url: file.location,
                    duration: req.body[`lessons[${index}][duration]`],
                    description: req.body[`lessons[${index}][description]`] || "",
                    attachments: pdfs
                };
            });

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

            const userNotification = new Notification({
                recipientType: "User",
                message: `New course Added by Creepy`,
                type: "Course Purchase",
            });

            await userNotification.save();

            sendNotificationToClients({
                message: `New course Added by Creepy!!`,
                type: "new_course",
            });

            return res.status(200).json({ message: "Course created successfully", course: newCourse });
        });
    } catch (error) {
        console.error(error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};

const listCourses = async (req, res) => {
    try {

        const courses = await Course.find({})

        if (!courses) {
            return res.status(404).json({ message: "courses not found!" })
        }

        return res.status(200).json({ courses })
    }
    catch (error) {
        console.log(error.message)
        return res.status(500).josn({ message: error.message })
    }
}

const getPurchasedCourses = async (req, res) => {
    try {
        const { userId } = req.params;

        const purchases = await Purchase.find({ user: userId, isPaid: true })
            .populate("course");

        if (!purchases || purchases.length === 0) {
            return res.status(200).json({ message: "No purchased courses found!", purchases: [] });
        }

        return res.status(200).json({ purchases });
    } catch (error) {
        console.error(error.message);
        return res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

const markLessonAsCompleted = async (req, res) => {
    try {
        const { userId, courseId, lessonId } = req.body;

        let progress = await CourseProgress.findOne({ user: userId, course: courseId });

        if (!progress) {
            progress = new CourseProgress({
                user: userId,
                course: courseId,
                completedLessons: [],
                status: "Not Started",
            });
        }

        const alreadyCompleted = progress.completedLessons.some(
            (lesson) => lesson.lessonId.toString() === lessonId && lesson.watched
        );

        if (alreadyCompleted) {
            return res.status(400).json({ message: "Lesson already completed!" });
        }

        progress.completedLessons.push({
            lessonId,
            watched: true,
            watchedAt: new Date(),
        });

        const course = await Course.findById(courseId);
        progress.status = progress.completedLessons.length === course.lessons.length ? "Completed" : "Ongoing";

        await progress.save();

        return res.status(200).json({ message: "Lesson marked as completed!", progress });
    } catch (error) {
        console.error("Error marking lesson as completed:", error);
        return res.status(500).json({ message: "Internal server error", error: error.message });
    }
};


const checkCourseStatus = async (req, res) => {
    try {
        const { userId, courseId } = req.params;

        const progress = await CourseProgress.findOne({ user: userId, course: courseId });

        if (!progress) {
            return res.status(200).json({ status: "Not Started" });
        }

        return res.status(200).json({ status: progress.status });
    } catch (error) {
        console.error("Error checking course status:", error);
        return res.status(500).json({ message: "Internal server error", error: error.message });
    }
};




module.exports = {
    getAllcourses,
    viewCourses,
    deleteCourse,
    addCourse,
    listCourses,
    getPurchasedCourses,
    markLessonAsCompleted,
    checkCourseStatus
}