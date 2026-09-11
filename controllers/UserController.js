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
        const user = await SignUpModel.findById(newUser._id).select('-password');
        res.status(201).json({ message: "User registered successfully", user });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const getCurrentUser = async (req, res) => {
    try {
        const authHeader = req.headers.authorization || "";
        const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
        if (!token) {
            return res.status(401).json({ message: "Authentication required" });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'defaultsecret');
        const user = await SignUpModel.findById(decoded.userId).select('-password');
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        res.status(200).json({ user: user.toObject() });
    } catch (error) {
        res.status(401).json({ message: "Invalid or expired token" });
    }
};

export const updateProfile = async (req, res) => {
    try {
        const authHeader = req.headers.authorization || "";
        const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
        if (!token) {
            return res.status(401).json({ message: "Authentication required" });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'defaultsecret');
        const { username, email, phone, bio, major, avatar } = req.body;
        const user = await SignUpModel.findById(decoded.userId);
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
        const { email, password } = req.body;
        const user = await SignUpModel.findOne({ email, password });
        if (!user) {
            return res.status(401).json({ message: "Invalid email or password" });
        }
        const token = jwt.sign(
            { userId: user._id, username: user.username, email: user.email },
            process.env.JWT_SECRET || 'defaultsecret',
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
            {},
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
        const claims = await ClaimModel.find().populate('reportId').sort({ createdAt: -1 });
        res.status(200).json(claims);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const getAdminSummary = async (req, res) => {
    try {
        const [totalReports, totalClaims, pendingClaims, recentReports] = await Promise.all([
            ReportModel.countDocuments({}),
            ClaimModel.countDocuments({}),
            ClaimModel.countDocuments({ status: 'Pending' }),
            ReportModel.find({})
                .sort({ createdAt: -1 })
                .limit(5)
                .select('ItemName location dateFound nameOfFinder createdAt approved')
                .lean()
        ]);

        res.status(200).json({
            totalReports,
            totalClaims,
            pendingClaims,
            recentReports,
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const updateClaim = async (req, res) => {
    try {
        const { claimId } = req.params;
        const { claimantName, claimantEmail, claimMessage, status, adminNotes } = req.body;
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
        const { username, email, password, phone, bio, major, avatar } = req.body;
        const user = await SignUpModel.findById(id);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        if (username !== undefined) user.username = username;
        if (email !== undefined) user.email = email;
        if (password) user.password = password;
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
    getCurrentUser,
    updateProfile,
    registerUser,
    reportItem,
    getReports,
    getReportById,
    AdminLogin,
    approveReport,
    adminRegister,
    ClaimItem,
    getClaims,
    getAdminSummary,
    updateClaim,
    getUsers,
    getUserById,
    updateUser,
    deleteUser
};