const mongoose = require('mongoose');
const Course = require('../models/courseModel')


async function migrateVideoUrls() {
  try {
    await mongoose.connect('mongodb+srv://thasnimaskevaio:Fnv7DhLX80ShdyCl@cluster0.fuzfx.mongodb.net/creepy?retryWrites=true&w=majority&appName=Cluster0');
    
    const courses = await Course.find({});
    console.log(`Found ${courses.length} courses to check`);
    
    let migratedCount = 0;

    for (const course of courses) {
      let modified = false;

      course.lessons.forEach(lesson => {
        if (lesson.video_url && lesson.video_url.length > 0) {
          const firstItem = lesson.video_url[0];
          
          if (typeof firstItem === 'string') {
            lesson.video_url = lesson.video_url.map(url => ({
              video_url: url,
              vtt_url: null,
            }));
            modified = true;
          }
        }
      });

      if (modified) {
        await course.save();
        migratedCount++;
        console.log(`✓ Migrated course: ${course._id}`);
      }
    }

    console.log(`✅ Migration completed! ${migratedCount} courses migrated.`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

migrateVideoUrls();