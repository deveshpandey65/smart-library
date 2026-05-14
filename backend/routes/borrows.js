import express from 'express';
import {
  borrowBook,
  returnBook,
  getBorrowHistory,
  getActiveBorrow,
} from '../controllers/borrowController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/borrow', protect, borrowBook);
router.post('/return', protect, returnBook);
router.get('/history', protect, getBorrowHistory);
router.get('/active', protect, getActiveBorrow);

export default router;
