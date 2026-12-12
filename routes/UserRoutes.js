import UserController from '../controllers/UserController.js';
import express from 'express';
import { optionalUser, requireAdmin, requireUser } from '../middleware/auth.js';
const router = express.Router();

// Route to handle user registration
router.post('/register', UserController.registerUser);
router.post('/login', UserController.loginUser);
router.get('/me', requireUser, UserController.getCurrentUser);
router.put('/profile', requireUser, UserController.updateProfile);
router.post('/report', UserController.reportItem);
router.get('/reports', UserController.getReports);
router.get('/reports/:reportId', requireAdmin, UserController.getReportById);
router.post('/adminlogin', UserController.AdminLogin);
router.post('/admin/register', requireAdmin, UserController.adminRegister);
router.get('/admin/reports', requireAdmin, UserController.getAdminReports);
router.put('/admin/reports/:reportId/review', requireAdmin, UserController.reviewReport);
router.post('/reports/:reportId/approve', requireAdmin, UserController.approveReport);
router.post('/claims', optionalUser, UserController.ClaimItem);
router.get('/claims/mine', requireUser, UserController.getMyClaims);
router.get('/getclaims', requireAdmin, UserController.getClaims);
router.put('/claims/:claimId', requireAdmin, UserController.updateClaim);
router.post('/claims/:claimId/approve', requireAdmin, UserController.appreveClaim);
router.post('/claims/:claimId/reject', requireAdmin, UserController.rejectClaim);
router.get('/admin-summary', requireAdmin, UserController.getAdminSummary);
router.get('/accounts', requireAdmin, UserController.getUsers);
router.get('/accounts/:id', requireAdmin, UserController.getUserById);
router.put('/accounts/:id', requireAdmin, UserController.updateUser);
router.delete('/accounts/:id', requireAdmin, UserController.deleteUser);

export default router;
