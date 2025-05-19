const mongoose = require("mongoose");

const HeroSectionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      default: "Start your Natural Skincare Business in any country",
    },
    highlightedWord: {
      type: String,
      required: true,
      default: "Skincare",
    },
    points: {
      type: [String],
      default: [
        "Build the business of your dreams",
        "Become an Organic Skincare Entrepreneur",
        "Create unique organic cosmetics",
        "Creepys Natural Care Academy (A Central Government affiliated Vocational Service)",
        "International Accreditation Global Partners LAPT - London Academy of professional Training",
        "GSAAA - Global Standarization and Accreditation Agency",
      ],
    },
    heroImage: {
      type: String,
      default:
        "https://tunepath.com/creepy-website-demo/assets/image/hero/hero-image.png",
    },
    introVideoUrl: {
      type: String,
      default: "https://www.youtube.com/watch?v=WS578vPSxBM",
    },
  },
  {
    timestamps: true,
  }
);
const HeroSection = mongoose.model("HeroSection", HeroSectionSchema);
module.exports = HeroSection;
