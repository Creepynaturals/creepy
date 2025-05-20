const mongoose = require('mongoose');

const aboutSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    default: "Creepys Natural Care"
  },
  subtitle: {
    type: String,
    default: "About Us"
  },
  founderName: {
    type: String,
    default: "Kavitha Anand"
  },
  mainDescription: {
    type: String,
    required: true,
    default: "Welcome to Creepy's Natural Care, a premier destination for hands-on herbal cosmetics formulation training. we offer hands-on training in natural cosmetic formulation — teaching people how to create safe, effective, and handmade skincare, haircare, and soap products from scratch."
  },
  founderImage: {
    type: String,
    default: "/about-us-01.png"
  },
  checkpoints: [{
    text: {
      type: String,
      required: true
    }
  }],
  credentialsTitle: {
    type: String,
    default: "Certifications & Vision"
  },
  credentialsSubtitle: {
    type: String,
    default: "Our Credentials"
  },
  credentialsDescription: {
    type: String,
    default: "At Creepy's Natural Care, we maintain the highest standards of excellence through rigorous certifications and a clear vision for the future of natural beauty and wellness education."
  },
  credentialsImage: {
    type: String,
    default: "/about-us-01.png"
  },
  credentialsCheckpoints: [{
    text: {
      type: String,
      required: true
    }
  }],
  policyPdfUrl: {
    type: String,
    default: "/Creepys Policies and Procedures.pdf"
  },
  founderProfilePdfUrl: {
    type: String,
    default: "/Creepys Institutional & founder Profile.pdf"
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

const About = mongoose.model('About', aboutSchema);
module.exports = About;