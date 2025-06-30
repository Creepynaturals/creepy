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

const uploadProgressTracker = (req, res, next) => {
  const contentLength = parseInt(req.headers['content-length'] || '0');
  
  if (contentLength > 0) {
    let received = 0;
    const startTime = Date.now();
    
    console.log(`📊 Starting upload: ${(contentLength / 1024 / 1024).toFixed(2)} MB`);
    
    // Track progress every 10% or every 30 seconds
    let lastProgress = 0;
    let lastLogTime = startTime;
    
    req.on('data', (chunk) => {
      received += chunk.length;
      const progress = Math.floor((received / contentLength) * 100);
      const currentTime = Date.now();
      
      // Log every 10% progress or every 30 seconds
      if (progress >= lastProgress + 10 || currentTime - lastLogTime > 30000) {
        const elapsedSeconds = Math.floor((currentTime - startTime) / 1000);
        const speed = received / 1024 / 1024 / (elapsedSeconds || 1); // MB/s
        const eta = Math.floor((contentLength - received) / (speed * 1024 * 1024)) || 0;
        
        console.log(`📈 Upload Progress: ${progress}% (${(received / 1024 / 1024).toFixed(1)}MB/${(contentLength / 1024 / 1024).toFixed(1)}MB) - Speed: ${speed.toFixed(1)} MB/s - ETA: ${eta}s`);
        
        lastProgress = progress;
        lastLogTime = currentTime;
      }
    });
    
    req.on('end', () => {
      const totalTime = Math.floor((Date.now() - startTime) / 1000);
      const avgSpeed = contentLength / 1024 / 1024 / (totalTime || 1);
      console.log(`✅ Upload completed in ${totalTime}s - Average speed: ${avgSpeed.toFixed(1)} MB/s`);
    });
    
    req.on('error', (err) => {
      console.error(`❌ Upload error after ${Math.floor((Date.now() - startTime) / 1000)}s:`, err.message);
    });
    
    req.on('timeout', () => {
      console.error(`⏰ Upload timeout after ${Math.floor((Date.now() - startTime) / 1000)}s`);
    });
  }
  
  next();
};

// Enhanced multer error handler
const enhancedMulterError = (error, req, res, next) => {
  console.error("=== MULTER ERROR DETAILS ===");
  console.error("Error type:", error.constructor.name);
  console.error("Error message:", error.message);
  console.error("Error code:", error.code);
  console.error("Field causing error:", error.field);
  console.error("Request URL:", req.originalUrl);
  console.error("Content-Length:", req.headers['content-length']);
  console.error("User-Agent:", req.headers['user-agent']);
  console.error("Timestamp:", new Date().toISOString());
  
  // Log memory usage at time of error
  const used = process.memoryUsage();
  console.error("Memory at error:", {
    rss: `${Math.round(used.rss / 1024 / 1024)} MB`,
    heapTotal: `${Math.round(used.heapTotal / 1024 / 1024)} MB`,
    heapUsed: `${Math.round(used.heapUsed / 1024 / 1024)} MB`,
  });
  console.error("============================");
  
  // Call your existing error handler
  if (typeof uploadErrorHandler === 'function') {
    uploadErrorHandler(error, req, res, next);
  } else {
    // Fallback error response
    if (!res.headersSent) {
      res.status(500).json({
        message: "Upload failed",
        error: error.message,
        timestamp: new Date().toISOString()
      });
    }
  }
};

module.exports = { uploadErrorHandler,enhancedMulterError, uploadProgressTracker} 
