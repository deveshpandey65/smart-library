'use client';

import Link from 'next/link';
import Navbar from '../components/Navbar';
import { useAuth } from '../hooks/useAuth';

export default function Home() {
  const { isAuthenticated } = useAuth();

  return (
    <main className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h1 className="text-5xl font-bold text-primary mb-6">
            Welcome to Smart Library
          </h1>
          <p className="text-xl text-gray-600 mb-12">
            Manage your book borrowing and payments with ease
          </p>

          {isAuthenticated ? (
            <div className="flex gap-4 justify-center">
              <Link
                href="/dashboard"
                className="bg-primary text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
              >
                Go to Dashboard
              </Link>
              <Link
                href="/library"
                className="bg-accent text-primary px-8 py-3 rounded-lg font-semibold hover:bg-orange-400 transition"
              >
                Browse Library
              </Link>
            </div>
          ) : (
            <div className="flex gap-4 justify-center">
              <Link
                href="/login"
                className="bg-primary text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="bg-accent text-primary px-8 py-3 rounded-lg font-semibold hover:bg-orange-400 transition"
              >
                Register
              </Link>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-20">
            <div className="bg-white p-8 rounded-lg shadow">
              <h3 className="text-xl font-semibold text-primary mb-4">📖 Borrow Books</h3>
              <p className="text-gray-600">
                Browse our collection of 20+ books across various categories and borrow them today.
              </p>
            </div>

            <div className="bg-white p-8 rounded-lg shadow">
              <h3 className="text-xl font-semibold text-primary mb-4">💳 Easy Payments</h3>
              <p className="text-gray-600">
                Track your borrowing costs and manage payments with a simple interface.
              </p>
            </div>

            <div className="bg-white p-8 rounded-lg shadow">
              <h3 className="text-xl font-semibold text-primary mb-4">📊 Track History</h3>
              <p className="text-gray-600">
                View your complete borrowing history and payment records in one place.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
