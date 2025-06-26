const {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectsCommand,
  DeleteObjectCommand
} = require("@aws-sdk/client-s3");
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
  },
});

const upload = multer({
  storage: multerS3({
    s3: s3Client,
    bucket: process.env.DIGITAL_OCEAN_s3_BUCKET_NAME,
    acl: "public-read",
    contentType: multerS3.AUTO_CONTENT_TYPE,
    key: (req, file, cb) => {
      console.log("🚀 Uploading file with fieldname:", file.fieldname);
      console.log("📂 Original filename:", file.originalname);
      let folder = "uploads";

      if (file.fieldname === "image") {
        if (req.baseUrl.includes("hero-section")) {
          folder = "hero-images";
        } else {
          folder = "blog-images";
        }
      } else if (file.fieldname === "video") {
        folder = "blog-videos";
      } else if (file.fieldname === "course_image") {
        folder = "lms-images";
      } else if (file.fieldname === "profileImage") {
        folder = "profile-images";
      } else if (file.fieldname === "coverImage") {
        folder = "cover-images";
      } else if (file.fieldname === "logo") {
        folder = "company-logos";
      } else if (file.fieldname === "lesson_videos") {
        folder = "lms-videos";
      } else if (
        file.fieldname === "lesson_pdfs" ||
        file.fieldname === "course_pdf"
      ) {
        folder = "lms-pdfs";
      } else if (file.fieldname === "credentialsImage") {
        folder = "about-images";
      } else if (
        file.fieldname === "policyPdf" ||
        file.fieldname === "founderProfilePdf"
      ) {
        folder = "about-pdfs";
      }

      cb(null, `${folder}/${Date.now()}_${file.originalname}`);
    },
  }),
  limits: {
    files: 150,           // total number of files allowed
    fields: 500,          // total text fields allowed (title, description, etc.)
    fileSize: 3 * 1024 * 1024 * 1024 // optional: max file size per file (200MB)
  },
}).fields([
  { name: "image", maxCount: 1 },
  { name: "video", maxCount: 1 },
  { name: "course_image", maxCount: 1 },
  { name: "profileImage", maxCount: 1 },
  { name: "coverImage", maxCount: 10 },
  { name: "lesson_videos", maxCount: 100 },
  { name: "lesson_pdfs", maxCount: 50 },
  { name: "course_pdf", maxCount: 1 },
  { name: "logo", maxCount: 1 },
  { name: "credentialsImage", maxCount: 1 },
  { name: "policyPdf", maxCount: 1 },
  { name: "founderProfilePdf", maxCount: 1 },
]);

const deleteFileFromStorage = async (fileUrl) => {
  try {
    const urlParts = fileUrl.split('/');
    const fileName = urlParts[urlParts.length - 1];
    const folderPath = urlParts.slice(-2, -1)[0]; // e.g., 'lms-attachments'
    const key = `${folderPath}/${fileName}`;

    await s3Client.deleteObject({
      Bucket: process.env.DIGITAL_OCEAN_s3_BUCKET_NAME,
      Key: key
    }).promise();

    console.log('File deleted from storage:', key);
  } catch (error) {
    console.error('Error deleting file from storage:', error);
    throw error;
  }
};

const deleteVideoFromStorage = async (videoUrls) => {
  try {
    if (!videoUrls || videoUrls.length === 0) return;

    // Normalize to array if single URL is passed
    const urls = Array.isArray(videoUrls) ? videoUrls : [videoUrls];

    const objectsToDelete = urls.map((videoUrls) => {
      const urlParts = videoUrls.split('/');
      const fileName = urlParts[urlParts.length - 1];
      const folder = urlParts.slice(-2, -1)[0]; // e.g. lms-videos
      return { Key: `${folder}/${fileName}` };
    });

    const deleteParams = {
      Bucket: process.env.DIGITAL_OCEAN_s3_BUCKET_NAME,
      Delete: {
        Objects: objectsToDelete,
        Quiet: false,
      },
    };

    const result = await s3Client.send(new DeleteObjectsCommand(deleteParams));
    console.log('Deleted from storage:', result.Deleted);
  } catch (error) {
    console.error('Error deleting videos from storage:', error.message);
    throw error;
  }
};

const deleteLessonFromStorage = async (videoUrls) => {
  try {
    if (!videoUrls || videoUrls.length === 0) return;

    // Normalize to array if single URL is passed
    const urls = Array.isArray(videoUrls) ? videoUrls : [videoUrls];

    const objectsToDelete = urls.map((fileUrl) => {
      const urlParts = fileUrl.split('/');
      const fileName = urlParts[urlParts.length - 1];
      const folder = urlParts.slice(-2, -1)[0]; // e.g. lms-videos
      return { Key: `${folder}/${fileName}` };
    });

    const deleteParams = {
      Bucket: process.env.DIGITAL_OCEAN_s3_BUCKET_NAME,
      Delete: {
        Objects: objectsToDelete,
        Quiet: false,
      },
    };

    const result = await s3Client.send(new DeleteObjectCommand(deleteParams));
    console.log('Deleted from storage:', result.Deleted);
  } catch (error) {
    console.error('Error deleting videos from storage:', error.message);
    throw error;
  }
};




module.exports = { upload, deleteFileFromStorage, deleteVideoFromStorage,deleteLessonFromStorage };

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
