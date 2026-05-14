import Borrow from '../models/Borrow.js';
import Book from '../models/Book.js';
import User from '../models/User.js';
import Payment from '../models/Payment.js';

export const borrowBook = async (req, res) => {
  try {
    const { bookId, daysToKeep } = req.body;
    const userId = req.userId;

    // Validation
    if (!bookId || !daysToKeep) {
      return res.status(400).json({ message: 'Please provide bookId and daysToKeep' });
    }

    if (daysToKeep < 1 || daysToKeep > 30) {
      return res.status(400).json({ message: 'Days to keep must be between 1 and 30' });
    }

    // Check if user has active borrow
    const activeBorrow = await Borrow.findOne({
      userId,
      status: 'active',
    });

    if (activeBorrow) {
      return res.status(400).json({ message: 'You have an active borrow. Return it first.' });
    }

    // Check user debt
    const user = await User.findById(userId);
    if (user.totalDebt > 0) {
      return res.status(400).json({ message: 'Please clear your debt before borrowing' });
    }

    // Check book availability
    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    if (!book.available) {
      return res.status(400).json({ message: 'Book is not available' });
    }

    // Create borrow record
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + daysToKeep);

    const cost = book.dailyCost * daysToKeep;

    const borrow = await Borrow.create({
      userId,
      bookId,
      dueDate,
      cost,
    });

    // Update book availability
    book.available = false;
    book.borrowedBy = userId;
    await book.save();

    // Add to user's borrow history
    user.borrowHistory.push(borrow._id);
    await user.save();

    // Create payment record
    const payment = await Payment.create({
      userId,
      amount: cost,
      borrowId: borrow._id,
      dueDate,
      description: `Payment for: ${book.title}`,
    });

    user.paymentHistory.push(payment._id);
    user.totalDebt += cost;
    await user.save();

    res.status(201).json({
      success: true,
      borrow: {
        ...borrow.toObject(),
        bookTitle: book.title,
      },
      payment,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const returnBook = async (req, res) => {
  try {
    const { borrowId } = req.body;
    const userId = req.userId;

    const borrow = await Borrow.findById(borrowId).populate('bookId');

    if (!borrow) {
      return res.status(404).json({ message: 'Borrow record not found' });
    }

    if (borrow.userId.toString() !== userId) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (borrow.status !== 'active') {
      return res.status(400).json({ message: 'This borrow is already returned' });
    }

    // Calculate overdue charges
    const now = new Date();
    let overdueCharge = 0;

    if (now > borrow.dueDate) {
      const overdueDays = Math.ceil((now - borrow.dueDate) / (1000 * 60 * 60 * 24));
      overdueCharge = overdueDays * borrow.bookId.dailyCost;
    }

    // Update borrow
    borrow.returnDate = now;
    borrow.status = 'returned';
    borrow.overdueCharge = overdueCharge;
    await borrow.save();

    // Update book
    const book = await Book.findById(borrow.bookId);
    book.available = true;
    book.borrowedBy = null;
    await book.save();

    // Update payment
    const payment = await Payment.findOne({ borrowId });
    if (payment && payment.status === 'pending') {
      payment.amount = borrow.cost + overdueCharge;
      await payment.save();
    }

    // Update user debt
    const user = await User.findById(userId);
    user.totalDebt = borrow.cost + overdueCharge;
    await user.save();

    res.status(200).json({
      success: true,
      borrow,
      overdueCharge,
      totalAmount: borrow.cost + overdueCharge,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getBorrowHistory = async (req, res) => {
  try {
    const userId = req.userId;
    const borrows = await Borrow.find({ userId }).populate('bookId').sort({ borrowDate: -1 });

    res.status(200).json({
      success: true,
      count: borrows.length,
      borrows,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getActiveBorrow = async (req, res) => {
  try {
    const userId = req.userId;
    const activeBorrow = await Borrow.findOne({ userId, status: 'active' }).populate('bookId');

    res.status(200).json({
      success: true,
      borrow: activeBorrow,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
