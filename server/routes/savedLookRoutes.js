/* global require, module */

const express = require("express");

const SavedLook = require("../models/SavedLook");
const ClothingItem = require("../models/ClothingItem");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authMiddleware);

// SAVE AN OUTFIT
router.post("/", async(req, res) => {
    try {
        const { items, type, occasion, season, reason } = req.body;

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide outfit items."
            });
        }

        if (!["separates", "dress"].includes(type)) {
            return res.status(400).json({
                success: false,
                message: "Invalid outfit type."
            });
        }

        const validOccasions = [
            "casual", "college", "office",
            "party", "formal", "workout"
        ];

        const validSeasons = [
            "summer", "winter", "monsoon", "all-season"
        ];

        if (!validOccasions.includes(occasion) ||
            !validSeasons.includes(season)) {
            return res.status(400).json({
                success: false,
                message: "Invalid occasion or season."
            });
        }

        // Verify that all clothing items belong to this user
        const clothes = await ClothingItem.find({
            _id: { $in: items },
            user: req.userId
        });

        if (clothes.length !== items.length) {
            return res.status(400).json({
                success: false,
                message: "One or more clothing items are invalid."
            });
        }

        const savedLook = await SavedLook.create({
            user: req.userId,
            items,
            type,
            occasion,
            season,
            reason: reason || ""
        });

        return res.status(201).json({
            success: true,
            message: "Outfit saved successfully!",
            savedLook
        });

    } catch (error) {
        console.error("Save outfit error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to save outfit."
        });
    }
});

// GET ALL SAVED OUTFITS
router.get("/", async(req, res) => {
    try {
        const savedLooks = await SavedLook.find({
                user: req.userId
            })
            .populate("items")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: savedLooks.length,
            savedLooks
        });

    } catch (error) {
        console.error("Get saved outfits error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch saved outfits."
        });
    }
});

// DELETE A SAVED OUTFIT
router.delete("/:id", async(req, res) => {
    try {
        const savedLook = await SavedLook.findOneAndDelete({
            _id: req.params.id,
            user: req.userId
        });

        if (!savedLook) {
            return res.status(404).json({
                success: false,
                message: "Saved outfit not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Saved outfit deleted successfully."
        });

    } catch (error) {
        console.error("Delete saved outfit error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to delete saved outfit."
        });
    }
});

module.exports = router;