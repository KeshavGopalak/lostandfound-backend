import SignUpModel from '../models/SignUpModel.js';
import jwt from 'jsonwebtoken';
import ReportModel from '../models/ReportModel.js';
import AdminModel from '../models/AdminModel.js';
import ClaimModel from '../models/ClaimModel.js';
import { getJwtSecret } from '../config/jwtSecret.js';
// Controller function to handle user registration
export const registerUser = async (req, res) => {
    try {
        const { username, email, password } = req.body;
        const newUser = new SignUpModel({ username, email, password });
        await newUser.save();
        const user = await SignUpModel.findById(newUser._id).select('-password');
        res.status(201).json({ message: "User registered successfully", user });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const getCurrentUser = async (req, res) => {
    try {
        const user = await SignUpModel.findById(req.auth.userId).select('-password');
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        res.status(200).json({ user: user.toObject() });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const updateProfile = async (req, res) => {
    try {
        const { username, email, phone, bio, major, avatar } = req.body;
        const user = await SignUpModel.findById(req.auth.userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        if (username !== undefined) user.username = username;
        if (email !== undefined) user.email = email;
        if (phone !== undefined) user.phone = phone;
        if (bio !== undefined) user.bio = bio;
        if (major !== undefined) user.major = major;
        if (avatar !== undefined) user.avatar = avatar;

        await user.save();
        const sanitized = await SignUpModel.findById(user._id).select('-password');
        res.status(200).json({ message: "Profile updated", user: sanitized.toObject() });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const loginUser = async (req, res) => {
    try {
        const secret = getJwtSecret();
        if (!secret) {
            return res.status(503).json({ message: "Authentication is not configured" });
        }
        const { email, password } = req.body;
        const user = await SignUpModel.findOne({ email, password });
        if (!user) {
            return res.status(401).json({ message: "Invalid email or password" });
        }
        const token = jwt.sign(
            { userId: user._id, username: user.username, email: user.email },
            secret,
            { expiresIn: '1h' }
        );
        const publicUser = user.toObject();
        delete publicUser.password;
        res.status(200).json({ message: "Login successful", token, user: publicUser });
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
        const reports = await ReportModel.find(
            { approved: true },
            {
                ItemName: 1,
                category: 1,
                description: 1,
                location: 1,
                dateFound: 1,
                photo: 1,
                nameOfFinder: 1,
                approved: 1,
                createdAt: 1,
            }
        )
            .sort({ createdAt: -1 })
            .limit(100)
            .lean();

        res.status(200).json(reports);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const getReportById = async (req, res) => {
    try {
        const { reportId } = req.params;
        const report = await ReportModel.findById(reportId).lean();
        if (!report) {
            return res.status(404).json({ message: "Report not found" });
        }
        res.status(200).json(report);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
export const getAdminReports = async (req, res) => {
    try {
        const reports = await ReportModel.find({})
            .sort({ createdAt: -1 })
            .limit(500)
            .lean();
        res.status(200).json(reports);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const reviewReport = async (req, res) => {
    try {
        const { reportId } = req.params;
        const { status } = req.body;
        if (!['Approved', 'Rejected'].includes(status)) {
            return res.status(400).json({ message: "Status must be Approved or Rejected" });
        }

        const report = await ReportModel.findById(reportId);
        if (!report) {
            return res.status(404).json({ message: "Report not found" });
        }

        report.reviewStatus = status;
        report.approved = status === 'Approved';
        await report.save();
        res.status(200).json({ message: `Report ${status.toLowerCase()}`, report });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const AdminLogin = async (req, res) => {
    try {
        const secret = getJwtSecret();
        if (!secret) {
            return res.status(503).json({ message: "Authentication is not configured" });
        }
        const { email, password } = req.body;
        const admin = await AdminModel.findOne({ email, password });
        if (!admin) {
            return res.status(401).json({ message: "Invalid admin credentials" });
        }
        const token = jwt.sign(
            { adminId: admin._id, username: admin.username, isAdmin: true },
            secret,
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
        report.reviewStatus = report.approved ? 'Approved' : 'Pending';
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
        const newClaim = new ClaimModel({
            reportId,
            claimantName,
            claimantEmail,
            claimMessage,
            claimantUserId: req.auth?.userId,
        });
        await newClaim.save();
        res.status(201).json({ message: "Claim submitted successfully" });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
};
export const getClaims = async (req, res) => {
    try {
        const claims = await ClaimModel.find().populate('reportId').sort({ createdAt: -1 });
        res.status(200).json(claims);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const getMyClaims = async (req, res) => {
    try {
        const user = await SignUpModel.findById(req.auth.userId).select('email username').lean();
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const filters = [{ claimantUserId: user._id }];
        if (user.email) {
            const escapedEmail = user.email.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            filters.push({ claimantEmail: new RegExp(`^${escapedEmail}$`, 'i') });
        }
        const claims = await ClaimModel.find({ $or: filters })
            .populate('reportId', 'ItemName category location dateFound photo approved')
            .sort({ createdAt: -1 });
        res.status(200).json(claims);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const getAdminSummary = async (req, res) => {
    try {
        const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        const [
            totalReports,
            totalClaims,
            pendingClaims,
            approvedClaims,
            rejectedClaims,
            pendingReports,
            approvedReports,
            rejectedReports,
            totalUsers,
            newUsersLast30Days,
            recentReports,
            recentUsers,
            usersByMajor,
        ] = await Promise.all([
            ReportModel.countDocuments({}),
            ClaimModel.countDocuments({}),
            ClaimModel.countDocuments({ status: 'Pending' }),
            ClaimModel.countDocuments({ status: 'Approved' }),
            ClaimModel.countDocuments({ status: 'Rejected' }),
            ReportModel.countDocuments({
                $or: [
                    { reviewStatus: 'Pending' },
                    { reviewStatus: { $exists: false }, approved: false },
                ],
            }),
            ReportModel.countDocuments({ approved: true }),
            ReportModel.countDocuments({ reviewStatus: 'Rejected' }),
            SignUpModel.countDocuments({}),
            SignUpModel.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
            ReportModel.find({})
                .sort({ createdAt: -1 })
                .limit(5)
                .select('ItemName location dateFound nameOfFinder createdAt approved')
                .lean(),
            SignUpModel.find({})
                .sort({ createdAt: -1 })
                .limit(5)
                .select('username email major createdAt')
                .lean(),
            SignUpModel.aggregate([
                { $group: { _id: '$major', count: { $sum: 1 } } },
                { $sort: { count: -1, _id: 1 } },
                { $limit: 5 },
            ]),
        ]);

        res.status(200).json({
            totalReports,
            totalClaims,
            pendingClaims,
            approvedClaims,
            rejectedClaims,
            pendingReports,
            approvedReports,
            rejectedReports,
            totalUsers,
            newUsersLast30Days,
            recentReports,
            recentUsers,
            usersByMajor,
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const updateClaim = async (req, res) => {
    try {
        const { claimId } = req.params;
        const { claimantName, claimantEmail, claimMessage, status, adminNotes } = req.body;
        if (status !== undefined && !['Pending', 'Approved', 'Rejected'].includes(status)) {
            return res.status(400).json({ message: "Invalid claim status" });
        }
        const claim = await ClaimModel.findById(claimId);
        if (!claim) {
            return res.status(404).json({ message: "Claim not found" });
        }

        if (claimantName !== undefined) claim.claimantName = claimantName;
        if (claimantEmail !== undefined) claim.claimantEmail = claimantEmail;
        if (claimMessage !== undefined) claim.claimMessage = claimMessage;
        if (status !== undefined) claim.status = status;
        if (adminNotes !== undefined) claim.adminNotes = adminNotes;

        await claim.save();
        res.status(200).json({ message: "Claim updated successfully", claim });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const getUsers = async (req, res) => {
    try {
        const users = await SignUpModel.find({}).select('-password').sort({ createdAt: -1 }).lean();
        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const getUserById = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await SignUpModel.findById(id).select('-password').lean();
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { username, email, phone, bio, major, avatar } = req.body;
        const user = await SignUpModel.findById(id);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        if (username !== undefined) user.username = username;
        if (email !== undefined) user.email = email;
        if (phone !== undefined) user.phone = phone;
        if (bio !== undefined) user.bio = bio;
        if (major !== undefined) user.major = major;
        if (avatar !== undefined) user.avatar = avatar;

        await user.save();
        const updated = await SignUpModel.findById(user._id).select('-password');
        res.status(200).json({ message: "User updated successfully", user: updated });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        const removed = await SignUpModel.findByIdAndDelete(id);
        if (!removed) {
            return res.status(404).json({ message: "User not found" });
        }
        res.status(200).json({ message: "User deleted successfully" });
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
        claim.status = "Approved";
        await claim.save();
        res.status(200).json({ message: "Claim approved successfully", claim });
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
    getCurrentUser,
    updateProfile,
    registerUser,
    reportItem,
    getReports,
    getReportById,
    getAdminReports,
    reviewReport,
    AdminLogin,
    approveReport,
    adminRegister,
    ClaimItem,
    getClaims,
    getMyClaims,
    getAdminSummary,
    updateClaim,
    getUsers,
    getUserById,
    updateUser,
    deleteUser
};