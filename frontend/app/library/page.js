'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '../../components/Navbar';
import ProtectedRoute from '../../components/ProtectedRoute';
import { bookAPI, borrowAPI } from '../../lib/apiClient';

function LibraryContent() {
  const [books, setBooks] = useState([]);
  const [filteredBooks, setFilteredBooks] = useState([]);
  const [category, setCategory] = useState('');
  const [selectedBook, setSelectedBook] = useState(null);
  const [daysToKeep, setDaysToKeep] = useState(7);
  const [loading, setLoading] = useState(true);
  const [borrowing, setBorrowing] = useState(false);
  const router = useRouter();

  const categories = ['Fiction', 'Non-Fiction', 'Science', 'Technology', 'History', 'Biography'];

  useEffect(() => {
    const fetchBooks = async () => {
      try {
        const response = await bookAPI.getAll({ available: true });
        setBooks(response.data.books);
        setFilteredBooks(response.data.books);
      } catch (error) {
        console.error('Error fetching books:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, []);

  useEffect(() => {
    let filtered = books;
    if (category) {
      filtered = filtered.filter((book) => book.category === category);
    }
    setFilteredBooks(filtered);
  }, [category, books]);

  const handleBorrow = async (book) => {
    try {
      setBorrowing(true);
      const response = await bookAPI.getById(book._id);
      setSelectedBook({ ...book, ...response.data.book });
      setDaysToKeep(7);
    } catch (error) {
      console.error('Error:', error);
      alert('Error loading book details');
    } finally {
      setBorrowing(false);
    }
  };

  const confirmBorrow = async () => {
    if (!selectedBook) return;

    try {
      setBorrowing(true);
      await borrowAPI.borrow({
        bookId: selectedBook._id,
        daysToKeep: daysToKeep,
      });
      alert('Book borrowed successfully!');
      setSelectedBook(null);
      // Refresh the books list
      window.location.reload();
    } catch (error) {
      console.error('Error borrowing book:', error);
      alert(error.response?.data?.message || 'Error borrowing book');
    } finally {
      setBorrowing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <p className="text-xl text-gray-600">Loading books...</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-4xl font-bold text-primary mb-8">📚 Library</h1>

        {/* Filter */}
        <div className="bg-white p-6 rounded-lg shadow mb-8">
          <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Books Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {filteredBooks.length > 0 ? (
            filteredBooks.map((book) => (
              <div key={book._id} className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
                <h3 className="text-xl font-semibold text-primary mb-2">{book.title}</h3>
                <p className="text-gray-600 mb-1">
                  <span className="font-medium">Author:</span> {book.author}
                </p>
                <p className="text-gray-600 mb-1">
                  <span className="font-medium">Category:</span> {book.category}
                </p>
                <p className="text-gray-600 mb-4">
                  <span className="font-medium">Daily Cost:</span> ${book.dailyCost}/day
                </p>
                <p className="text-sm text-gray-500 mb-4">{book.description}</p>

                <button
                  onClick={() => handleBorrow(book)}
                  disabled={borrowing || !book.available}
                  className="w-full bg-primary text-white py-2 rounded hover:bg-blue-700 transition disabled:opacity-50"
                >
                  {borrowing ? 'Loading...' : 'Borrow'}
                </button>
              </div>
            ))
          ) : (
            <p className="text-gray-600">No books available in this category.</p>
          )}
        </div>
      </div>

      {/* Borrow Modal */}
      {selectedBook && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full">
            <h2 className="text-2xl font-semibold text-primary mb-4">{selectedBook.title}</h2>

            <div className="mb-6 space-y-2">
              <p>
                <span className="font-semibold">Author:</span> {selectedBook.author}
              </p>
              <p>
                <span className="font-semibold">Daily Cost:</span> ${selectedBook.dailyCost}
              </p>
              <p>
                <span className="font-semibold">Days to Keep:</span>{' '}
                <input
                  type="number"
                  min="1"
                  max="30"
                  value={daysToKeep}
                  onChange={(e) => setDaysToKeep(parseInt(e.target.value))}
                  className="border border-gray-300 rounded px-2 py-1 w-16"
                />
              </p>
              <p className="text-lg font-semibold text-accent">
                Total Cost: ${(selectedBook.dailyCost * daysToKeep).toFixed(2)}
              </p>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => setSelectedBook(null)}
                className="flex-1 bg-gray-300 text-gray-800 py-2 rounded hover:bg-gray-400 transition"
              >
                Cancel
              </button>
              <button
                onClick={confirmBorrow}
                disabled={borrowing}
                className="flex-1 bg-primary text-white py-2 rounded hover:bg-blue-700 transition disabled:opacity-50"
              >
                {borrowing ? 'Processing...' : 'Confirm Borrow'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default function LibraryPage() {
  return (
    <ProtectedRoute>
      <LibraryContent />
    </ProtectedRoute>
  );
}
