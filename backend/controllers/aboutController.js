const About = require("../models/aboutModel");
const { upload } = require("../helper/s3Helper");

const getAboutContent = async (req, res) => {
  try {
    let about = await About.findOne();

    if (!about) {
      about = await About.create({
        checkpoints: [
          {
            text: "Based in Chennai, Tamil Nadu, our training center is dedicated to those who are passionate about natural wellness, DIY beauty, and building their own herbal product lines.",
          },
          {
            text: "Our sessions are 100% practical, providing all the raw materials, recipes, and formulation sheets needed to learn by doing.",
          },
          {
            text: "We keep our batch sizes small, ensuring that every student receives individual attention, detailed explanations, and the confidence to formulate independently.",
          },
          {
            text: "Beyond just training, we also guide our students in the essentials of starting their own beauty business — covering product pricing, licensing, GST registration, brand setup, vendor contacts, and even loan application support.",
          },
        ],
        credentialsCheckpoints: [
          {
            text: "The academy is affiliated with prestigious national and international accreditation bodies, including the Central Government Vocational Service and NSDI (National Skill Development India).",
          },
          {
            text: "We're also certified by LAPT (London Academy of Professional Training) and GSAAA (Global Standardization and Accreditation Agency), ensuring globally recognized certification for our students.",
          },
          {
            text: "Mission: To provide accessible, organic, and high-quality personal care products. To educate and empower people through workshops, training sessions, and community projects and To maintain ethical and sustainable practices in every aspect of the business.",
          },
          {
            text: "Vision: To be a global leader in natural and organic personal care, inspiring individuals to prioritize their health and the environment by making conscious choices.",
          },
        ],
      });
    }

    res.status(200).json({
      success: true,
      data: about,
    });
  } catch (error) {
    console.error("Error fetching about content:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch about us content",
      error: error.message,
    });
  }
};

const updateAboutContent = async (req, res) => {
  try {
    upload(req, res, async (err) => {
      if (err) {
        return res.status(400).json({
          success: false,
          message: "File upload failed",
          error: err.message,
        });
      }

      const {
        title,
        subtitle,
        founderName,
        mainDescription,
        checkpoints,
        credentialsTitle,
        credentialsSubtitle,
        credentialsDescription,
        credentialsCheckpoints,
      } = req.body;

      const parsedCheckpoints =
        typeof checkpoints === "string" ? JSON.parse(checkpoints) : checkpoints;
      const parsedCredentialsCheckpoints =
        typeof credentialsCheckpoints === "string"
          ? JSON.parse(credentialsCheckpoints)
          : credentialsCheckpoints;

      let about = await About.findOne();

      if (!about) {
        about = new About();
      }

      if (title) about.title = title;
      if (subtitle) about.subtitle = subtitle;
      if (founderName) about.founderName = founderName;
      if (mainDescription) about.mainDescription = mainDescription;
      if (credentialsTitle) about.credentialsTitle = credentialsTitle;
      if (credentialsSubtitle) about.credentialsSubtitle = credentialsSubtitle;
      if (credentialsDescription)
        about.credentialsDescription = credentialsDescription;

      if (parsedCheckpoints && Array.isArray(parsedCheckpoints)) {
        about.checkpoints = parsedCheckpoints.map((point) => ({
          text: point.text,
        }));
      }

      if (
        parsedCredentialsCheckpoints &&
        Array.isArray(parsedCredentialsCheckpoints)
      ) {
        about.credentialsCheckpoints = parsedCredentialsCheckpoints.map(
          (point) => ({ text: point.text })
        );
      }

      if (req.files) {
        if (req.files.profileImage && req.files.profileImage[0]) {
          about.founderImage = req.files.profileImage[0].location;
        }

        if (req.files.credentialsImage && req.files.credentialsImage[0]) {
          about.credentialsImage = req.files.credentialsImage[0].location;
        }

        if (req.files.policyPdf && req.files.policyPdf[0]) {
          about.policyPdfUrl = req.files.policyPdf[0].location;
        }

        if (req.files.founderProfilePdf && req.files.founderProfilePdf[0]) {
          about.founderProfilePdfUrl = req.files.founderProfilePdf[0].location;
        }
      }

      about.lastUpdated = Date.now();
      await about.save();

      res.status(200).json({
        success: true,
        message: "About us content updated successfully",
        data: about,
      });
    });
  } catch (error) {
    console.error("Error updating about content:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update about us content",
      error: error.message,
    });
  }
};

module.exports = {
  getAboutContent,
  updateAboutContent,
};
