import Payment from '../models/Payment.js';
import User from '../models/User.js';

export const getPendingPayments = async (req, res) => {
  try {
    const userId = req.userId;
    const payments = await Payment.find({
      userId,
      status: 'pending',
    }).populate('borrowId');

    const totalPending = payments.reduce((sum, p) => sum + p.amount, 0);

    res.status(200).json({
      success: true,
      count: payments.length,
      totalPending,
      payments,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getPaymentHistory = async (req, res) => {
  try {
    const userId = req.userId;
    const payments = await Payment.find({ userId }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: payments.length,
      payments,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const makePayment = async (req, res) => {
  try {
    const { paymentId } = req.body;
    const userId = req.userId;

    const payment = await Payment.findById(paymentId);

    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    if (payment.userId.toString() !== userId) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (payment.status === 'paid') {
      return res.status(400).json({ message: 'Payment already made' });
    }

    // Update payment
    payment.status = 'paid';
    payment.paymentDate = new Date();
    await payment.save();

    // Update user debt
    const user = await User.findById(userId);
    user.totalDebt = Math.max(0, user.totalDebt - payment.amount);
    await user.save();

    res.status(200).json({
      success: true,
      payment,
      updatedDebt: user.totalDebt,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const makeFullPayment = async (req, res) => {
  try {
    const userId = req.userId;

    const pendingPayments = await Payment.find({
      userId,
      status: 'pending',
    });

    const totalAmount = pendingPayments.reduce((sum, p) => sum + p.amount, 0);

    if (totalAmount === 0) {
      return res.status(400).json({ message: 'No pending payments' });
    }

    // Mark all as paid
    await Payment.updateMany(
      { userId, status: 'pending' },
      { status: 'paid', paymentDate: new Date() }
    );

    // Update user debt
    const user = await User.findById(userId);
    user.totalDebt = 0;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Payment successful',
      paidAmount: totalAmount,
      updatedDebt: 0,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getUserDebt = async (req, res) => {
  try {
    const userId = req.userId;
    const user = await User.findById(userId);

    res.status(200).json({
      success: true,
      totalDebt: user.totalDebt,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
