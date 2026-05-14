import mongoose from 'mongoose';

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide a title'],
      trim: true,
    },
    author: {
      type: String,
      required: [true, 'Please provide an author'],
      trim: true,
    },
    isbn: {
      type: String,
      required: [true, 'Please provide an ISBN'],
      unique: true,
    },
    category: {
      type: String,
      required: true,
      enum: ['Fiction', 'Non-Fiction', 'Science', 'Technology', 'History', 'Biography'],
    },
    dailyCost: {
      type: Number,
      required: [true, 'Please provide a daily cost'],
      default: 5,
    },
    available: {
      type: Boolean,
      default: true,
    },
    borrowedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    coverImage: {
      type: String,
      default: null,
    },
    description: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

export default mongoose.model('Book', bookSchema);
