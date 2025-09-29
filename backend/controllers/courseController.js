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

const { upload, deleteFileFromStorage, deleteVideoFromStorage, deleteLessonFromStorage } = require("../helper/s3Helper");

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
    console.log(courseId, 'coursess')

    const userId = req.user._id;
    console.log(userId, 'id')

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
    console.log(accessibleLessons, 'lessons')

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

    const videoUrls = course.lessons?.flatMap((lesson) =>
      Array.isArray(lesson.video_url) ? lesson.video_url : []
    );

    console.time("Delete Videos");

    await deleteVideoFromStorage(videoUrls);

    console.timeEnd('Delete Videos');

    await Course.findByIdAndDelete(courseId);
    return res.status(200).json({ message: "course deleted!" });

  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ message: error.message });
  }
};

const addCourse = async (req, res) => {
  try {
    console.log('hello')
    console.log(req.files)
    console.log("REQ BODY", req.body);
    console.log(req.body, 'body')
    const coursePdfFiles = req.files.course_pdfs || [];

    if (!req.files.course_image || req.files.course_image.length === 0) {
      return res.status(400).json({ message: "Course image is required" });
    }

    // if (!req.files.lesson_videos || req.files.lesson_videos.length === 0) {
    //   return res
    //     .status(400)
    //     .json({ message: "At least one lesson video must be uploaded" });
    // }

    if (!coursePdfFiles || coursePdfFiles.length === 0) {
      return res.status(400).json({ message: "At least one course PDF is required" });
    }

    for (const pdfFile of coursePdfFiles) {
      if (pdfFile.mimetype !== "application/pdf") {
        return res.status(400).json({
          message: `File ${pdfFile.originalname} must be a PDF file`
        });
      }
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
      course_type,
      course_description,
      price,
      course_duration,
      category,
      lessons,
      qanda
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



    const processedLessons = parsedLessons.map((lesson, index) => {
      const newVideos = videoMap[index] || []; // array of video file URLs
      const vttFiles = req.files?.lesson_vtts || []; // <-- assume you upload vtt files also
      console.log(vttFiles,'vtt')

      // Map vtt files by lesson + video
      const vttMap = {};
      vttFiles.forEach((file) => {
        const match = file.originalname.match(/lesson_(\d+)_video_(\d+)\.vtt/);
        if (match) {
          const lessonIndex = parseInt(match[1]);
          const videoIndex = parseInt(match[2]);
          if (!vttMap[lessonIndex]) vttMap[lessonIndex] = {};
          vttMap[lessonIndex][videoIndex] = file.location; // s3 url for vtt
        }
      });

      const existingVideoUrls = [];
      if (lesson.video_urls) {
        Object.values(lesson.video_urls).forEach(url => {
          if (url) existingVideoUrls.push(url);
        });
      }

      const oldVideos = Array.isArray(lesson.video_url)
        ? lesson.video_url
        : (lesson.video_url ? [lesson.video_url] : []);

      // Merge everything → but turn into objects
      const combinedVideos = [
        ...newVideos,
        ...existingVideoUrls,
        ...oldVideos
      ]
        .filter(Boolean)
        .map((video, vidIndex) => {
          // If it's already object, keep as is
          if (typeof video === "object" && video.url) return video;
          // Else wrap into { url, vtt }
          return {
            url: video,
            vtt: vttMap[index]?.[vidIndex] || null,
            title: `Lesson ${index + 1} Video ${vidIndex + 1}`
          };
        });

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
        video_url: combinedVideos,
        duration: lessonDuration,
        description: lesson.description || "",
        attachments: attachments,
      };
    });

    let processedQandA = [];

    try {
      const parsedQandA = Array.isArray(qanda) ? qanda : JSON.parse(qanda || '[]');

      console.log('Parsed Q&A:', parsedQandA);

      if (parsedQandA && parsedQandA.length > 0) {
        processedQandA = parsedQandA.map((qa, index) => {
          if (!qa.question || !qa.options || !qa.correctAnswer) {
            throw new Error(`Q&A item ${index + 1} is missing question, answer, options, or correct answer.`);
          }

          if (!Array.isArray(qa.options) || qa.options.length < 2) {
            throw new Error(`Q&A item ${index + 1} must have at least two options.`);
          }

          if (!qa.options.includes(qa.correctAnswer)) {
            throw new Error(`Q&A item ${index + 1}'s correct answer is not among the provided options.`);
          }

          if (qa.question.length > 500) {
            throw new Error(`Q&A item ${index + 1} question exceeds 500 characters`);
          }

          if (qa.correctAnswer.length > 2000) {
            throw new Error(`Q&A item ${index + 1} answer exceeds 2000 characters`);
          }

          const trimmedOptions = qa.options.map(option => option.trim());
          const trimmedCorrectAnswer = qa.correctAnswer.trim();

          return {
            question: qa.question,
            options: trimmedOptions, // Store trimmed options
            correctAnswer: trimmedCorrectAnswer, // Store trimmed correct answer
            category: qa.category || 'General',
            isActive: qa.isActive !== undefined ? qa.isActive : true,
            order: qa.order || index + 1
          };
        });

        console.log('Processed Q&A:', processedQandA);
      }
    } catch (parseError) {
      console.error('Error parsing Q&A:', parseError);
      return res.status(400).json({
        message: `Invalid Q&A data: ${parseError.message}`
      });
    }

    const coursePdfUrls = coursePdfFiles.map(pdfFile => pdfFile.location);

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
      course_pdf: coursePdfUrls,
      course_type: 'Online',
      type: course_type,
      qanda: processedQandA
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
    req.setTimeout(600000);
    res.setTimeout(600000);

    console.log('=== COURSE EDIT DEBUG START ===');
    console.log('Request timestamp:', new Date().toISOString());
    console.log('Files received:', req.files ? Object.keys(req.files) : 'No files');

    if (req.files) {
      Object.keys(req.files).forEach(key => {
        console.log(`${key}: ${req.files[key].length} files`);
      });
    }

    const { courseId } = req.params;
    console.log(req.body, 'body')

    const { course_title, course_description, price, category, lessons, duration, qanda, course_type } = req.body;

    const course = await Course.findById(courseId)
    console.log(course, 'course')
    if (!course) return res.status(404).json({ message: "Course not found" });


    course.course_title = course_title || course.course_title;
    course.category =
      category && mongoose.Types.ObjectId.isValid(category)
        ? category
        : course.category;

    course.price = price || course.price;
    course.course_description = course_description || course.course_description;
    course.course_duration = duration || course.course_duration;
    course.type = course_type || course.course_type;

    if (req.files?.course_image?.length > 0) {
      course.course_image = req.files.course_image[0].location;
    }


    if (req.files?.course_pdfs?.length > 0) {
      const newPdfUrls = req.files.course_pdfs.map(file => file.location);

      if (!Array.isArray(course.course_pdf)) {
        course.course_pdf = course.course_pdf ? [course.course_pdf] : [];
      }

      newPdfUrls.forEach((url) => {
        if (!course.course_pdf.includes(url)) {
          course.course_pdf.push(url);
        }
      });
    }

    console.log(qanda, 'qanda')

    if (qanda) {
      try {
        const parsedQandA = Array.isArray(qanda) ? qanda : JSON.parse(qanda || '[]');
        console.log(parsedQandA, 'parsedQandA')
        console.log('Parsed Q&A for update:', parsedQandA.length);

        course.qanda = parsedQandA.map((qaItem, index) => {
          if (!qaItem.question || !qaItem.correctAnswer || !qaItem.options || !Array.isArray(qaItem.options) || qaItem.options.length < 2) {
            throw new Error(`Q&A item ${index + 1} is missing required fields (question, answer, correct answer, or options) or they are not of the correct type.`);
          }

          if (qaItem.question.length > 500) {
            throw new Error(`Q&A item ${index + 1} question exceeds 500 characters`);
          }
          if (qaItem.correctAnswer.length > 2000) {
            throw new Error(`Q&A item ${index + 1} answer exceeds 2000 characters`);
          }

          const trimmedOptions = qaItem.options.map(option => {
            if (option.trim() === '') {
              throw new Error(`Q&A item ${index + 1}: option cannot be empty or invalid type.`);
            }
            return option.trim();
          });

          const trimmedCorrectAnswer = qaItem.correctAnswer.trim();
          if (!trimmedOptions.includes(trimmedCorrectAnswer)) {
            throw new Error(`Q&A item ${index + 1}'s correct answer is not among the provided options.`);
          }

          return {
            question: qaItem.question.trim(),
            options: trimmedOptions,
            correctAnswer: trimmedCorrectAnswer,
            isActive: qaItem.isActive !== undefined ? qaItem.isActive : true,
            order: qaItem.order !== undefined ? qaItem.order : (index + 1)
          };
        });

        console.log(`Final Q&A items count: ${course.qanda.length}`);

      } catch (parseError) {
        console.error('Error parsing or processing Q&A:', parseError);
        return res.status(400).json({
          message: `Invalid Q&A data: ${parseError.message}`
        });
      }
    } else {
      // If qanda is not provided in the request body, you might want to clear it
      // or keep existing based on your business logic. Assuming you want to keep existing
      // if no qanda data is sent. If you want to clear it, uncomment:
      // course.qanda = [];
      console.log('Q&A data not provided in request. Keeping existing Q&A.');
    }


    let parsedLessons = [];
    try {
      parsedLessons = Array.isArray(lessons) ? lessons : JSON.parse(lessons);
      console.log('Successfully parsed lessons:', parsedLessons.length);
    } catch (parseError) {
      console.error('Error parsing lessons:', parseError);
      return res.status(400).json({ message: "Invalid lessons data format" });
    }

    const videoFiles = req.files?.lesson_videos || [];
    const pdfFiles = req.files?.lesson_pdfs || [];

    console.log('Video files to process:', videoFiles.length);
    console.log('PDF files to process:', pdfFiles.length);

    const videoMapByLessonIndex = {};
    const pdfMapByLessonIndex = {};

    videoFiles.forEach((file, index) => {
      console.log(`Processing video file ${index + 1}/${videoFiles.length}: ${file.originalname}`);
      const match = file.originalname.match(/lesson_(\d+)_/);
      if (match) {
        const lessonIndex = parseInt(match[1]);
        if (!videoMapByLessonIndex[lessonIndex]) {
          videoMapByLessonIndex[lessonIndex] = [];
        }
        videoMapByLessonIndex[lessonIndex].push(file.location);
        console.log(`✓ Mapped video to lesson ${lessonIndex}`);
      } else {
        console.warn(`⚠️ Could not parse lesson index from filename: ${file.originalname}`);
      }
    });

    pdfFiles.forEach((pdf, index) => {
      console.log(`Processing PDF file ${index + 1}/${pdfFiles.length}: ${pdf.originalname}`);
      const match = pdf.originalname.match(/lesson_(\d+)_/);
      if (match) {
        const lessonIndex = parseInt(match[1]);
        if (!pdfMapByLessonIndex[lessonIndex]) {
          pdfMapByLessonIndex[lessonIndex] = [];
        }
        pdfMapByLessonIndex[lessonIndex].push({ pdf_url: pdf.location });
        console.log(`✓ Mapped PDF to lesson ${lessonIndex}`);
      } else {
        console.warn(`⚠️ Could not parse lesson index from PDF filename: ${pdf.originalname}`);
      }
    });

    console.log('Video mapping summary:', Object.keys(videoMapByLessonIndex).map(key => `Lesson ${key}: ${videoMapByLessonIndex[key].length} videos`));
    console.log('PDF mapping summary:', Object.keys(pdfMapByLessonIndex).map(key => `Lesson ${key}: ${pdfMapByLessonIndex[key].length} PDFs`));

    const BATCH_SIZE = 3;
    console.log(`Processing ${parsedLessons.length} lessons in batches of ${BATCH_SIZE}`);

    for (let batchStart = 0; batchStart < parsedLessons.length; batchStart += BATCH_SIZE) {
      const batchEnd = Math.min(batchStart + BATCH_SIZE, parsedLessons.length);
      const currentBatch = parsedLessons.slice(batchStart, batchEnd);

      console.log(`Processing batch ${Math.floor(batchStart / BATCH_SIZE) + 1}: lessons ${batchStart} to ${batchEnd - 1}`);

      for (let i = 0; i < currentBatch.length; i++) {
        const arrayIndex = batchStart + i;
        const lesson = currentBatch[i];

        console.log(`\n--- Processing lesson ${arrayIndex} (ID: ${lesson._id || 'NEW'}) ---`);

        let existingLesson = null;
        if (lesson._id) {
          existingLesson = course.lessons.find((l) => l._id.toString() === lesson._id);
          console.log('Existing lesson found:', !!existingLesson);
        }

        const newVideosForThisLesson = videoMapByLessonIndex[arrayIndex] || [];
        const newPdfsForThisLesson = pdfMapByLessonIndex[arrayIndex] || [];

        console.log(`New videos for lesson ${arrayIndex}:`, newVideosForThisLesson.length);
        console.log(`New PDFs for lesson ${arrayIndex}:`, newPdfsForThisLesson.length);

        // Build final videos array
        let finalVideos = [];

        // Add existing videos
        if (existingLesson && existingLesson.video_url) {
          finalVideos = [...existingLesson.video_url];
          console.log(`Added ${finalVideos.length} existing videos`);
        }

        // Add videos from lesson.video_urls object
        if (lesson.video_urls && typeof lesson.video_urls === 'object') {
          const videoUrlsArray = Object.values(lesson.video_urls).filter(url => url && url.trim());
          videoUrlsArray.forEach(url => {
            if (!finalVideos.includes(url)) {
              finalVideos.push(url);
            }
          });
          console.log(`Added ${videoUrlsArray.length} videos from video_urls object`);
        }

        // Add videos from lesson.video_url
        if (lesson.video_url) {
          const singleVideoUrls = Array.isArray(lesson.video_url) ? lesson.video_url : [lesson.video_url];
          singleVideoUrls.forEach(url => {
            if (url && url.trim() && !finalVideos.includes(url)) {
              finalVideos.push(url);
            }
          });
          console.log(`Added ${singleVideoUrls.length} videos from video_url`);
        }

        // Add newly uploaded videos
        newVideosForThisLesson.forEach(url => {
          if (!finalVideos.includes(url)) {
            finalVideos.push(url);
          }
        });
        console.log(`Added ${newVideosForThisLesson.length} newly uploaded videos`);

        // Build final attachments array
        let finalAttachments = [];

        // Add existing attachments
        if (existingLesson && existingLesson.attachments) {
          finalAttachments = [...existingLesson.attachments];
          console.log(`Added ${finalAttachments.length} existing attachments`);
        }

        // Add attachments from lesson data
        if (lesson.attachments && Array.isArray(lesson.attachments)) {
          lesson.attachments.forEach(attachment => {
            if (attachment.pdf_url && !finalAttachments.some(a => a.pdf_url === attachment.pdf_url)) {
              finalAttachments.push(attachment);
            }
          });
        }

        // Add newly uploaded PDFs
        newPdfsForThisLesson.forEach(pdf => {
          if (!finalAttachments.some(a => a.pdf_url === pdf.pdf_url)) {
            finalAttachments.push(pdf);
          }
        });
        console.log(`Final attachments count: ${finalAttachments.length}`);

        console.log(`Final lesson ${arrayIndex} summary:`);
        console.log(`- Videos: ${finalVideos.length}`);
        console.log(`- Attachments: ${finalAttachments.length}`);

        // Update or create lesson
        if (existingLesson) {
          console.log(`Updating existing lesson ${arrayIndex}`);
          existingLesson.title = lesson.title || existingLesson.title;
          existingLesson.description = lesson.description || existingLesson.description;
          existingLesson.duration = lesson.duration || existingLesson.duration;
          existingLesson.video_url = finalVideos;
          existingLesson.attachments = finalAttachments;
        } else {
          console.log(`Creating new lesson ${arrayIndex}`);
          course.lessons.push({
            _id: new mongoose.Types.ObjectId(),
            title: lesson.title || `Lesson ${arrayIndex + 1}`,
            description: lesson.description || "",
            duration: lesson.duration || 0,
            video_url: finalVideos,
            attachments: finalAttachments,
          });
        }
      }

      // Add small delay between batches to prevent overwhelming the system
      if (batchEnd < parsedLessons.length) {
        console.log('Pausing briefly before next batch...');
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }

    console.log('\n=== SAVING COURSE ===');
    console.log('Total lessons after processing:', course.lessons.length);
    console.log('Save started at:', new Date().toISOString());

    try {
      await course.save({
        timeout: 300000, // 5 minutes
        validateBeforeSave: true
      });
      console.log('Course saved successfully at:', new Date().toISOString());
    } catch (saveError) {
      console.error('Error saving course:', saveError);
      throw new Error(`Failed to save course: ${saveError.message}`);
    }

    console.log('=== COURSE EDIT DEBUG END ===\n');

    res.status(200).json({
      message: "Course updated successfully",
      course: {
        _id: course._id,
        course_title: course.course_title,
        lessons_count: course.lessons.length,
        total_videos: course.lessons.reduce((sum, lesson) => sum + (lesson.video_url?.length || 0), 0),
        total_attachments: course.lessons.reduce((sum, lesson) => sum + (lesson.attachments?.length || 0), 0)
      }
    });

  } catch (error) {
    console.error("=== COURSE EDIT ERROR ===");
    console.error("Error occurred at:", new Date().toISOString());
    console.error("Error message:", error.message);
    console.error("Error stack:", error.stack);
    console.error("========================");

    res.status(500).json({
      message: "Failed to update course",
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
};

const deleteLessonVideos = async (req, res) => {
  try {
    console.log('Deleting video...');
    const { lessonId, courseId } = req.params;
    console.log('Params:', req.params);
    console.log('Request body:', req.body);

    const { videoUrl } = req.body;

    if (!videoUrl) {
      return res.status(400).json({ message: "Video URL is required" });
    }

    console.log('Video URL to delete:', videoUrl);

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: "Course not found!" });
    }

    const lesson = course.lessons.find(l => l._id.toString() === lessonId);
    if (!lesson) {
      return res.status(404).json({ message: "Lesson not found!" });
    }

    if (!lesson.video_url || !lesson.video_url.includes(videoUrl)) {
      return res.status(404).json({ message: "Video not found in lesson!" });
    }

    console.log('Current video URLs:', lesson.video_url);
    console.log('Removing URL:', videoUrl);

    const updatedCourse = await Course.findOneAndUpdate(
      {
        _id: courseId,
        'lessons._id': lessonId
      },
      {
        $pull: { 'lessons.$.video_url': videoUrl }
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!updatedCourse) {
      return res.status(404).json({ message: "Failed to update course!" });
    }

    const updatedLesson = updatedCourse.lessons.find(
      lesson => lesson._id.toString() === lessonId
    );

    try {
      await deleteLessonFromStorage(videoUrl);
    } catch (storageError) {
      console.error('Failed to delete attachment from storage:', storageError);
    }

    console.log('Updated video URLs:', updatedLesson.video_url);

    return res.status(200).json({
      message: "Video deleted successfully",
      lesson: updatedLesson,
      remainingVideos: updatedLesson.video_url.length
    });

  } catch (error) {
    console.error('Error deleting video:', error);
    return res.status(500).json({
      message: "Internal server error",
      error: error.message
    });
  }
};

const deleteAttachmentFromLesson = async (req, res) => {
  try {
    const { lessonId, courseId } = req.params;
    const { attachmentUrl } = req.body;

    console.log('Delete attachment request:', { lessonId, courseId, attachmentUrl });

    if (!attachmentUrl) {
      return res.status(400).json({
        success: false,
        message: "Attachment URL is required"
      });
    }

    if (!mongoose.Types.ObjectId.isValid(courseId) || !mongoose.Types.ObjectId.isValid(lessonId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID or lesson ID"
      });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found"
      });
    }

    const lesson = course.lessons.id(lessonId);
    if (!lesson) {
      return res.status(404).json({
        success: false,
        message: "Lesson not found"
      });
    }

    const attachmentIndex = lesson.attachments.findIndex(
      attachment => attachment.pdf_url === attachmentUrl
    );

    if (attachmentIndex === -1) {
      return res.status(404).json({
        success: false,
        message: "Attachment not found in lesson"
      });
    }

    lesson.attachments.splice(attachmentIndex, 1);

    await course.save();

    try {
      await deleteFileFromStorage(attachmentUrl);
    } catch (storageError) {
      console.error('Failed to delete attachment from storage:', storageError);
      // Don't fail the request if storage deletion fails
    }

    res.status(200).json({
      success: true,
      message: "Attachment deleted successfully",
      lesson: lesson
    });

  } catch (error) {
    console.error('Error deleting attachment:', error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message
    });
  }
};


const deleteCoursePdf = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { pdfUrl } = req.body;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    if (!Array.isArray(course.course_pdf)) {
      return res.status(400).json({ message: 'No PDF array found on course' });
    }

    const updatedPdfs = course.course_pdf.filter(url => url !== pdfUrl);

    await Course.findByIdAndUpdate(courseId, {
      course_pdf: updatedPdfs,
    });

    try {
      await deleteFileFromStorage(pdfUrl);
    } catch (storageError) {
      console.error('Failed to delete PDF from storage:', storageError);
    }

    return res.status(200).json({ message: "PDF deleted successfully" });

  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ message: error.message });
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
      const access = await CourseAccess.find({ user: userId }).populate("course");
      console.log(access, 'access-course')
      if (access.length === 0) {
        return res.status(404).json({ message: "Accessible course not found!" });
      }

      return res.status(200).json({
        purchases: [
          {
            courses: access.map((a) => ({ course: a.course })),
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
  const maxRetries = 3;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const { userId, courseId, lessonId, action, totalVideos } = req.body;

      let courseProgress = await CourseProgress.findOne({
        user: userId,
        course: courseId
      });

      if (!courseProgress) {
        courseProgress = new CourseProgress({
          user: userId,
          course: courseId,
          completedLessons: [],
          status: "Not Started"
        });
      }

      const course = await Course.findById(courseId);

      // Remove duplicate lessons
      const uniqueLessons = [];
      const seenLessons = new Set();

      for (const lesson of courseProgress.completedLessons) {
        const lessonIdStr = lesson.lessonId.toString();
        if (!seenLessons.has(lessonIdStr)) {
          seenLessons.add(lessonIdStr);
          uniqueLessons.push(lesson);
        }
      }

      courseProgress.completedLessons = uniqueLessons;

      let lessonProgress = courseProgress.completedLessons.find(
        lesson => lesson.lessonId.toString() === lessonId.toString()
      );

      if (!lessonProgress) {
        lessonProgress = {
          lessonId: lessonId,
          status: "not_started",
          watched: false,
          watchedAt: null,
          startedAt: null,
          videoProgress: {
            currentVideoIndex: 0,
            totalVideos: totalVideos || 0,
            completedVideos: new Map()
          }
        };
        courseProgress.completedLessons.push(lessonProgress);
      }

      const now = new Date();

      switch (action) {
        case "start":
          if (lessonProgress.status === "not_started") {
            lessonProgress.status = "ongoing";
            lessonProgress.startedAt = now;
            if (courseProgress.status === "Not Started") {
              courseProgress.status = "Ongoing";
            }
          }
          break;

        case "complete":
          lessonProgress.status = "completed";
          lessonProgress.watched = true;
          lessonProgress.watchedAt = now;

          const totalLessons = course.lessons.length;
          const completedLessonsCount = courseProgress.completedLessons.filter(
            lesson => lesson.status === "completed"
          ).length;

          if (completedLessonsCount === totalLessons) {
            courseProgress.status = "Completed";
          } else {
            courseProgress.status = "Ongoing";
          }
          break;

        default:
          return res.status(400).json({ message: "Invalid action" });
      }

      await courseProgress.save();

      res.json({
        message: "Lesson status updated successfully",
        progress: {
          status: courseProgress.status,
          lessonStatus: lessonProgress.status,
          completedLessons: courseProgress.completedLessons.filter(
            lesson => lesson.status === "completed"
          ).length,
          totalLessons: course?.lessons?.length || 0,
          videoProgress: lessonProgress.videoProgress
        }
      });

      return;

    } catch (error) {
      if (error.name === 'VersionError' && attempt < maxRetries - 1) {
        console.log(`Retry attempt ${attempt + 1} due to version conflict`);
        await new Promise(resolve => setTimeout(resolve, 100));
        continue;
      }

      console.error("Error updating lesson status:", error);
      res.status(500).json({ message: "Internal server error" });
      return;
    }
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

const markVideoAsCompleted = async (req, res) => {
  const maxRetries = 3;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const { userId, courseId, lessonId, videoIndex, watchTime } = req.body;

      // Validation
      if (!userId || !courseId || !lessonId || videoIndex === undefined) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      let courseProgress = await CourseProgress.findOne({
        user: userId,
        course: courseId
      });

      if (!courseProgress) {
        courseProgress = new CourseProgress({
          user: userId,
          course: courseId,
          completedLessons: [],
          status: "Not Started"
        });
      }

      // Find or create lesson progress
      let lessonProgress = courseProgress.completedLessons.find(
        lesson => lesson.lessonId.toString() === lessonId.toString()
      );

      if (!lessonProgress) {
        lessonProgress = {
          lessonId: lessonId,
          status: "not_started",
          watched: false,
          watchedAt: null,
          startedAt: null,
          videoProgress: {
            currentVideoIndex: 0,
            totalVideos: 0,
            completedVideos: new Map()
          }
        };
        courseProgress.completedLessons.push(lessonProgress);
      }

      const now = new Date();

      if (!lessonProgress.videoProgress) {
        lessonProgress.videoProgress = {
          currentVideoIndex: 0,
          totalVideos: 0,
          completedVideos: new Map()
        };
      }

      lessonProgress.videoProgress.completedVideos.set(videoIndex.toString(), {
        completed: true,
        completedAt: now,
        watchTime: watchTime || 0
      });

      if (videoIndex >= lessonProgress.videoProgress.currentVideoIndex) {
        lessonProgress.videoProgress.currentVideoIndex = videoIndex + 1;
      }

      if (lessonProgress.status === "not_started") {
        lessonProgress.status = "ongoing";
        lessonProgress.startedAt = now;
      }

      if (courseProgress.status === "Not Started") {
        courseProgress.status = "Ongoing";
      }

      await courseProgress.save();

      res.json({
        message: "Video marked as completed successfully",
        progress: {
          lessonId: lessonId,
          videoIndex: videoIndex,
          currentVideoIndex: lessonProgress.videoProgress.currentVideoIndex,
          completedVideos: Object.fromEntries(lessonProgress.videoProgress.completedVideos),
          lessonStatus: lessonProgress.status
        }
      });

      return;

    } catch (error) {
      if (error.name === 'VersionError' && attempt < maxRetries - 1) {
        console.log(`Retry attempt ${attempt + 1} due to version conflict`);
        await new Promise(resolve => setTimeout(resolve, 100));
        continue;
      }

      console.error("Error marking video as completed:", error);
      res.status(500).json({ message: "Internal server error" });
      return;
    }
  }
};

const getVideoProgress = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { userId } = req.query;

    const courseProgress = await CourseProgress.findOne({
      user: userId,
      course: courseId
    }).populate('course');
    console.log(courseProgress, 'progr')

    if (!courseProgress) {
      return res.json({
        completedVideos: {},
        totalCompletedVideos: 0
      });
    }

    const completedVideos = {};
    let totalCompletedVideos = 0;

    courseProgress.completedLessons.forEach(lesson => {
      if (lesson.videoProgress && lesson.videoProgress.completedVideos) {
        completedVideos[lesson.lessonId.toString()] = {};

        for (const [videoIndex, videoData] of lesson.videoProgress.completedVideos) {
          if (videoData.completed) {
            completedVideos[lesson.lessonId.toString()][videoIndex] = true;
            totalCompletedVideos++;
          }
        }
      }
    });

    res.json({
      completedVideos,
      totalCompletedVideos,
      courseStatus: courseProgress.status
    });

  } catch (error) {
    console.error("Error fetching video progress:", error);
    res.status(500).json({ message: "Internal server error" });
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

const deleteLessons = async (req, res) => {
  try {
    const { lessonId, courseId } = req.params;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: "Course not found!" });
    }

    const lesson = course.lessons.find(
      (lesson) => lesson._id.toString() === lessonId
    );

    if (!lesson) {
      return res.status(404).json({ message: "Lesson not found!" });
    }

    // Get lesson video URLs to delete
    const videoUrls = lesson.video_url || [];

    // Remove lesson from course
    await Course.findByIdAndUpdate(courseId, {
      $pull: { lessons: { _id: lessonId } },
    });

    // Remove lesson videos from storage
    for (const video of videoUrls) {
      await deleteVideoFromStorage(video); // <- your custom function
    }

    return res.status(200).json({ message: "Lesson and associated videos deleted." });

  } catch (error) {
    console.error(error);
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

const getLessonStatuses = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { userId } = req.user._id;

    const courseProgress = await CourseProgress.findOne({
      user: userId,
      course: courseId
    });

    if (!courseProgress) {
      return res.json({ lessonStatuses: {} });
    }

    const lessonStatuses = {};
    courseProgress.completedLessons.forEach(lesson => {
      lessonStatuses[lesson.lessonId.toString()] = lesson.status;
    });

    res.json({
      lessonStatuses,
      courseStatus: courseProgress.status
    });

  } catch (error) {
    console.error("Error fetching lesson statuses:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const getCourseWithProgress = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { userId } = req.query;

    const course = await Course.findById(courseId);
    const courseProgress = await CourseProgress.findOne({
      user: userId,
      course: courseId
    });

    const lessonsWithProgress = course.lessons.map(lesson => {
      const lessonProgress = courseProgress?.completedLessons.find(
        progress => progress.lessonId.toString() === lesson._id.toString()
      );

      return {
        ...lesson.toObject(),
        progress: {
          status: lessonProgress?.status || "not_started",
          watchedAt: lessonProgress?.watchedAt,
          startedAt: lessonProgress?.startedAt,
          videoProgress: lessonProgress?.videoProgress
        }
      };
    });

    res.json({
      course: {
        ...course.toObject(),
        lessons: lessonsWithProgress
      },
      progress: {
        status: courseProgress?.status,
        completedLessons: courseProgress?.completedLessons.length || 0,
        totalLessons: course.lessons.length
      }
    });

  } catch (error) {
    console.error("Error fetching course with progress:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const getWorkshopCourses = async (req, res) => {
  try {
    const workshops = await Course.find({ type: 'workshop' }).populate('category', 'name')
    if (!workshops) {
      return res.status(404).json({ message: "workshops not found!" })
    }
    return res.status(200).json({ workshops })
  }
  catch (error) {
    console.log(error.message)
    return res.status(500).json({ message: error.message })
  }
}

const viewWorkshop = async (req, res) => {
  try {
    const { courseId } = req.params;
    const course = await Course.findById(courseId)
    if (!course) {
      return res.status(404).json({ message: "workshop not found!!" })
    }

    return res.status(200).json({ course })
  }
  catch (error) {
    console.log(error.message)
    return res.status(500).json({ message: error.message })
  }
}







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
  updateQA,
  addOfflineCourse,
  addOfflineCourse,
  getOffline,
  viewOffline,
  deleteOffline,
  editCourse,
  editOfflineCourse,
  viewCourse,
  deleteLessonVideos,
  deleteAttachmentFromLesson,
  deleteCoursePdf,
  deleteLessons,
  getLessonStatuses,
  getCourseWithProgress,
  getVideoProgress,
  markVideoAsCompleted,
  getWorkshopCourses,
  viewWorkshop
};
