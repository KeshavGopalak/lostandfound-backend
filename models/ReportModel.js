import mongoose from "mongoose";
const ReportSchema = new mongoose.Schema({
    ItemName: {
        type: String,
        required: true,
        trim: true,
    },
    category: {
        type: String,
        required: true,
        trim: true,
    },
    description: {
        type: String,
        required: true,
        trim: true,
    },
    location: {
        type: String,
        required: true,
        trim: true,
    },
    dateFound: {
        type: Date,
        required: true,
        default: Date.now,
    },
    photo: {
        type: String,
        required: false,
        trim: true,
    },
    nameOfFinder: {
        type: String,
        required: true,
        trim: true,
    },
    emailOfFinder: {
        type: String,
        required: true,
        trim: true,
    },
    phonenunmberOfFinder: {
        type: String,
        required: true,
        trim: true,
    },
    approved: {
        type: Boolean,
        default: false,
    },
    reviewStatus: {
        type: String,
        enum: ["Pending", "Approved", "Rejected"],
        default: "Pending",
    }

}, { timestamps: true });
const ReportModel = mongoose.model("Report", ReportSchema);
export default ReportModel;