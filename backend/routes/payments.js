import express from 'express';
import {
  getPendingPayments,
  getPaymentHistory,
  makePayment,
  makeFullPayment,
  getUserDebt,
} from '../controllers/paymentController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/pending', protect, getPendingPayments);
router.get('/history', protect, getPaymentHistory);
router.get('/debt', protect, getUserDebt);
router.post('/pay', protect, makePayment);
router.post('/pay-all', protect, makeFullPayment);

export default router;
