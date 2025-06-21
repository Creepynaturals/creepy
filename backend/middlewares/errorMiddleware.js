// middlewares/uploadErrorHandler.js

const multer = require("multer");

const uploadErrorHandler = (err, req, res, next) => {
    console.log('heyy')
  if (err instanceof multer.MulterError) {
    console.error("❌ Multer Error:", err.code, err.message);
    return res.status(400).json({ message: err.message });
  }

  if (err) {
    console.error("❌ Unknown Upload Error:", err);
    return res.status(500).json({ message: "Something went wrong during file upload" });
  }

  next();
};

module.exports = uploadErrorHandler;
