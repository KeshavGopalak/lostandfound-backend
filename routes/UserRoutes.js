import UserController from '../controllers/UserController.js';
import express from 'express';
const router = express.Router();

// Route to handle user registration
router.post('/register', UserController.registerUser);
router.post('/login', UserController.loginUser); 
router.post('/report', UserController.reportItem);
router.get('/reports', UserController.getReports);
router.post('/adminlogin', UserController.AdminLogin);
router.post('/admin/register', UserController.adminRegister);
router.post('/reports/:reportId/approve', UserController.approveReport);
router.post('/claims', UserController.ClaimItem);
router.get('/getclaims', UserController.getClaims);
router.post('/claims/:claimId/approve', UserController.appreveClaim);
router.post('/claims/:claimId/reject', UserController.rejectClaim);

export default router;
