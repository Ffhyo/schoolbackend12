import HeroSection from "../models/heroSection.js";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import dotenv from "dotenv";

dotenv.config();
//change here
// ========================
// Configure Cloudinary
// ========================
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// ========================
// Multer storage for Cloudinary
// ========================
const heroStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "hero-sections",
    allowed_formats: ["jpg", "jpeg", "png", "webp"],
  },
});

export const uploadHeroImage = multer({
  storage: heroStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
}).single("heroImage");

// ========================
// CREATE HERO SECTION
// ========================
export const createHero = async (req, res) => {
  try {
    const { mainTitle, subheadline, ctaText, ctaLink } = req.body;

    if (!mainTitle || !subheadline) {
      return res.status(400).json({
        success: false,
        error: "Main Title and Subheadline are required.",
      });
    }

    const heroImage = req.file
      ? { url: req.file.path, public_id: req.file.filename }
      : null;

    const newHero = new HeroSection({
      mainTitle,
      subheadline,
      heroImage,
      ctaText: ctaText || "Learn More",
      ctaLink: ctaLink || "#",
    });

    const savedHero = await newHero.save();

    res.status(201).json({
      success: true,
      message: "Hero section created successfully",
      data: savedHero,
    });
  } catch (error) {
    console.error("Error creating hero section:", error);
    res.status(500).json({
      success: false,
      error: "Internal Server Error",
      details: error.message,
    });
  }
};

// ========================
// GET ALL HERO SECTIONS
// ========================
export const getHeroes = async (req, res) => {
  try {
    const heroes = await HeroSection.find().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: heroes.length,
      data: heroes,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Failed to fetch hero sections",
      details: error.message,
    });
  }
};

// ========================
// GET SINGLE HERO
// ========================
export const getHeroById = async (req, res) => {
  try {
    const hero = await HeroSection.findById(req.params.id);
    if (!hero) {
      return res.status(404).json({
        success: false,
        error: "Hero section not found",
      });
    }
    res.status(200).json({ success: true, data: hero });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Failed to fetch hero section",
      details: error.message,
    });
  }
};

// ========================
// UPDATE HERO SECTION
// ========================
export const updateHero = async (req, res) => {
  try {
    const { id } = req.params;
    const { mainTitle, subheadline, ctaText, ctaLink } = req.body;

    const existingHero = await HeroSection.findById(id);
    if (!existingHero) {
      return res.status(404).json({
        success: false,
        error: "Hero section not found",
      });
    }

    let updatedImage = existingHero.heroImage;

    // If new image uploaded, delete old one from Cloudinary
    if (req.file) {
      if (existingHero.heroImage?.public_id) {
        await cloudinary.uploader.destroy(existingHero.heroImage.public_id);
      }
      updatedImage = { url: req.file.path, public_id: req.file.filename };
    }

    const updatedHero = await HeroSection.findByIdAndUpdate(
      id,
      {
        mainTitle: mainTitle || existingHero.mainTitle,
        subheadline: subheadline || existingHero.subheadline,
        heroImage: updatedImage,
        ctaText: ctaText || existingHero.ctaText,
        ctaLink: ctaLink || existingHero.ctaLink,
      },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: "Hero section updated successfully",
      data: updatedHero,
    });
  } catch (error) {
    console.error("Error updating hero section:", error);
    res.status(500).json({
      success: false,
      error: "Failed to update hero section",
      details: error.message,
    });
  }
};

// ========================
// DELETE HERO SECTION
// ========================
export const deleteHero = async (req, res) => {
  try {
    const hero = await HeroSection.findById(req.params.id);
    if (!hero) {
      return res.status(404).json({
        success: false,
        error: "Hero section not found",
      });
    }

    // Delete from Cloudinary
    if (hero.heroImage?.public_id) {
      await cloudinary.uploader.destroy(hero.heroImage.public_id);
    }

    await HeroSection.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Hero section deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Failed to delete hero section",
      details: error.message,
    });
  }
};

// ========================
// GET ACTIVE HERO (latest)
// ========================
export const getActiveHero = async (req, res) => {
  try {
    const activeHero = await HeroSection.findOne().sort({ createdAt: -1 });
    if (!activeHero) {
      return res.status(404).json({
        success: false,
        error: "No active hero section found",
      });
    }

    res.status(200).json({
      success: true,
      data: activeHero,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Failed to fetch active hero section",
      details: error.message,
    });
  }
};
