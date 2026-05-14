'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '../../components/Navbar';
import ProtectedRoute from '../../components/ProtectedRoute';
import { useAuth } from '../../hooks/useAuth';
import { borrowAPI, paymentAPI } from '../../lib/apiClient';

function DashboardContent() {
  const { user } = useAuth();
  const [activeBorrow, setActiveBorrow] = useState(null);
  const [debt, setDebt] = useState(0);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [borrowRes, debtRes] = await Promise.all([
          borrowAPI.getActive(),
          paymentAPI.getDebt(),
        ]);

        setActiveBorrow(borrowRes.data.borrow);
        setDebt(debtRes.data.totalDebt);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <p className="text-xl text-gray-600">Loading...</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-4xl font-bold text-primary mb-8">Dashboard</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          {/* User Info */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-2xl font-semibold text-primary mb-4">Welcome, {user?.name}!</h2>
            <p className="text-gray-600 mb-2">Email: {user?.email}</p>
            <p className="text-gray-600">Member since: {new Date().toLocaleDateString()}</p>
          </div>

          {/* Debt Status */}
          <div className={`p-6 rounded-lg shadow ${debt > 0 ? 'bg-red-50' : 'bg-green-50'}`}>
            <h2 className="text-xl font-semibold mb-4">
              {debt > 0 ? '⚠️ Pending Debt' : '✅ All Clear'}
            </h2>
            <p className={`text-3xl font-bold ${debt > 0 ? 'text-red-600' : 'text-green-600'}`}>
              ${debt.toFixed(2)}
            </p>
            {debt > 0 && (
              <Link
                href="/payments"
                className="mt-4 inline-block bg-primary text-white px-4 py-2 rounded hover:bg-blue-700 transition"
              >
                Pay Now
              </Link>
            )}
          </div>
        </div>

        {/* Active Borrow */}
        {activeBorrow ? (
          <div className="bg-white p-6 rounded-lg shadow mb-8">
            <h2 className="text-2xl font-semibold text-primary mb-4">📖 Currently Borrowing</h2>
            <div className="space-y-2">
              <p>
                <span className="font-semibold">Book:</span> {activeBorrow.bookId?.title}
              </p>
              <p>
                <span className="font-semibold">Author:</span> {activeBorrow.bookId?.author}
              </p>
              <p>
                <span className="font-semibold">Borrow Date:</span>{' '}
                {new Date(activeBorrow.borrowDate).toLocaleDateString()}
              </p>
              <p>
                <span className="font-semibold">Due Date:</span>{' '}
                {new Date(activeBorrow.dueDate).toLocaleDateString()}
              </p>
              <p>
                <span className="font-semibold">Cost:</span> ${activeBorrow.cost.toFixed(2)}
              </p>
            </div>

            <div className="mt-6 flex gap-4">
              <Link
                href="/library"
                className="bg-primary text-white px-6 py-2 rounded hover:bg-blue-700 transition"
              >
                Browse Library
              </Link>
              <button
                onClick={() => router.push(`/return-book/${activeBorrow._id}`)}
                className="bg-accent text-primary px-6 py-2 rounded hover:bg-orange-400 transition"
              >
                Return Book
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-blue-50 p-6 rounded-lg shadow mb-8">
            <h2 className="text-2xl font-semibold text-primary mb-4">No Active Borrows</h2>
            <p className="text-gray-600 mb-4">You can borrow a book from the library now!</p>
            <Link
              href="/library"
              className="inline-block bg-primary text-white px-6 py-2 rounded hover:bg-blue-700 transition"
            >
              Go to Library
            </Link>
          </div>
        )}

        {/* Quick Links */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link
            href="/library"
            className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition text-center"
          >
            <p className="text-3xl mb-2">📚</p>
            <h3 className="font-semibold text-lg mb-2">Browse Library</h3>
            <p className="text-gray-600 text-sm">Browse and borrow books</p>
          </Link>

          <Link
            href="/history"
            className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition text-center"
          >
            <p className="text-3xl mb-2">📊</p>
            <h3 className="font-semibold text-lg mb-2">View History</h3>
            <p className="text-gray-600 text-sm">Check your borrowing history</p>
          </Link>

          <Link
            href="/payments"
            className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition text-center"
          >
            <p className="text-3xl mb-2">💳</p>
            <h3 className="font-semibold text-lg mb-2">Manage Payments</h3>
            <p className="text-gray-600 text-sm">View and pay your bills</p>
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}
