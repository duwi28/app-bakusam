import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

interface Payment {
  id: string;
  order_id: string;
  amount: number;
  payment_method: 'cash' | 'gopay' | 'ovo' | 'dana' | 'credit_card';
  status: 'pending' | 'success' | 'failed' | 'refunded';
  gateway: 'ipaymu' | 'cash';
  transaction_id: string;
  created_at: string;
  paid_at?: string;
  refunded_at?: string;
  customer: {
    name: string;
    email: string;
    phone: string;
  };
  driver: {
    name: string;
    phone: string;
  };
}

const PaymentManagement: React.FC = () => {
  const { t } = useTranslation();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [filteredPayments, setFilteredPayments] = useState<Payment[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'success' | 'failed' | 'refunded'>('all');
  const [methodFilter, setMethodFilter] = useState<'all' | 'cash' | 'gopay' | 'ovo' | 'dana' | 'credit_card'>('all');
  const [dateRange, setDateRange] = useState<'today' | 'week' | 'month' | 'all'>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);

  // Mock data
  useEffect(() => {
    const mockPayments: Payment[] = [
      {
        id: '1',
        order_id: 'ORD-001',
        amount: 25000,
        payment_method: 'gopay',
        status: 'success',
        gateway: 'ipaymu',
        transaction_id: 'TXN-001',
        created_at: '2024-01-20T10:30:00Z',
        paid_at: '2024-01-20T10:32:00Z',
        customer: {
          name: 'John Doe',
          email: 'john@example.com',
          phone: '+6281234567890'
        },
        driver: {
          name: 'Ahmad Supriadi',
          phone: '+6281234567891'
        }
      },
      {
        id: '2',
        order_id: 'ORD-002',
        amount: 35000,
        payment_method: 'cash',
        status: 'success',
        gateway: 'cash',
        transaction_id: 'CASH-002',
        created_at: '2024-01-20T11:15:00Z',
        paid_at: '2024-01-20T11:20:00Z',
        customer: {
          name: 'Jane Smith',
          email: 'jane@example.com',
          phone: '+6281234567892'
        },
        driver: {
          name: 'Budi Santoso',
          phone: '+6281234567893'
        }
      },
      {
        id: '3',
        order_id: 'ORD-003',
        amount: 18000,
        payment_method: 'ovo',
        status: 'pending',
        gateway: 'ipaymu',
        transaction_id: 'TXN-003',
        created_at: '2024-01-20T12:00:00Z',
        customer: {
          name: 'Bob Johnson',
          email: 'bob@example.com',
          phone: '+6281234567894'
        },
        driver: {
          name: 'Cahyo Wijaya',
          phone: '+6281234567895'
        }
      },
      {
        id: '4',
        order_id: 'ORD-004',
        amount: 42000,
        payment_method: 'dana',
        status: 'failed',
        gateway: 'ipaymu',
        transaction_id: 'TXN-004',
        created_at: '2024-01-20T13:30:00Z',
        customer: {
          name: 'Alice Brown',
          email: 'alice@example.com',
          phone: '+6281234567896'
        },
        driver: {
          name: 'Dedi Kurniawan',
          phone: '+6281234567897'
        }
      },
      {
        id: '5',
        order_id: 'ORD-005',
        amount: 30000,
        payment_method: 'credit_card',
        status: 'refunded',
        gateway: 'ipaymu',
        transaction_id: 'TXN-005',
        created_at: '2024-01-19T14:00:00Z',
        paid_at: '2024-01-19T14:05:00Z',
        refunded_at: '2024-01-20T09:00:00Z',
        customer: {
          name: 'Charlie Wilson',
          email: 'charlie@example.com',
          phone: '+6281234567898'
        },
        driver: {
          name: 'Eko Prasetyo',
          phone: '+6281234567899'
        }
      }
    ];

    setTimeout(() => {
      setPayments(mockPayments);
      setFilteredPayments(mockPayments);
      setIsLoading(false);
    }, 1000);
  }, []);

  // Filter payments
  useEffect(() => {
    let filtered = payments;

    if (searchTerm) {
      filtered = filtered.filter(payment =>
        payment.order_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        payment.transaction_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        payment.customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        payment.driver.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(payment => payment.status === statusFilter);
    }

    if (methodFilter !== 'all') {
      filtered = filtered.filter(payment => payment.payment_method === methodFilter);
    }

    // Date range filter
    const now = new Date();
    if (dateRange !== 'all') {
      filtered = filtered.filter(payment => {
        const paymentDate = new Date(payment.created_at);
        switch (dateRange) {
          case 'today':
            return paymentDate.toDateString() === now.toDateString();
          case 'week':
            const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            return paymentDate >= weekAgo;
          case 'month':
            const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
            return paymentDate >= monthAgo;
          default:
            return true;
        }
      });
    }

    setFilteredPayments(filtered);
  }, [payments, searchTerm, statusFilter, methodFilter, dateRange]);

  const getStatusBadge = (status: string) => {
    const badges = {
      pending: 'bg-yellow-100 text-yellow-800',
      success: 'bg-green-100 text-green-800',
      failed: 'bg-red-100 text-red-800',
      refunded: 'bg-gray-100 text-gray-800'
    };
    return badges[status as keyof typeof badges] || 'bg-gray-100 text-gray-800';
  };

  const getMethodIcon = (method: string) => {
    const icons = {
      cash: 'fas fa-money-bill-wave',
      gopay: 'fab fa-google-pay',
      ovo: 'fas fa-mobile-alt',
      dana: 'fas fa-wallet',
      credit_card: 'fas fa-credit-card'
    };
    return icons[method as keyof typeof icons] || 'fas fa-credit-card';
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleRefund = (paymentId: string) => {
    if (window.confirm('Apakah Anda yakin ingin melakukan refund untuk pembayaran ini?')) {
      setPayments(prev => 
        prev.map(payment => 
          payment.id === paymentId 
            ? { 
                ...payment, 
                status: 'refunded' as any,
                refunded_at: new Date().toISOString()
              }
            : payment
        )
      );
    }
  };

  const handleRetryPayment = (paymentId: string) => {
    if (window.confirm('Apakah Anda yakin ingin mencoba ulang pembayaran ini?')) {
      setPayments(prev => 
        prev.map(payment => 
          payment.id === paymentId 
            ? { 
                ...payment, 
                status: 'pending' as any,
                paid_at: undefined
              }
            : payment
        )
      );
    }
  };

  const totalRevenue = payments
    .filter(p => p.status === 'success')
    .reduce((sum, p) => sum + p.amount, 0);

  const totalRefunds = payments
    .filter(p => p.status === 'refunded')
    .reduce((sum, p) => sum + p.amount, 0);

  const netRevenue = totalRevenue - totalRefunds;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manajemen Pembayaran</h1>
          <p className="text-gray-600">Kelola transaksi pembayaran dan refund</p>
        </div>
        <div className="flex space-x-4">
          <button className="btn-secondary">
            <i className="fas fa-download mr-2"></i>
            Export Report
          </button>
          <button className="btn-primary">
            <i className="fas fa-plus mr-2"></i>
            Manual Payment
          </button>
        </div>
      </div>

      {/* Revenue Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card">
          <div className="flex items-center">
            <div className="bg-green-100 p-3 rounded-lg">
              <i className="fas fa-chart-line text-green-600 text-xl"></i>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalRevenue)}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="bg-blue-100 p-3 rounded-lg">
              <i className="fas fa-money-bill-wave text-blue-600 text-xl"></i>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Net Revenue</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(netRevenue)}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="bg-red-100 p-3 rounded-lg">
              <i className="fas fa-undo text-red-600 text-xl"></i>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Refunds</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalRefunds)}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="bg-purple-100 p-3 rounded-lg">
              <i className="fas fa-credit-card text-purple-600 text-xl"></i>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Success Rate</p>
              <p className="text-2xl font-bold text-gray-900">
                {Math.round((payments.filter(p => p.status === 'success').length / payments.length) * 100)}%
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Cari Transaksi
            </label>
            <input
              type="text"
              placeholder="Order ID, Transaction ID, atau nama..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status Pembayaran
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="form-select"
            >
              <option value="all">Semua Status</option>
              <option value="pending">Pending</option>
              <option value="success">Success</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Metode Pembayaran
            </label>
            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value as any)}
              className="form-select"
            >
              <option value="all">Semua Metode</option>
              <option value="cash">Cash</option>
              <option value="gopay">GoPay</option>
              <option value="ovo">OVO</option>
              <option value="dana">DANA</option>
              <option value="credit_card">Credit Card</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Periode
            </label>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as any)}
              className="form-select"
            >
              <option value="all">Semua Waktu</option>
              <option value="today">Hari Ini</option>
              <option value="week">7 Hari Terakhir</option>
              <option value="month">30 Hari Terakhir</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('all');
                setMethodFilter('all');
                setDateRange('all');
              }}
              className="btn-secondary w-full"
            >
              <i className="fas fa-times mr-2"></i>
              Reset Filter
            </button>
          </div>
        </div>
      </div>

      {/* Payments Table */}
      <div className="card">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Driver</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Status</th>
                <th>Created At</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPayments.map((payment) => (
                <tr key={payment.id}>
                  <td>
                    <div className="font-medium text-gray-900">{payment.order_id}</div>
                    <div className="text-sm text-gray-500">{payment.transaction_id}</div>
                  </td>
                  <td>
                    <div className="font-medium text-gray-900">{payment.customer.name}</div>
                    <div className="text-sm text-gray-500">{payment.customer.phone}</div>
                  </td>
                  <td>
                    <div className="font-medium text-gray-900">{payment.driver.name}</div>
                    <div className="text-sm text-gray-500">{payment.driver.phone}</div>
                  </td>
                  <td className="font-semibold text-gray-900">
                    {formatCurrency(payment.amount)}
                  </td>
                  <td>
                    <div className="flex items-center space-x-2">
                      <i className={`${getMethodIcon(payment.payment_method)} text-gray-500`}></i>
                      <span className="text-sm text-gray-700">
                        {payment.payment_method.toUpperCase()}
                      </span>
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${getStatusBadge(payment.status)}`}>
                      {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
                    </span>
                  </td>
                  <td className="text-sm text-gray-500">
                    {formatDate(payment.created_at)}
                  </td>
                  <td>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setSelectedPayment(payment)}
                        className="text-blue-600 hover:text-blue-800"
                        title="View Details"
                      >
                        <i className="fas fa-eye"></i>
                      </button>
                      
                      {payment.status === 'failed' && (
                        <button
                          onClick={() => handleRetryPayment(payment.id)}
                          className="text-yellow-600 hover:text-yellow-800"
                          title="Retry Payment"
                        >
                          <i className="fas fa-redo"></i>
                        </button>
                      )}
                      
                      {payment.status === 'success' && (
                        <button
                          onClick={() => handleRefund(payment.id)}
                          className="text-red-600 hover:text-red-800"
                          title="Refund Payment"
                        >
                          <i className="fas fa-undo"></i>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredPayments.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <i className="fas fa-credit-card text-3xl mb-2"></i>
            <p>Tidak ada transaksi yang sesuai dengan filter</p>
          </div>
        )}
      </div>

      {/* Payment Details Modal */}
      {selectedPayment && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900">Detail Pembayaran</h3>
                <button
                  onClick={() => setSelectedPayment(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <i className="fas fa-times"></i>
                </button>
              </div>
              
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Order ID:</span>
                  <span className="text-sm font-medium">{selectedPayment.order_id}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Transaction ID:</span>
                  <span className="text-sm font-medium">{selectedPayment.transaction_id}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Amount:</span>
                  <span className="text-sm font-bold">{formatCurrency(selectedPayment.amount)}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Method:</span>
                  <span className="text-sm font-medium">{selectedPayment.payment_method.toUpperCase()}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Status:</span>
                  <span className={`badge ${getStatusBadge(selectedPayment.status)}`}>
                    {selectedPayment.status.charAt(0).toUpperCase() + selectedPayment.status.slice(1)}
                  </span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Customer:</span>
                  <span className="text-sm font-medium">{selectedPayment.customer.name}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Driver:</span>
                  <span className="text-sm font-medium">{selectedPayment.driver.name}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Created:</span>
                  <span className="text-sm text-gray-500">{formatDate(selectedPayment.created_at)}</span>
                </div>
                
                {selectedPayment.paid_at && (
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Paid At:</span>
                    <span className="text-sm text-gray-500">{formatDate(selectedPayment.paid_at)}</span>
                  </div>
                )}
                
                {selectedPayment.refunded_at && (
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Refunded At:</span>
                    <span className="text-sm text-gray-500">{formatDate(selectedPayment.refunded_at)}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentManagement;
