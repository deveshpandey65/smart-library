'use client';

import { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import ProtectedRoute from '../../components/ProtectedRoute';
import { paymentAPI } from '../../lib/apiClient';

function PaymentsContent() {
  const [pendingPayments, setPendingPayments] = useState([]);
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [totalPending, setTotalPending] = useState(0);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [activeTab, setActiveTab] = useState('pending');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [pendingRes, historyRes] = await Promise.all([
          paymentAPI.getPending(),
          paymentAPI.getHistory(),
        ]);
        console.log('Pending Payments:', pendingRes.data);
        console.log('Payment History:', historyRes.data);

        setPendingPayments(pendingRes.data.payments);
        setTotalPending(pendingRes.data.totalPending);
        setPaymentHistory(historyRes.data.payments);
      } catch (error) {
        console.error('Error fetching payments:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handlePayAll = async () => {
    if (totalPending === 0) {
      alert('No pending payments');
      return;
    }

    try {
      setPaying(true);
      await paymentAPI.makeFullPayment();
      alert('Payment successful!');
      // Refresh data
      window.location.reload();
    } catch (error) {
      console.error('Error making payment:', error);
      alert('Error making payment');
    } finally {
      setPaying(false);
    }
  };

  const handlePaySingle = async (paymentId) => {
    try {
      setPaying(true);
      await paymentAPI.makePayment({ paymentId });
      alert('Payment successful!');
      // Refresh data
      window.location.reload();
    } catch (error) {
      console.error('Error making payment:', error);
      alert('Error making payment');
    } finally {
      setPaying(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <p className="text-xl text-gray-600">Loading payments...</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-4xl font-bold text-primary mb-8">💳 Payments</h1>

        {/* Total Debt Summary */}
        <div className={`p-6 rounded-lg shadow mb-8 ${totalPending > 0 ? 'bg-red-50' : 'bg-green-50'}`}>
          <h2 className="text-xl font-semibold mb-2">
            {totalPending > 0 ? '⚠️ Total Pending' : '✅ All Paid'}
          </h2>
          <p className={`text-4xl font-bold mb-4 ${totalPending > 0 ? 'text-red-600' : 'text-green-600'}`}>
            ${totalPending.toFixed(2)}
          </p>

          {totalPending > 0 && (
            <button
              onClick={handlePayAll}
              disabled={paying}
              className="bg-primary text-white px-6 py-2 rounded hover:bg-blue-700 transition disabled:opacity-50"
            >
              {paying ? 'Processing...' : 'Pay All Now'}
            </button>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-6">
          <button
            onClick={() => setActiveTab('pending')}
            className={`px-6 py-2 rounded font-semibold transition ${
              activeTab === 'pending'
                ? 'bg-primary text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            Pending ({pendingPayments.length})
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-6 py-2 rounded font-semibold transition ${
              activeTab === 'history'
                ? 'bg-primary text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            History ({paymentHistory.length})
          </button>
        </div>

        {/* Pending Payments */}
        {activeTab === 'pending' && (
          <>
            {pendingPayments.length > 0 ? (
              <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="w-full">
                  <thead className="bg-primary text-white">
                    <tr>
                      <th className="px-6 py-3 text-left text-sm font-semibold">Description</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold">Amount</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold">Due Date</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {pendingPayments.map((payment) => (
                      <tr key={payment._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm">{payment.description}</td>
                        <td className="px-6 py-4 text-sm font-semibold text-accent">
                          ${payment.amount.toFixed(2)}
                        </td>
                        <td className="px-6 py-4 text-sm">
                          {new Date(payment.dueDate).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <button
                            onClick={() => handlePaySingle(payment._id)}
                            disabled={paying}
                            className="bg-primary text-white px-4 py-1 rounded hover:bg-blue-700 transition disabled:opacity-50 text-xs"
                          >
                            Pay
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="bg-green-50 p-8 rounded-lg text-center">
                <p className="text-gray-600 text-lg">✅ No pending payments. You&apos;re all set!</p>
              </div>
            )}
          </>
        )}

        {/* Payment History */}
        {activeTab === 'history' && (
          <>
            {paymentHistory.length > 0 ? (
              <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="w-full">
                  <thead className="bg-primary text-white">
                    <tr>
                      <th className="px-6 py-3 text-left text-sm font-semibold">Description</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold">Amount</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold">Date</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {paymentHistory.map((payment) => (
                      <tr key={payment._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm">{payment.description}</td>
                        <td className="px-6 py-4 text-sm font-semibold">
                          ${payment.amount.toFixed(2)}
                        </td>
                        <td className="px-6 py-4 text-sm">
                          {payment.paymentDate
                            ? new Date(payment.paymentDate).toLocaleDateString()
                            : '-'}
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              payment.status === 'paid'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-yellow-100 text-yellow-800'
                            }`}
                          >
                            {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="bg-blue-50 p-8 rounded-lg text-center">
                <p className="text-gray-600 text-lg">No payment history yet.</p>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}

export default function PaymentsPage() {
  return (
    <ProtectedRoute>
      <PaymentsContent />
    </ProtectedRoute>
  );
}
