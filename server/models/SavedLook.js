/* eslint-env node */
const mongoose = require("mongoose");

const savedLookSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    items: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "ClothingItem",
        required: true
    }],

    type: {
        type: String,
        enum: ["separates", "dress"],
        required: true
    },

    occasion: {
        type: String,
        required: true
    },

    season: {
        type: String,
        required: true
    },

    reason: {
        type: String,
        default: ""
    }
}, {
    timestamps: true
});

savedLookSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model("SavedLook", savedLookSchema);