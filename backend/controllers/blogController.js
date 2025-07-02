const Blog = require("../models/blogModel");
const Course = require('../models/courseModel')
const { upload } = require("../helper/s3Helper");

const createBlog = (req, res) => {
  upload(req, res, async (err) => {
    if (err)
      return res
        .status(400)
        .json({ message: "File upload failed", error: err.message });

    try {
      const { title, description, sections, course } = req.body;
      const existingCourse = await Course.findById(course)
      if (!existingCourse) {
        return res.status(404).json({ message: "course not found!!" })
      }

      const image = req.files?.image?.[0]?.location || "";
      const video = req.files?.video?.[0]?.location || "";

      const parsedSections =
        typeof sections === "string" ? JSON.parse(sections) : sections;

      const newBlog = new Blog({
        title,
        description,
        course: course,
        imageUrl: image,
        videoUrl: video,
        sections: parsedSections || [],
      });

      const savedBlog = await newBlog.save();
      res.status(201).json(savedBlog);
    } catch (error) {
      res
        .status(500)
        .json({ message: "Error creating blog", error: error.message });
    }
  });
};

const getAllBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find().sort({ createdAt: -1 });
    res.status(200).json(blogs);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching blogs", error: error.message });
  }
};

const getBlogById = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id).populate('course')
    console.log(blog,'blog')
    if (!blog) {
      return res.status(404).json({ message: "Blog not found" });
    }
    res.status(200).json(blog);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching blog", error: error.message });
  }
};

const updateBlog = (req, res) => {
  upload(req, res, async (err) => {
    if (err)
      return res
        .status(400)
        .json({ message: "File upload failed", error: err.message });

    try {
      const { title, description, sections, deleteExistingVideo, course } = req.body;
      const blogId = req.params.id;

      const existingBlog = await Blog.findById(blogId);
      const existingCourse = await Course.findById(course)
      if (!course) {
        return res.status(404).json({ message: "course not found" })
      }

      if (!existingBlog) {
        return res.status(404).json({ message: "Blog not found" });
      }

      const updateData = {
        title: title || existingBlog.title,
        description: description || existingBlog.description,
        course: course || existingBlog.course
      };

      if (req.files?.image?.[0]
        ?.location) {
        updateData.imageUrl = req.files.image[0].location;
      }

      if (req.files?.video?.[0]?.location) {
        updateData.videoUrl = req.files.video[0].location;
      } else if (
        deleteExistingVideo === "true" ||
        deleteExistingVideo === true
      ) {
        updateData.videoUrl = "";
      }

      if (sections) {
        const parsedSections =
          typeof sections === "string" ? JSON.parse(sections) : sections;
        updateData.sections = parsedSections;
      }

      const updatedBlog = await Blog.findByIdAndUpdate(blogId, updateData, {
        new: true,
        runValidators: true,
      });

      res.status(200).json(updatedBlog);
    } catch (error) {
      res
        .status(500)
        .json({ message: "Error updating blog", error: error.message });
    }
  });
};

const deleteBlog = async (req, res) => {
  try {
    const blog = await Blog.findByIdAndDelete(req.params.id);

    if (!blog) {
      return res.status(404).json({ message: "Blog not found" });
    }

    res.status(200).json({ message: "Blog deleted successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error deleting blog", error: error.message });
  }
};

module.exports = {
  createBlog,
  getAllBlogs,
  getBlogById,
  updateBlog,
  deleteBlog,
};
