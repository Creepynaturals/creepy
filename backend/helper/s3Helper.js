const { S3Client, PutObjectCommand, GetObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const multer = require("multer");
const multerS3 = require("multer-s3");
require("dotenv").config();

const s3Client = new S3Client({
    region: process.env.DIGITAL_OCEAN_REGION,
    endpoint: process.env.DIGITAL_OCEAN_SPACE_URL,
    credentials: {
        accessKeyId: process.env.DIGITAL_OCEAN_ACCESS_KEY,
        secretAccessKey: process.env.DIGITAL_OCEAN_S3_SECRET,
    }
});

const uploadCourseImage = multer({
    storage: multerS3({
        s3: s3Client,
        bucket: process.env.DIGITAL_OCEAN_s3_BUCKET_NAME,
        acl: "public-read",
        contentType: multerS3.AUTO_CONTENT_TYPE,
        key: (req, file, cb) => {
            cb(null, `lms-images/${Date.now()}_${file.originalname}`);
        }
    })
}).single("course_image");

const uploadLessonVideos = multer({
    storage: multerS3({
        s3: s3Client,
        bucket: process.env.DIGITAL_OCEAN_s3_BUCKET_NAME,
        acl: "public-read",
        contentType: multerS3.AUTO_CONTENT_TYPE,
        key: (req, file, cb) => {
            cb(null, `lms-videos/${Date.now()}_${file.originalname}`);
        }
    })
}).array("lesson_videos", 10);

module.exports = { uploadCourseImage, uploadLessonVideos };



// const getSignedVideoUrl = async (req, res) => {
//     try {
//         const { courseId } = req.params;

//         const course = await Course.findById(courseId);
//         if (!course || !course.course_video_key) {
//             return res.status(404).json({ message: "Video not found" });
//         }

//         const userPurchased = await checkUserPurchase(req.user.id, courseId);
//         if (!userPurchased) {
//             return res.status(403).json({ message: "Access denied. Please purchase the course." });
//         }

//         const signedUrl = s3.getSignedUrl("getObject", {
//             Bucket: process.env.DIGITAL_OCEAN_s3_BUCKET_NAME,
//             Key: course.course_video_key,
//             Expires: 3600, // Link expires in 1 hour (3600 seconds)
//         });

//         res.json({ videoUrl: signedUrl });

//     } catch (error) {
//         console.error("Error generating signed URL:", error);
//         res.status(500).json({ message: "Error retrieving video" });
//     }
// };