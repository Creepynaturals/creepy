const Gallery = require("../models/galleryModel");
const { upload } = require("../helper/s3Helper");
const uploadGalleryImage = async (req, res) => {
  try {
    upload(req, res, async (err) => {
      if (err) {
        console.error("Upload error:", err);
        return res.status(500).json({
          message: err.message || "Error uploading file",
          errorDetails: {
            code: err.code,
            storageErrors: err.storageErrors,
          },
        });
      }

      console.log("Received files:", req.files);

      if (!req.files || !req.files.coverImage) {
        return res.status(400).json({
          message: "No files uploaded or incorrect field name",
          suggestion: "Ensure you're using 'coverImage' as the field name",
        });
      }

      const uploadedFiles = Array.isArray(req.files.coverImage)
        ? req.files.coverImage
        : [req.files.coverImage];

      console.log(
        "Processing files:",
        uploadedFiles.map((f) => ({
          originalname: f.originalname,
          size: f.size,
          location: f.location,
        }))
      );

      const galleryItems = await Promise.all(
        uploadedFiles.map(async (file) => {
          if (!file.location) {
            throw new Error(
              `File ${file.originalname} missing location property`
            );
          }
          return await Gallery.create({
            url: file.location,
            filename: file.originalname,
            size: file.size,
            mimetype: file.mimetype,
          });
        })
      );

      res.status(201).json({
        message: "Images uploaded successfully",
        count: galleryItems.length,
        data: galleryItems,
        urls: galleryItems.map((item) => item.url),
      });
    });
  } catch (error) {
    console.error("Error in uploadGalleryImage:", error);
    res.status(500).json({
      message: "Server error",
      error: error.message,
      stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
    });
  }
};

const getGalleryImages = async (req, res) => {
  try {
    const images = await Gallery.find().sort({ createdAt: -1 });
    res.json({
      count: images.length,
      data: images,
    });
  } catch (error) {
    console.error("Error in getGalleryImages:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const deleteGalleryImage = async (req, res) => {
  try {
    const { id } = req.params;

    const image = await Gallery.findByIdAndDelete(id);
    if (!image) {
      return res.status(404).json({ message: "Image not found" });
    }
    res.json({ message: "Image deleted successfully" });
  } catch (error) {
    console.error("Error in deleteGalleryImage:", error);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  uploadGalleryImage,
  getGalleryImages,
  deleteGalleryImage,
};
