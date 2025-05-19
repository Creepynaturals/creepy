const mongoose = require("mongoose");

const companyDetailsSchema = new mongoose.Schema(
  {
    company_name: {
      type: String,
      required: true,
    },
    logo_url: {
      type: String,
    },
    logo_key: {
      type: String,
    },
    address: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    mobile_number: {
      type: String,
      required: true,
    },
    primary_email: {
      type: String,
      required: true,
    },
    secondary_email: {
      type: String,
    },
    
  },
  { timestamps: true }
);

const CompanyDetails = new mongoose.model("CompanyDetails", companyDetailsSchema);
module.exports = CompanyDetails
