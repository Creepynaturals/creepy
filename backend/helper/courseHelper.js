const CourseAccess = require("../models/accessModel");

const getAccessibleLessons = async (userId, courseId) => {
    try {
        const accessRecord = await CourseAccess.findOne({ user: userId, course: courseId });
        console.log(accessRecord,'recprs')

        if (!accessRecord) {
            return []; 
        }

        const accessibleLessons = accessRecord.grantedLessons.filter(lesson => {
            if (lesson.accessExpiresAt) {
                return new Date() <= new Date(lesson.accessExpiresAt);
            }
            return true;
        });

        return accessibleLessons.map(lesson => lesson.lessonId);
    } catch (error) {
        console.error("Error checking lesson access:", error.message);
        return [];
    }
};

module.exports = { getAccessibleLessons };
