import SignUpModel from '../models/SignUpModel.js';
import jwt from 'jsonwebtoken';
import ReportModel from '../models/ReportModel.js';
import AdminModel from '../models/AdminModel.js';
import ClaimModel from '../models/ClaimModel.js';
// Controller function to handle user registration
export const registerUser = async (req, res) => {
    try {
        const { username, email, password } = req.body;
        const newUser = new SignUpModel({ username, email, password });
        await newUser.save();
        res.status(201).json({ message: "User registered successfully" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};



export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await SignUpModel.findOne({ email, password });
        if (!user) {
            return res.status(401).json({ message: "Invalid email or password" });
        }
        const token = jwt.sign(
            { userId: user._id, username: user.username },
            process.env.JWT_SECRET || 'defaultsecret',
            { expiresIn: '1h' }
        );
        res.status(200).json({ message: "Login successful", token });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
export const reportItem = async (req, res) => {
    try {
        const { ItemName, category, description, location, dateFound, photo, nameOfFinder, emailOfFinder, phonenunmberOfFinder } = req.body;
        const newReport = new ReportModel({ ItemName, category, description, location, dateFound, photo, nameOfFinder, emailOfFinder, phonenunmberOfFinder });
        await newReport.save();
        res.status(201).json({ message: "Item reported successfully" });
    } catch (error) {
        if (error.name === 'ValidationError') {
            const errors = Object.keys(error.errors).reduce((acc, key) => {
                acc[key] = error.errors[key].message;
                return acc;
            }, {});
            return res.status(400).json({ errors });
        }
        res.status(500).json({ error: error.message });
    }
};
export const getReports = async (req, res) => {
    try {
        const reports = await ReportModel.find();
        res.status(200).json(reports);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
export const AdminLogin = async (req, res) => {
    try {
        const { email, password } = req.body;
        const admin = await AdminModel.findOne({ email, password });
        if (!admin) {
            return res.status(401).json({ message: "Invalid admin credentials" });
        }
        const token = jwt.sign(
            { adminId: admin._id, username: admin.username, isAdmin: true },
            process.env.JWT_SECRET || 'defaultsecret',
            { expiresIn: '1h' }
        );
        res.status(200).json({ message: "Admin login successful", token });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
export const adminRegister = async (req, res) => {
    try {
        const { name, email, password } = req.body;     
        const newAdmin = new AdminModel({ name, email, password });
        await newAdmin.save();
        res.status(201).json({ message: "Admin registered successfully" });
    }   
    catch (error) {
        res.status(500).json({ error: error.message });
    }
}
export const approveReport = async (req, res) => {
    try {
        const { reportId } = req.params;    
        const report = await ReportModel.findById(reportId);
        if (!report) {
            return res.status(404).json({ message: "Report not found" });
        }   
        const wasApproved = Boolean(report.approved);
        report.approved = !wasApproved;
        await report.save();
        res.status(200).json({ message: wasApproved ? "Report unapproved successfully" : "Report approved successfully", report });
    }   
    catch (error) {
        res.status(500).json({ error: error.message });
    }
};
export const ClaimItem = async (req, res) => {
    try {
        const { reportId, claimantName, claimantEmail, claimMessage } = req.body;
        const newClaim = new ClaimModel({ reportId, claimantName, claimantEmail, claimMessage });
        await newClaim.save();
        res.status(201).json({ message: "Claim submitted successfully" });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
};
export const getClaims = async (req, res) => {
    try {
        const claims = await ClaimModel.find().populate('reportId');
        res.status(200).json(claims);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};    
const appreveClaim = async (req, res) => {
    try {
        const { claimId } = req.params;   
        const claim = await ClaimModel.findById(claimId);
        if (!claim) {
            return res.status(404).json({ message: "Claim not found" });
        }
        // Toggle the claim status using the `status` field defined in the schema
        const wasApproved = String(claim.status || "").toLowerCase() === "approved";
        claim.status = wasApproved ? "Pending" : "Approved";
        await claim.save();
        res.status(200).json({ message: wasApproved ? "Claim unapproved successfully" : "Claim approved successfully", claim });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
};  
const rejectClaim = async (req, res) => {
    try {
        const { claimId } = req.params;
        const claim = await ClaimModel.findById(claimId);
        if (!claim) {
            return res.status(404).json({ message: "Claim not found" });
        }
        claim.status = "Rejected";
        await claim.save();
        res.status(200).json({ message: "Claim rejected successfully", claim });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
export default { 
    appreveClaim,
        rejectClaim,
    loginUser, 
    registerUser, 
    reportItem, 
    getReports, 
    AdminLogin, 
    approveReport, 
    adminRegister, 
    ClaimItem,
    getClaims
};