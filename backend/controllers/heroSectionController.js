const HeroSection = require("../models/heroSectionModel");
const { upload } = require("../helper/s3Helper");

const getHeroSection = async (req, res) => {
  try {
    let heroSection = await HeroSection.findOne();

    if (!heroSection) {
      heroSection = await HeroSection.create({});
    }

    res.status(200).json({
      success: true,
      data: heroSection,
    });
  } catch (error) {
    console.error("Error fetching hero section:", error);
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
};

const updateHeroSection = async (req, res) => {
  try {
    upload(req, res, async (err) => {
      if (err) {
        console.error("Upload error:", err);
        return res.status(500).json({
          success: false,
          message: err.message || "Error uploading file",
          error: err
        });
      }

      console.log("Request body:", req.body);
      
      let points = [];
      
      const pointsKeys = Object.keys(req.body).filter(key => key.match(/^points\[\d+\]$/));
      
      if (pointsKeys.length > 0) {
        console.log("Found numbered points keys:", pointsKeys);
        
        points = pointsKeys
          .sort((a, b) => {
            const indexA = parseInt(a.match(/\[(\d+)\]/)[1]);
            const indexB = parseInt(b.match(/\[(\d+)\]/)[1]);
            return indexA - indexB;
          })
          .map(key => req.body[key])
          .filter(point => point && point.trim() !== ''); 
      } 
      else if (req.body.points) {
        console.log("Found points as possible JSON:", req.body.points);
        
        if (typeof req.body.points === 'string') {
          try {
            const parsedPoints = JSON.parse(req.body.points);
            if (Array.isArray(parsedPoints)) {
              points = parsedPoints.filter(point => point && point.trim() !== '');
            } else if (parsedPoints && typeof parsedPoints === 'string') {
              points = [parsedPoints]; 
            }
          } catch (e) {
            console.error("Failed to parse points as JSON:", e);
            if (req.body.points.trim() !== '') {
              points = [req.body.points];
            }
          }
        } else if (Array.isArray(req.body.points)) {
          points = req.body.points.filter(point => point && point.trim() !== '');
        }
      }
      
      console.log("Final processed points:", points);

      let updateData = {};
      
      if (req.body.title !== undefined) {
        updateData.title = req.body.title;
      }

      if (req.body.highlightedWord !== undefined) {
        updateData.highlightedWord = req.body.highlightedWord;
      }

      if (req.body.introVideoUrl !== undefined) {
        updateData.introVideoUrl = req.body.introVideoUrl;
      }
      
      if (
        points.length > 0 || 
        pointsKeys.length > 0 ||
        (req.body.points !== undefined && (
          req.body.points === '[]' || 
          (typeof req.body.points === 'string' && req.body.points.trim() === '')
        ))
      ) {
        updateData.points = points;
      }
      
      if (req.files?.image?.[0]?.location) {
        updateData.heroImage = req.files.image[0].location;
      }

      let heroSection = await HeroSection.findOne();
      if (!heroSection) {
        heroSection = new HeroSection(updateData);
        await heroSection.save();
      } else {
        heroSection = await HeroSection.findOneAndUpdate(
          {}, 
          { $set: updateData },
          { new: true } 
        );
      }

      res.status(200).json({
        success: true,
        data: heroSection,
        message: "Hero section updated successfully",
      });
    });
  } catch (error) {
    console.error("Error in updateHeroSection:", error);
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
};

module.exports = {
  getHeroSection,
  updateHeroSection,
};