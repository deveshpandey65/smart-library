'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '../../../components/Navbar';
import ProtectedRoute from '../../../components/ProtectedRoute';
import { borrowAPI } from '../../../lib/apiClient';

function ReturnBookContent() {
  const router = useRouter();
  const params = useParams();
  const borrowId = params.id;

  const [borrow, setBorrow] = useState(null);
  const [loading, setLoading] = useState(true);
  const [returning, setReturning] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    const fetchBorrow = async () => {
      try {
        const response = await borrowAPI.getActive();
        if (response.data.borrow && response.data.borrow._id === borrowId) {
          setBorrow(response.data.borrow);
        } else {
          setResult({ error: 'Borrow record not found' });
        }
      } catch (error) {
        console.error('Error fetching borrow:', error);
        setResult({ error: 'Error loading borrow details' });
      } finally {
        setLoading(false);
      }
    };

    fetchBorrow();
  }, [borrowId]);

  const handleReturn = async () => {
    try {
      setReturning(true);
      const response = await borrowAPI.return({ borrowId });
      setResult({
        success: true,
        overdueCharge: response.data.overdueCharge,
        totalAmount: response.data.totalAmount,
      });
    } catch (error) {
      console.error('Error returning book:', error);
      setResult({
        error: error.response?.data?.message || 'Error returning book',
      });
    } finally {
      setReturning(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex justify-center items-center h-96">
          <p className="text-xl text-gray-600">Loading...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {result?.success ? (
          <div className="bg-white p-8 rounded-lg shadow-lg text-center">
            <h2 className="text-3xl font-bold text-green-600 mb-4">✅ Book Returned Successfully!</h2>

            <div className="bg-gray-50 p-6 rounded-lg mb-6 space-y-3">
              <p>
                <span className="font-semibold">Original Cost:</span> ${borrow.cost.toFixed(2)}
              </p>
              {result.overdueCharge > 0 && (
                <p className="text-red-600">
                  <span className="font-semibold">Overdue Charge:</span> $
                  {result.overdueCharge.toFixed(2)}
                </p>
              )}
              <p className="text-xl font-bold border-t border-gray-300 pt-3">
                Total Amount: ${result.totalAmount.toFixed(2)}
              </p>
            </div>

            <p className="text-gray-600 mb-6">
              {result.overdueCharge > 0
                ? 'Your book was returned late. Please settle the payment in the Payments section.'
                : 'Your payment has been recorded.'}
            </p>

            <div className="flex gap-4 justify-center">
              <Link
                href="/dashboard"
                className="bg-primary text-white px-6 py-2 rounded hover:bg-blue-700 transition"
              >
                Back to Dashboard
              </Link>
              {result.overdueCharge > 0 && (
                <Link
                  href="/payments"
                  className="bg-accent text-primary px-6 py-2 rounded hover:bg-orange-400 transition"
                >
                  Go to Payments
                </Link>
              )}
            </div>
          </div>
        ) : result?.error ? (
          <div className="bg-white p-8 rounded-lg shadow-lg">
            <h2 className="text-2xl font-bold text-red-600 mb-4">Error</h2>
            <p className="text-gray-600 mb-6">{result.error}</p>
            <Link
              href="/dashboard"
              className="inline-block bg-primary text-white px-6 py-2 rounded hover:bg-blue-700 transition"
            >
              Back to Dashboard
            </Link>
          </div>
        ) : borrow ? (
          <div className="bg-white p-8 rounded-lg shadow-lg">
            <h2 className="text-3xl font-bold text-primary mb-6">Return Book</h2>

            <div className="bg-gray-50 p-6 rounded-lg mb-6 space-y-3">
              <p>
                <span className="font-semibold">Book Title:</span> {borrow.bookId?.title}
              </p>
              <p>
                <span className="font-semibold">Author:</span> {borrow.bookId?.author}
              </p>
              <p>
                <span className="font-semibold">Borrowed Date:</span>{' '}
                {new Date(borrow.borrowDate).toLocaleDateString()}
              </p>
              <p>
                <span className="font-semibold">Due Date:</span>{' '}
                {new Date(borrow.dueDate).toLocaleDateString()}
              </p>
              <p>
                <span className="font-semibold">Days Borrowed:</span>{' '}
                {Math.ceil((new Date() - new Date(borrow.borrowDate)) / (1000 * 60 * 60 * 24))}
              </p>
              <p className="text-lg font-bold text-accent border-t border-gray-300 pt-3">
                Borrow Cost: ${borrow.cost.toFixed(2)}
              </p>
            </div>

            {new Date() > new Date(borrow.dueDate) && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
                <p className="font-semibold">⚠️ This book is overdue!</p>
                <p>Overdue charges will be calculated upon return.</p>
              </div>
            )}

            <div className="flex gap-4">
              <button
                onClick={handleReturn}
                disabled={returning}
                className="flex-1 bg-primary text-white py-3 rounded font-semibold hover:bg-blue-700 transition disabled:opacity-50"
              >
                {returning ? 'Processing...' : 'Confirm Return'}
              </button>
              <Link
                href="/dashboard"
                className="flex-1 bg-gray-300 text-gray-800 py-3 rounded font-semibold hover:bg-gray-400 transition text-center"
              >
                Cancel
              </Link>
            </div>
          </div>
        ) : null}
      </div>
    </main>
  );
}

export default function ReturnBookPage() {
  return (
    <ProtectedRoute>
      <ReturnBookContent />
    </ProtectedRoute>
  );
}
