const CompanyDetails = require("../models/companyDetailsModel");
const { upload } = require("../helper/s3Helper");

const getCompanyDetails = async (req, res) => {
  const companyDetails = await CompanyDetails.findOne();
  if (!companyDetails) {
    return res.json({});
  }
  res.json(companyDetails);
};

const updateCompanyDetails = async (req, res) => {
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

      const {
        company_name,
        address,
        description,
        mobile_number,
        primary_email,
        secondary_email,
      } = req.body;

      if (!company_name || !address || !description || !mobile_number || !primary_email) {
        return res.status(400).json({
          message: "Missing required fields",
          requiredFields: [
            'company_name',
            'address',
            'description',
            'mobile_number',
            'primary_email'
          ]
        });
      }

      let logoData = {};
      if (req.files && req.files.logo) {
        const logoFile = Array.isArray(req.files.logo) ? req.files.logo[0] : req.files.logo;
        logoData = {
          logo_url: logoFile.location,
          logo_key: logoFile.key
        };
      }

      let companyDetails = await CompanyDetails.findOne();

      const companyData = {
        company_name,
        address,
        description,
        mobile_number,
        primary_email,
        secondary_email: secondary_email || null,
        ...logoData
      };

      if (!companyDetails) {
        companyDetails = await CompanyDetails.create(companyData);
      } else {
        companyDetails = await CompanyDetails.findOneAndUpdate(
          {},
          companyData,
          { new: true, runValidators: true }
        );
      }

      res.json({
        message: 'Company details updated successfully',
        companyDetails
      });
    });
  } catch (error) {
    console.error("Error in updateCompanyDetails:", error);
    res.status(500).json({
      message: "Server error",
      error: error.message,
      stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
    });
  }
};
module.exports = {
  getCompanyDetails,
  updateCompanyDetails,
};
