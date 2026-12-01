const mongoose = require("mongoose");

const queriesSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
        },
        phone: {
            type: Number,
        },
        email: {
            type: String,
        },
        message: {
            type: String,
            required: true,
        },
        page: {
            type: String,
            required: true,
        },
        type: {
            type: String,
            required: true,
            enum: ["contact", "industrial-park-query", "resale-property-query", "service-query", "other"],
        },
        status: {
            type: String,
            default: "pending",
            enum: ["pending", "resolved"],
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("Queries", queriesSchema);