const Course = require("../models/courseModel");
const Purchase = require("../models/purchaseModel");
const CourseProgress = require("../models/progressModel");
const CourseAccess = require("../models/accessModel");
const Notification = require("../models/notificationModel");
const mongoose = require("mongoose");
const User = require("../models/userModal");
const {
  sendNotificationToClients,
} = require("../connections/socketConnection");
require("dotenv").config();
const { getAccessibleLessons } = require("../helper/courseHelper");

const { upload } = require("../helper/s3Helper");

const getAllcourses = async (req, res) => {
  try {
    const courses = await Course.find({}).populate("category");
    if (!courses) {
      return res.status(404).json({ message: "courses not found" });
    }

    return res.status(200).json({ courses });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ message: error.message });
  }
};

const viewCoursesUser = async (req, res) => {
  try {
    console.log('hellooo')
    const { courseId } = req.params;
    console.log(courseId,'coursess')

    const userId = req.user._id;
    console.log(userId,'id')

    const user = await User.findById(userId);
    if (!user) {
      return res.status(400).json({ message: "User not found!" });
    }

    const course = await Course.findById(courseId).populate("category");
    if (!course) {
      return res.status(404).json({ message: "Course not found!" });
    }

    if (user.user_type !== "offline") {
      return res.status(200).json({ course });
    }

    const accessibleLessons = await getAccessibleLessons(userId, courseId);

    if (accessibleLessons.length === 0) {
      return res
        .status(403)
        .json({ message: "No accessible lessons found for this course" });
    }

    const filteredLessons = course.lessons.filter((lesson) =>
      accessibleLessons
        .map((id) => id.toString())
        .includes(lesson._id.toString())
    );

    const accessRecord = await CourseAccess.findOne({
      user: userId,
      course: courseId,
    });

    const filteredCourse = {
      _id: course._id,
      course_title: course.course_title,
      course_description: course.course_description,
      course_image: course.course_image,
      category: course.category,
      course_duration: course.course_duration,
      lessons: filteredLessons,
      access: accessRecord || null,
    };

    return res.status(200).json({ course: filteredCourse });
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ message: error.message });
  }
};

const viewCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const course = await Course.findById(courseId)
    if (!course) {
      return res.status(404).json({ message: "course not found!!" })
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

    const course = await Course.findById({ _id: courseId });

    if (!course) {
      return res.status(404).json({ message: "course not found!" });
    }

    await Course.findByIdAndDelete(courseId);
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ message: error.message });
  }
};

const addCourse = async (req, res) => {
  try {
    upload(req, res, async (err) => {
      if (err) {
        console.error("Upload Error:", err);
        return res
          .status(500)
          .json({ message: "Error uploading files: " + err.message });
      }

      console.log(req.body,'body')
      


      const coursePdfFile = req.files.course_pdf?.[0];

      if (!req.files.course_image || req.files.course_image.length === 0) {
        return res.status(400).json({ message: "Course image is required" });
      }

      // if (!req.files.lesson_videos || req.files.lesson_videos.length === 0) {
      //   return res
      //     .status(400)
      //     .json({ message: "At least one lesson video must be uploaded" });
      // }

      if (!coursePdfFile) {
        return res.status(400).json({ message: "Course PDF is required" });
      }

      // if (coursePdfFile.mimetype !== "application/pdf") {
      //   return res
      //     .status(400)
      //     .json({ message: "Course PDF must be a PDF file" });
      // }
      // if (coursePdfFile.size > 5 * 1024 * 1024) {
      //   return res.status(400).json({ message: "Course PDF exceeds 5MB" });
      // }

      const {
        course_title,
        course_description,
        price,
        course_duration,
        category,
        lessons
      } = req.body;

      const existingCourse = await Course.findOne({ course_title });
      if (existingCourse) {
        return res.status(400).json({ message: "Course title already exists" });
      }

      const parsedLessons = Array.isArray(lessons) ? lessons : JSON.parse(lessons || '[]');
      const videoFiles = req.files?.lesson_videos || [];
      const pdfFiles = req.files?.lesson_pdfs || [];

      console.log('Parsed lessons:', parsedLessons);
      console.log('Video files received:', videoFiles.map(f => f.originalname));
      console.log('PDF files received:', pdfFiles.map(f => f.originalname));

      const videoMap = {};
      videoFiles.forEach((file) => {
        const match = file.originalname.match(/lesson_(\d+)_/);
        if (match) {
          const lessonIndex = parseInt(match[1]);
          if (!videoMap[lessonIndex]) videoMap[lessonIndex] = [];
          videoMap[lessonIndex].push(file.location);
        } else {
          console.warn(`Could not parse lesson index from filename: ${file.originalname}`);
        }
      });

      const pdfMap = {};
      pdfFiles.forEach((pdf) => {
        const match = pdf.originalname.match(/lesson_(\d+)_/);
        if (match) {
          const lessonIndex = parseInt(match[1]);
          if (!pdfMap[lessonIndex]) pdfMap[lessonIndex] = [];
          pdfMap[lessonIndex].push({ pdf_url: pdf.location });
        } else {
          console.warn(`Could not parse lesson index from PDF filename: ${pdf.originalname}`);
        }
      });

      console.log('Video mapping:', videoMap);
      console.log('PDF mapping:', pdfMap);

      const processedLessons = parsedLessons.map((lesson, index) => {
        const newVideos = videoMap[index] || [];
        console.log(`Processing lesson ${index} with videos:`, newVideos);

        const existingVideoUrls = [];
        if (lesson.video_urls) {
          Object.values(lesson.video_urls).forEach(url => {
            if (url) existingVideoUrls.push(url);
          });
        }

        const oldVideos = Array.isArray(lesson.video_url) ? lesson.video_url : (lesson.video_url ? [lesson.video_url] : []);

        const combinedVideos = [
          ...newVideos,
          ...existingVideoUrls,
          ...oldVideos
        ].filter(Boolean); // Remove any null/undefined values

        console.log(`Combined videos for lesson ${index}:`, combinedVideos);

        let lessonDuration = lesson.duration || "0";
        if (typeof lessonDuration === 'string' && lessonDuration.includes(":")) {
          const [minutes, seconds] = lessonDuration.split(":").map(Number);
          lessonDuration = minutes + seconds / 60;
        } else {
          lessonDuration = Number(lessonDuration);
        }

        const attachments = [
          ...(pdfMap[index] || []),
          ...(lesson.attachments || [])
        ];

        return {
          title: lesson.title || `Lesson ${index + 1}`,
          video_url: combinedVideos, // Array of video URLs
          duration: lessonDuration,
          description: lesson.description || "",
          attachments: attachments,
        };
      });

      const lessonsWithoutVideos = processedLessons.filter((lesson, index) =>
        !lesson.video_url || lesson.video_url.length === 0
      );

      // if (lessonsWithoutVideos.length > 0) {
      //   const lessonIndices = lessonsWithoutVideos.map((_, index) => index).join(', ');
      //   return res.status(400).json({
      //     message: `Lessons at indices [${lessonIndices}] must have at least one video`
      //   });
      // }

      const newCourse = new Course({
        course_title,
        category,
        price,
        course_description,
        course_duration,
        lessons: processedLessons,
        course_image: req.files.course_image[0].location,
        course_pdf: coursePdfFile.location,
        course_type: 'Online'
      });

      await newCourse.save();

      console.log('Successfully created course with lessons:', processedLessons);

      const userNotification = new Notification({
        recipientType: "User",
        message: `New course Added by Creepy`,
        type: "new_course",
      });

      await userNotification.save();

      sendNotificationToClients("new_course", {
        message: `New course added by Creepy`,
      });

      return res
        .status(200)
        .json({ message: "Course created successfully", course: newCourse });
    });
  } catch (error) {
    console.error("Error in addCourse:", error.message);
    return res.status(500).json({ message: "Internal Server Error: " + error.message });
  }
};

const listCourses = async (req, res) => {
  try {
    const courses = await Course.find({}).populate("category");

    if (!courses) {
      return res.status(404).json({ message: "courses not found!" });
    }

    return res.status(200).json({ courses });
  } catch (error) {
    console.log(error.message);
    return res.status(500).josn({ message: error.message });
  }
};

const editCourse = async (req, res) => {
  try {
    upload(req, res, async (err) => {
      console.log('ello')
      if (err) {
        console.error("Upload Error:", err);
        return res.status(500).json({ message: "Error uploading files: " + err.message });
      }

      console.log(req.files,'files-requested')

      const { courseId } = req.params;
      const { course_title, course_description, price, category, lessons } = req.body;

      const course = await Course.findById(courseId);
      if (!course) return res.status(404).json({ message: "Course not found" });

      course.course_title = course_title || course.course_title;
      course.category = category || course.category;
      course.price = price || course.price;
      course.course_description = course_description || course.course_description;

      if (req.files?.course_image?.length > 0) {
        course.course_image = req.files.course_image[0].location;
      }

      if (req.files?.course_pdf?.length > 0) {
        course.course_pdf = req.files.course_pdf[0].location;
      }

      const parsedLessons = Array.isArray(lessons) ? lessons : JSON.parse(lessons);
      const videoFiles = req.files?.lesson_videos || [];
      const pdfFiles = req.files?.lesson_pdfs || [];

      // Map video files by lesson index
      const videoMapByLessonId = {};
      videoFiles.forEach((file) => {
        const match = file.originalname.match(/lesson_(\d+)_/);
        if (match) {
          const lessonIndex = parseInt(match[1]);
          if (!videoMapByLessonId[lessonIndex]) videoMapByLessonId[lessonIndex] = [];
          videoMapByLessonId[lessonIndex].push(file.location);
        } else {
          console.log(`Could not parse lesson index from filename: ${file.originalname}`);
        }
      });

      // Map PDF files by lesson index
      const pdfMapByLessonId = {};
      pdfFiles.forEach((pdf) => {
        const match = pdf.originalname.match(/lesson_(\d+)_/);
        if (match) {
          const lessonIndex = parseInt(match[1]);
          if (!pdfMapByLessonId[lessonIndex]) pdfMapByLessonId[lessonIndex] = [];
          pdfMapByLessonId[lessonIndex].push({ pdf_url: pdf.location });
        } else {
          console.log(`Could not parse lesson index from PDF filename: ${pdf.originalname}`);
        }
      });

      console.log('Video mapping by lesson index:', videoMapByLessonId);
      console.log('PDF mapping by lesson index:', pdfMapByLessonId);

      // Process each lesson
      parsedLessons.forEach((lesson, arrayIndex) => {
        let existingLesson = lesson._id && course.lessons.find((l) => l._id.toString() === lesson._id);

        const newVideos = videoMapByLessonId[arrayIndex] || [];
        const newPdfs = pdfMapByLessonId[arrayIndex] || [];

        console.log(`Processing lesson at array index ${arrayIndex}:`);
        console.log('New videos:', newVideos);
        console.log('New PDFs:', newPdfs);

        const existingVideoUrls = [];
        if (lesson.video_urls) {
          Object.values(lesson.video_urls).forEach(url => {
            if (url) existingVideoUrls.push(url);
          });
        }

        const oldVideos = Array.isArray(lesson.video_url) ? lesson.video_url : (lesson.video_url ? [lesson.video_url] : []);

        const combinedVideos = [
          ...(existingLesson?.video_url || []),
          ...newVideos,
          ...existingVideoUrls,
          ...oldVideos
        ].filter(Boolean);

        console.log(`Final combined videos for lesson ${arrayIndex}:`, combinedVideos);

        const attachments = [
          ...(existingLesson?.attachments || []),
          ...newPdfs,
          ...(lesson.attachments || [])
        ];

        if (existingLesson) {
          existingLesson.title = lesson.title || existingLesson.title;
          existingLesson.description = lesson.description || existingLesson.description;
          existingLesson.duration = lesson.duration || existingLesson.duration;
          existingLesson.video_url = combinedVideos;
          existingLesson.attachments = attachments;
        } else {
          course.lessons.push({
            _id: new mongoose.Types.ObjectId(),
            title: lesson.title || `Lesson ${arrayIndex + 1}`,
            description: lesson.description || "",
            duration: lesson.duration || 0,
            video_url: combinedVideos,
            attachments,
          });
        }
      });

      await course.save();
      res.status(200).json({ message: "Course updated successfully", course });
    });
  } catch (error) {
    console.error("Server Error:", error.message);
    res.status(500).json({ message: error.message });
  }
};


const getPurchasedCourses = async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId);

    if (!user) {
      return res.status(400).json({ message: "User not found!" });
    }

    if (user.user_type === "offline") {
      const access = await CourseAccess.findOne({ user: userId }).populate("course");
      if (!access || !access.course) {
        return res.status(404).json({ message: "Accessible course not found!" });
      }

      return res.status(200).json({
        purchases: [
          {
            courses: [{ course: access.course }],
            user,
          },
        ],
      });
    }

    let purchases = await Purchase.find({
      user: userId,
      isPaid: true,
    })
      .populate("courses.course")
      .populate("user");

    if (!purchases || purchases.length === 0) {
      return res
        .status(200)
        .json({ message: "No purchased courses found!", purchases: [] });
    }

    return res.status(200).json({ purchases });
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ message: "Internal Server Error", error: error.message });
  }
};


const markLessonAsCompleted = async (req, res) => {
  try {
    const { userId, courseId, lessonId, action } = req.body;

    let progress = await CourseProgress.findOne({
      user: userId,
      course: courseId,
    });

    if (!progress) {
      progress = new CourseProgress({
        user: userId,
        course: courseId,
        completedLessons: [],
        status: "Not Started",
      });
    }

    if (action === "start") {
      if (progress.status === "Not Started") {
        progress.status = "Ongoing";
        await progress.save();
      }
      return res.status(200).json({ progress });
    }

    if (action === "complete") {
      const isLessonAlreadyCompleted = progress.completedLessons.some(
        (lesson) => lesson.lessonId.toString() === lessonId && lesson.watched
      );

      if (isLessonAlreadyCompleted) {
        return res.status(400).json({ message: "Lesson already completed!" });
      }

      progress.completedLessons.push({
        lessonId,
        watched: true,
        watchedAt: new Date(),
      });

      const course = await Course.findById(courseId);

      if (!course) {
        return res.status(404).json({ message: "Course not found" });
      }

      const allLessonsCompleted = course.lessons.every((lesson) =>
        progress.completedLessons.some(
          (completed) => completed.lessonId.toString() === lesson._id.toString()
        )
      );

      if (allLessonsCompleted) {
        progress.status = "Completed";
      } else if (progress.status !== "Completed") {
        progress.status = "Ongoing";
      }

      await progress.save();

      return res.status(200).json({
        message: "Lesson marked as completed!",
        progress,
      });
    }

    return res.status(400).json({ message: "Invalid action type" });
  } catch (error) {
    console.error("Error marking lesson as completed:", error);
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

const checkCourseStatus = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user?._id;
    console.log(courseId, userId, "asdasd");
    if (!courseId || !mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({ message: "Invalid course ID" });
    }

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized: User ID missing" });
    }
    const progress = await CourseProgress.findOne({
      user: userId,
      course: courseId,
    });

    if (!progress) {
      return res.status(200).json({ status: "Not Started" });
    }

    return res
      .status(200)
      .json({ status: progress.status, qaSubmit: progress.qaSubmit });
  } catch (error) {
    console.error("Error checking course status:", error);
    return res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

const updateCoursesToNotStarted = async (req, res) => {
  try {
    const { courseIds } = req.body;
    const userId = req.user._id;

    if (!userId || !Array.isArray(courseIds) || courseIds.length === 0) {
      return res.status(400).json({ message: "Invalid request data" });
    }

    await Promise.all(
      courseIds.map(async (courseId) => {
        const courseProgress = await CourseProgress.findOne({
          user: userId,
          course: courseId,
        });

        if (!courseProgress) {
          return await CourseProgress.create({
            user: userId,
            course: courseId,
            completedLessons: [],
            status: "Not Started",
          });
        }

        if (courseProgress && courseProgress.status === "Not Started") {
          return;
        }
      })
    );

    return res
      .status(200)
      .json({ message: "Courses updated to Not Started where applicable" });
  } catch (error) {
    console.error("Error updating courses to Not Started:", error);
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

const getAllUserCoursesStatus = async (req, res) => {
  try {
    const userId = req.user._id;
    console.log(userId, "id");

    const progressList = await CourseProgress.find({ user: userId });

    const courseStatusMap = {};
    progressList.forEach((progress) => {
      console.log(progressList, "list");
      courseStatusMap[progress.course.toString()] = progress.status;
    });
    console.log(courseStatusMap, "mqap");

    return res.status(200).json(courseStatusMap);
  } catch (error) {
    console.error("Error fetching all courses' status:", error);
    return res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

const getAllCompletedUsers = async (req, res) => {
  try {
    const Allusers = await CourseProgress.find({ status: "Completed" })
      .populate("user")
      .populate("course");
    if (!Allusers) {
      return res.status(404).json({ message: "no completed users found!" });
    }
    return res.status(200).json(Allusers);
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ message: error.message });
  }
};

const viewCourseByAdmin = async (req, res) => {
  try {
    const { courseId } = req.params;

    const course = await Course.findById({ _id: courseId }).populate(
      "category"
    );

    if (!course) {
      return res.status(404).json({ message: "course not found!" });
    }

    return res.status(200).json({ course });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ message: error.message });
  }
};

const deleteLesson = async (req, res) => {
  try {
    const { courseId, lessonIds } = req.body;

    if (!courseId || !Array.isArray(lessonIds) || lessonIds.length === 0) {
      return res
        .status(400)
        .json({ message: "Course ID and lesson IDs are required!" });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: "Course not found!" });
    }

    const originalLessonCount = course.lessons.length;

    course.lessons = course.lessons.filter(
      (lesson) => !lessonIds.includes(lesson._id.toString())
    );

    if (course.lessons.length === originalLessonCount) {
      return res
        .status(404)
        .json({ message: "No matching lessons found to delete!" });
    }

    await course.save();

    return res.status(200).json({
      message: "Lessons deleted successfully!",
      remainingLessons: course.lessons.length,
    });
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ message: error.message });
  }
};

const updateQA = async (req, res) => {
  try {
    const { courseId } = req.body;

    const userId = req.user._id;

    if (!userId || !courseId) {
      return res.status(400).json({ message: "missing rwquired fields!!" });
    }

    const result = await CourseProgress.updateOne(
      { user: userId, course: courseId },
      { qaSubmit: true }
    );

    console.log(result, "result");

    if (result.matchedCount === 0) {
      return res.status(404).json({ message: "Progress not found!" });
    }

    return res.status(200).json({ message: "QA submitted successfully!" });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ message: error.message });
  }
};

const addOfflineCourse = async (req, res) => {
  try {
    upload(req, res, async (err) => {
      if (err) {
        console.error(err);
        return res
          .status(500)
          .json({ message: "Error uploading files: " + err.message });
      }
      console.log(req.body, 'req-body')


      if (!req.files.course_image || req.files.course_image.length === 0) {
        return res.status(400).json({ message: "Course image is required" });
      }

      const { courseName, syllabus, certificates, description, keyPoints, price, duration } = req.body;
      if (!courseName || !syllabus || !price || !description) {
        return res.status(400).json({ messsage: "missing required fields!!" })
      }

      const parsedSyllabus = JSON.parse(syllabus);
      const parsedKeyPoints = JSON.parse(keyPoints || "[]");

      const course = await Course.findOne({
        course_title: courseName,
        course_type: "Offline"
      })

      if (course) {
        return res.status(404).json({ message: "course with the same name already exists!!" })
      }

      const newCourse = new Course({
        course_title: courseName,
        syllabus: parsedSyllabus,
        certificates,
        course_description: description,
        keyPoints: parsedKeyPoints,
        price,
        course_duration: duration,
        course_image: req.files.course_image[0].location,
        course_type: 'Offline'
      })

      await newCourse.save();
      return res.status(200).json({ newCourse })
    })
  }
  catch (error) {
    console.log(error.message)
    return res.status(500).json({ message: error.message })
  }
}

const getOffline = async (req, res) => {
  try {
    const offlinecourses = await Course.find({ course_type: 'Offline' })
    if (!offlinecourses) {
      return res.status(404).json({ message: "courses not found" })
    }
    return res.status(200).json({ offlinecourses })
  }
  catch (error) {
    console.log(error.message)
    return res.status(500).json({ message: error.message })
  }
}

const viewOffline = async (req, res) => {
  try {
    const { id } = req.params;
    const offline = await Course.findById({
      _id: id,
      course_type: "Offline"
    })
    if (!offline) {
      return res.status(404).json({ message: "offline course not found!!" })
    }

    return res.status(200).json({ offline })
  }
  catch (error) {
    console.log(error.message)
    return res.status(500).json({ message: error.message })
  }
}

const deleteOffline = async (req, res) => {
  try {
    const { id } = req.params;
    const course = await Course.findById(id)
    if (!course) {
      return res.status(404).json({ message: "course not found!!" })
    }

    await Course.deleteOne({ _id: id })
    return res.status(200).json({ message: "course deleted successfully!" })
  }
  catch (error) {
    console.log(error.message)
    return res.status(500).json({ message: error.message })
  }
}

const editOfflineCourse = async (req, res) => {
  try {
    upload(req, res, async (err) => {
      if (err) {
        console.error(err);
        return res
          .status(500)
          .json({ message: "Error uploading files: " + err.message });
      }

      const { courseId, syllabus, keyPoints, certificates, course_description, price, course_duration } = req.body;
      console.log(req.body, 'boo')

      const course = await Course.findById(courseId);
      if (!course) {
        return res.status(404).json({ message: "Course not found!" });
      }

      if (req.files?.course_image?.length > 0) {
        course.course_image = req.files.course_image[0].location;
      }

      course.syllabus = Array.isArray(syllabus) ? syllabus : course.syllabus;
      course.keyPoints = Array.isArray(keyPoints) ? keyPoints : course.keyPoints;
      course.certificates = certificates || course.certificates;
      course.course_description = course_description || course.course_description;
      course.price = price || course.price;
      course.course_duration = course_duration || course.course_duration;

      await course.save();

      return res.status(200).json({ message: "Course updated successfully", course });
    })
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ message: error.message });
  }
};


module.exports = {
  getAllcourses,
  viewCoursesUser,
  deleteCourse,
  addCourse,
  listCourses,
  getPurchasedCourses,
  markLessonAsCompleted,
  checkCourseStatus,
  updateCoursesToNotStarted,
  getAllUserCoursesStatus,
  getAllCompletedUsers,
  editCourse,
  viewCourseByAdmin,
  deleteLesson,
  updateQA,
  addOfflineCourse,
  addOfflineCourse,
  getOffline,
  viewOffline,
  deleteOffline,
  editCourse,
  editOfflineCourse,
  viewCourse
};
