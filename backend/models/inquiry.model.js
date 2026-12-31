import mongoose from "mongoose";

const inquirySchema = new mongoose.Schema(
    {
        property: {
            ref: "Property",
            required: true,
            type: mongoose.Schema.Types.ObjectId,
        },
        buyer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        seller: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        message: {
            type: String,
            required: true,
        },
        isRead: {
            type: Boolean,
            default: false,
        },
    }, {
        timestamps: true
    });

const Inquiry = mongoose.model("Inquiry", inquirySchema);
export default Inquiry;