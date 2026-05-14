import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js';
import bookRoutes from './routes/books.js';
import borrowRoutes from './routes/borrows.js';
import paymentRoutes from './routes/payments.js';
import Book from './models/Book.js';

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Database connection
mongoose
  .connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/smart-library')
  .then(() => {
    console.log('MongoDB connected');
    initializeBooks();
  })
  .catch((err) => console.log('MongoDB connection error:', err));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/borrows', borrowRoutes);
app.use('/api/payments', paymentRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({ success: true, message: 'Server is running' });
});

// Initialize books with sample data
const initializeBooks = async () => {
  try {
    const bookCount = await Book.countDocuments();
    if (bookCount === 0) {
      const sampleBooks = [
        {
          title: 'The Great Gatsby',
          author: 'F. Scott Fitzgerald',
          isbn: 'ISBN001',
          category: 'Fiction',
          dailyCost: 5,
          description: 'A classic novel of the Jazz Age',
          available: true,
        },
        {
          title: 'To Kill a Mockingbird',
          author: 'Harper Lee',
          isbn: 'ISBN002',
          category: 'Fiction',
          dailyCost: 4,
          description: 'A gripping tale of racial injustice',
          available: true,
        },
        {
          title: '1984',
          author: 'George Orwell',
          isbn: 'ISBN003',
          category: 'Fiction',
          dailyCost: 6,
          description: 'A dystopian novel about totalitarianism',
          available: true,
        },
        {
          title: 'Pride and Prejudice',
          author: 'Jane Austen',
          isbn: 'ISBN004',
          category: 'Fiction',
          dailyCost: 4,
          description: 'A romantic novel of manners',
          available: true,
        },
        {
          title: 'The Catcher in the Rye',
          author: 'J.D. Salinger',
          isbn: 'ISBN005',
          category: 'Fiction',
          dailyCost: 5,
          description: 'A novel about teenage alienation',
          available: true,
        },
        {
          title: 'Sapiens',
          author: 'Yuval Noah Harari',
          isbn: 'ISBN006',
          category: 'Non-Fiction',
          dailyCost: 7,
          description: 'A history of humankind',
          available: true,
        },
        {
          title: 'Educated',
          author: 'Tara Westover',
          isbn: 'ISBN007',
          category: 'Biography',
          dailyCost: 6,
          description: 'A memoir of education and family',
          available: true,
        },
        {
          title: 'Thinking, Fast and Slow',
          author: 'Daniel Kahneman',
          isbn: 'ISBN008',
          category: 'Non-Fiction',
          dailyCost: 7,
          description: 'Understanding decision-making',
          available: true,
        },
        {
          title: 'The Selfish Gene',
          author: 'Richard Dawkins',
          isbn: 'ISBN009',
          category: 'Science',
          dailyCost: 6,
          description: 'Evolution and genes',
          available: true,
        },
        {
          title: 'A Brief History of Time',
          author: 'Stephen Hawking',
          isbn: 'ISBN010',
          category: 'Science',
          dailyCost: 5,
          description: 'Cosmology and physics',
          available: true,
        },
        {
          title: 'Clean Code',
          author: 'Robert C. Martin',
          isbn: 'ISBN011',
          category: 'Technology',
          dailyCost: 8,
          description: 'Writing maintainable code',
          available: true,
        },
        {
          title: 'Design Patterns',
          author: 'Gang of Four',
          isbn: 'ISBN012',
          category: 'Technology',
          dailyCost: 8,
          description: 'Reusable object-oriented design',
          available: true,
        },
        {
          title: 'The Pragmatic Programmer',
          author: 'Hunt and Thomas',
          isbn: 'ISBN013',
          category: 'Technology',
          dailyCost: 7,
          description: 'Practical programming advice',
          available: true,
        },
        {
          title: 'Guns, Germs, and Steel',
          author: 'Jared Diamond',
          isbn: 'ISBN014',
          category: 'History',
          dailyCost: 7,
          description: 'Origins of human inequality',
          available: true,
        },
        {
          title: 'The Silk Roads',
          author: 'Peter Frankopan',
          isbn: 'ISBN015',
          category: 'History',
          dailyCost: 6,
          description: 'A new history of the world',
          available: true,
        },
        {
          title: 'Steve Jobs',
          author: 'Walter Isaacson',
          isbn: 'ISBN016',
          category: 'Biography',
          dailyCost: 6,
          description: 'The exclusive biography',
          available: true,
        },
        {
          title: 'Elon Musk',
          author: 'Walter Isaacson',
          isbn: 'ISBN017',
          category: 'Biography',
          dailyCost: 7,
          description: 'The unauthorized biography',
          available: true,
        },
        {
          title: 'Atomic Habits',
          author: 'James Clear',
          isbn: 'ISBN018',
          category: 'Non-Fiction',
          dailyCost: 6,
          description: 'Tiny changes, remarkable results',
          available: true,
        },
        {
          title: 'The Lean Startup',
          author: 'Eric Ries',
          isbn: 'ISBN019',
          category: 'Non-Fiction',
          dailyCost: 6,
          description: 'Building startup methodology',
          available: true,
        },
        {
          title: 'Zero to One',
          author: 'Peter Thiel',
          isbn: 'ISBN020',
          category: 'Non-Fiction',
          dailyCost: 7,
          description: 'Notes on startups and innovation',
          available: true,
        },
      ];

      await Book.insertMany(sampleBooks);
      console.log('Sample books initialized');
    }
  } catch (error) {
    console.log('Error initializing books:', error);
  }
};

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
