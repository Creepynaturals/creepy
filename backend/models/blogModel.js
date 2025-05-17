const mongoose = require("mongoose");

const subSectionSchema = new mongoose.Schema({
  subtitle: String,
  subdescription: String,
});

const blogSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    imageUrl: { type: String },
    videoUrl: { type: String },
    sections: [subSectionSchema],
  },
  { timestamps: true }
);

const Blog = mongoose.model("Blog", blogSchema);
module.exports = Blog;
