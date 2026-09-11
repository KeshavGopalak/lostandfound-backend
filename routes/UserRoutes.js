import UserController from '../controllers/UserController.js';
import express from 'express';
const router = express.Router();

// Route to handle user registration
router.post('/register', UserController.registerUser);
router.post('/login', UserController.loginUser);
router.get('/me', UserController.getCurrentUser);
router.put('/profile', UserController.updateProfile);
router.post('/report', UserController.reportItem);
router.get('/reports', UserController.getReports);
router.get('/reports/:reportId', UserController.getReportById);
router.post('/adminlogin', UserController.AdminLogin);
router.post('/admin/register', UserController.adminRegister);
router.post('/reports/:reportId/approve', UserController.approveReport);
router.post('/claims', UserController.ClaimItem);
router.get('/getclaims', UserController.getClaims);
router.put('/claims/:claimId', UserController.updateClaim);
router.post('/claims/:claimId/approve', UserController.appreveClaim);
router.post('/claims/:claimId/reject', UserController.rejectClaim);
router.get('/admin-summary', UserController.getAdminSummary);
router.get('/accounts', UserController.getUsers);
router.get('/accounts/:id', UserController.getUserById);
router.put('/accounts/:id', UserController.updateUser);
router.delete('/accounts/:id', UserController.deleteUser);

export default router;
