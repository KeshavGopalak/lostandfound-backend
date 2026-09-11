import mongoose from "mongoose";

const ClaimSchema = new mongoose.Schema({
    reportId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Report",
        required: true,
    },
    claimantName: {
        type: String,
        required: true,
        trim: true,
    },
    claimantEmail: {
        type: String,
        required: true,
        trim: true,
    },
    claimMessage: {
        type: String,
        required: true,
        trim: true,
    },
    status: {
        type: String,
        enum: ["Pending", "Approved", "Rejected"],
        default: "Pending",
    },
    adminNotes: {
        type: String,
        default: "",
    }
}, { timestamps: true });
const ClaimModel = mongoose.model("Claim", ClaimSchema);
export default ClaimModel;