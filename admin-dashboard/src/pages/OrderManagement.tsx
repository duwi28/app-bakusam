import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

interface Order {
  id: string;
  order_number: string;
  passenger: {
    id: string;
    name: string;
    phone: string;
    email: string;
  };
  driver?: {
    id: string;
    name: string;
    phone: string;
    vehicle_type: 'motor' | 'mobil';
    vehicle_number: string;
  };
  pickup_location: {
    address: string;
    lat: number;
    lng: number;
  };
  destination: {
    address: string;
    lat: number;
    lng: number;
  };
  distance: number;
  estimated_fare: number;
  actual_fare?: number;
  status: 'pending' | 'accepted' | 'picked_up' | 'in_progress' | 'completed' | 'cancelled';
  payment_status: 'pending' | 'paid' | 'refunded';
  payment_method: 'cash' | 'gopay' | 'ovo' | 'dana' | 'credit_card';
  created_at: string;
  accepted_at?: string;
  picked_up_at?: string;
  completed_at?: string;
  cancelled_at?: string;
  cancellation_reason?: string;
  rating?: number;
  notes?: string;
}

const OrderManagement: React.FC = () => {
  const { t } = useTranslation();
  const [orders, setOrders] = useState<Order[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'accepted' | 'picked_up' | 'in_progress' | 'completed' | 'cancelled'>('all');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<'all' | 'pending' | 'paid' | 'refunded'>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Mock data
  useEffect(() => {
    const mockOrders: Order[] = [
      {
        id: '1',
        order_number: 'ORD-001',
        passenger: {
          id: '1',
          name: 'John Doe',
          phone: '+6281234567890',
          email: 'john@example.com'
        },
        driver: {
          id: '1',
          name: 'Ahmad Supriadi',
          phone: '+6281234567891',
          vehicle_type: 'motor',
          vehicle_number: 'B 1234 ABC'
        },
        pickup_location: {
          address: 'Jl. Sudirman No. 1, Jakarta',
          lat: -6.2088,
          lng: 106.8456
        },
        destination: {
          address: 'Jl. Thamrin No. 10, Jakarta',
          lat: -6.1944,
          lng: 106.8229
        },
        distance: 5.2,
        estimated_fare: 25000,
        actual_fare: 25000,
        status: 'completed',
        payment_status: 'paid',
        payment_method: 'gopay',
        created_at: '2024-01-20T10:00:00Z',
        accepted_at: '2024-01-20T10:05:00Z',
        picked_up_at: '2024-01-20T10:15:00Z',
        completed_at: '2024-01-20T10:45:00Z',
        rating: 5
      },
      {
        id: '2',
        order_number: 'ORD-002',
        passenger: {
          id: '2',
          name: 'Jane Smith',
          phone: '+6281234567892',
          email: 'jane@example.com'
        },
        driver: {
          id: '2',
          name: 'Budi Santoso',
          phone: '+6281234567893',
          vehicle_type: 'mobil',
          vehicle_number: 'B 5678 DEF'
        },
        pickup_location: {
          address: 'Jl. Gatot Subroto No. 5, Jakarta',
          lat: -6.2297,
          lng: 106.8006
        },
        destination: {
          address: 'Jl. Kuningan No. 15, Jakarta',
          lat: -6.2383,
          lng: 106.8306
        },
        distance: 8.5,
        estimated_fare: 35000,
        actual_fare: 35000,
        status: 'in_progress',
        payment_status: 'paid',
        payment_method: 'cash',
        created_at: '2024-01-20T11:00:00Z',
        accepted_at: '2024-01-20T11:05:00Z',
        picked_up_at: '2024-01-20T11:20:00Z'
      },
      {
        id: '3',
        order_number: 'ORD-003',
        passenger: {
          id: '3',
          name: 'Bob Johnson',
          phone: '+6281234567894',
          email: 'bob@example.com'
        },
        pickup_location: {
          address: 'Jl. Senayan No. 20, Jakarta',
          lat: -6.2249,
          lng: 106.7982
        },
        destination: {
          address: 'Jl. Kemang No. 25, Jakarta',
          lat: -6.2615,
          lng: 106.8106
        },
        distance: 6.8,
        estimated_fare: 28000,
        status: 'pending',
        payment_status: 'pending',
        payment_method: 'ovo',
        created_at: '2024-01-20T12:00:00Z'
      },
      {
        id: '4',
        order_number: 'ORD-004',
        passenger: {
          id: '4',
          name: 'Alice Brown',
          phone: '+6281234567895',
          email: 'alice@example.com'
        },
        driver: {
          id: '3',
          name: 'Cahyo Wijaya',
          phone: '+6281234567896',
          vehicle_type: 'motor',
          vehicle_number: 'B 9012 GHI'
        },
        pickup_location: {
          address: 'Jl. Pondok Indah No. 30, Jakarta',
          lat: -6.2654,
          lng: 106.7844
        },
        destination: {
          address: 'Jl. Cipete No. 35, Jakarta',
          lat: -6.2615,
          lng: 106.8106
        },
        distance: 4.2,
        estimated_fare: 22000,
        status: 'cancelled',
        payment_status: 'refunded',
        payment_method: 'dana',
        created_at: '2024-01-20T13:00:00Z',
        accepted_at: '2024-01-20T13:05:00Z',
        cancelled_at: '2024-01-20T13:10:00Z',
        cancellation_reason: 'Driver tidak datang'
      }
    ];

    setTimeout(() => {
      setOrders(mockOrders);
      setFilteredOrders(mockOrders);
      setIsLoading(false);
    }, 1000);
  }, []);

  // Filter orders
  useEffect(() => {
    let filtered = orders;

    if (searchTerm) {
      filtered = filtered.filter(order =>
        order.order_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.passenger.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.passenger.phone.includes(searchTerm) ||
        (order.driver && order.driver.name.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(order => order.status === statusFilter);
    }

    if (paymentStatusFilter !== 'all') {
      filtered = filtered.filter(order => order.payment_status === paymentStatusFilter);
    }

    setFilteredOrders(filtered);
  }, [orders, searchTerm, statusFilter, paymentStatusFilter]);

  const getStatusBadge = (status: string) => {
    const badges = {
      pending: 'bg-yellow-100 text-yellow-800',
      accepted: 'bg-blue-100 text-blue-800',
      picked_up: 'bg-purple-100 text-purple-800',
      in_progress: 'bg-indigo-100 text-indigo-800',
      completed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    return badges[status as keyof typeof badges] || 'bg-gray-100 text-gray-800';
  };

  const getPaymentStatusBadge = (status: string) => {
    const badges = {
      pending: 'bg-yellow-100 text-yellow-800',
      paid: 'bg-green-100 text-green-800',
      refunded: 'bg-gray-100 text-gray-800'
    };
    return badges[status as keyof typeof badges] || 'bg-gray-100 text-gray-800';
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

  const handleStatusChange = (orderId: string, newStatus: string) => {
    setOrders(prev => 
      prev.map(order => 
        order.id === orderId 
          ? { 
              ...order, 
              status: newStatus as any,
              [`${newStatus}_at`]: new Date().toISOString()
            }
          : order
      )
    );
  };

  const handleCancelOrder = (orderId: string) => {
    const reason = window.prompt('Alasan pembatalan:');
    if (reason) {
      setOrders(prev => 
        prev.map(order => 
          order.id === orderId 
            ? { 
                ...order, 
                status: 'cancelled' as any,
                cancelled_at: new Date().toISOString(),
                cancellation_reason: reason
              }
            : order
        )
      );
    }
  };

  const totalOrders = orders.length;
  const completedOrders = orders.filter(o => o.status === 'completed').length;
  const cancelledOrders = orders.filter(o => o.status === 'cancelled').length;
  const totalRevenue = orders
    .filter(o => o.status === 'completed' && o.actual_fare)
    .reduce((sum, o) => sum + o.actual_fare!, 0);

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
          <h1 className="text-2xl font-bold text-gray-900">Manajemen Pesanan</h1>
          <p className="text-gray-600">Kelola semua pesanan dan status pengiriman</p>
        </div>
        <div className="flex space-x-4">
          <button className="btn-secondary">
            <i className="fas fa-download mr-2"></i>
            Export Report
          </button>
          <button className="btn-primary">
            <i className="fas fa-plus mr-2"></i>
            Manual Order
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card">
          <div className="flex items-center">
            <div className="bg-blue-100 p-3 rounded-lg">
              <i className="fas fa-clipboard-list text-blue-600 text-xl"></i>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Orders</p>
              <p className="text-2xl font-bold text-gray-900">{totalOrders}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="bg-green-100 p-3 rounded-lg">
              <i className="fas fa-check-circle text-green-600 text-xl"></i>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Completed</p>
              <p className="text-2xl font-bold text-gray-900">{completedOrders}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="bg-red-100 p-3 rounded-lg">
              <i className="fas fa-times-circle text-red-600 text-xl"></i>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Cancelled</p>
              <p className="text-2xl font-bold text-gray-900">{cancelledOrders}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="bg-purple-100 p-3 rounded-lg">
              <i className="fas fa-dollar-sign text-purple-600 text-xl"></i>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalRevenue)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Cari Pesanan
            </label>
            <input
              type="text"
              placeholder="Order number, nama, atau telepon..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status Pesanan
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="form-select"
            >
              <option value="all">Semua Status</option>
              <option value="pending">Pending</option>
              <option value="accepted">Accepted</option>
              <option value="picked_up">Picked Up</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status Pembayaran
            </label>
            <select
              value={paymentStatusFilter}
              onChange={(e) => setPaymentStatusFilter(e.target.value as any)}
              className="form-select"
            >
              <option value="all">Semua Status</option>
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('all');
                setPaymentStatusFilter('all');
              }}
              className="btn-secondary w-full"
            >
              <i className="fas fa-times mr-2"></i>
              Reset Filter
            </button>
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="card">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Passenger</th>
                <th>Driver</th>
                <th>Route</th>
                <th>Fare</th>
                <th>Status</th>
                <th>Payment</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order.id}>
                  <td>
                    <div className="font-medium text-gray-900">{order.order_number}</div>
                    <div className="text-sm text-gray-500">{order.pickup_location.address}</div>
                    <div className="text-sm text-gray-500">→ {order.destination.address}</div>
                  </td>
                  <td>
                    <div className="font-medium text-gray-900">{order.passenger.name}</div>
                    <div className="text-sm text-gray-500">{order.passenger.phone}</div>
                  </td>
                  <td>
                    {order.driver ? (
                      <div>
                        <div className="font-medium text-gray-900">{order.driver.name}</div>
                        <div className="text-sm text-gray-500">{order.driver.vehicle_number}</div>
                        <div className="text-sm text-gray-500">
                          {order.driver.vehicle_type === 'motor' ? 'Motor' : 'Mobil'}
                        </div>
                      </div>
                    ) : (
                      <span className="text-sm text-gray-500">Belum ada driver</span>
                    )}
                  </td>
                  <td>
                    <div className="text-sm text-gray-900">{order.distance} km</div>
                  </td>
                  <td>
                    <div className="font-semibold text-gray-900">
                      {formatCurrency(order.actual_fare || order.estimated_fare)}
                    </div>
                    {order.actual_fare && order.actual_fare !== order.estimated_fare && (
                      <div className="text-sm text-gray-500">
                        Est: {formatCurrency(order.estimated_fare)}
                      </div>
                    )}
                  </td>
                  <td>
                    <span className={`badge ${getStatusBadge(order.status)}`}>
                      {order.status.replace('_', ' ').charAt(0).toUpperCase() + order.status.replace('_', ' ').slice(1)}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${getPaymentStatusBadge(order.payment_status)}`}>
                      {order.payment_status.charAt(0).toUpperCase() + order.payment_status.slice(1)}
                    </span>
                    <div className="text-xs text-gray-500 mt-1">
                      {order.payment_method.toUpperCase()}
                    </div>
                  </td>
                  <td className="text-sm text-gray-500">
                    {formatDate(order.created_at)}
                  </td>
                  <td>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="text-blue-600 hover:text-blue-800"
                        title="View Details"
                      >
                        <i className="fas fa-eye"></i>
                      </button>
                      
                      {order.status === 'pending' && (
                        <button
                          onClick={() => handleStatusChange(order.id, 'accepted')}
                          className="text-green-600 hover:text-green-800"
                          title="Accept Order"
                        >
                          <i className="fas fa-check"></i>
                        </button>
                      )}
                      
                      {order.status === 'accepted' && (
                        <button
                          onClick={() => handleStatusChange(order.id, 'picked_up')}
                          className="text-blue-600 hover:text-blue-800"
                          title="Mark as Picked Up"
                        >
                          <i className="fas fa-hand-paper"></i>
                        </button>
                      )}
                      
                      {order.status === 'picked_up' && (
                        <button
                          onClick={() => handleStatusChange(order.id, 'completed')}
                          className="text-green-600 hover:text-green-800"
                          title="Complete Order"
                        >
                          <i className="fas fa-flag-checkered"></i>
                        </button>
                      )}
                      
                      {(order.status === 'pending' || order.status === 'accepted') && (
                        <button
                          onClick={() => handleCancelOrder(order.id)}
                          className="text-red-600 hover:text-red-800"
                          title="Cancel Order"
                        >
                          <i className="fas fa-times"></i>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredOrders.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <i className="fas fa-clipboard-list text-3xl mb-2"></i>
            <p>Tidak ada pesanan yang sesuai dengan filter</p>
          </div>
        )}
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900">Detail Pesanan</h3>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <i className="fas fa-times"></i>
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Informasi Pesanan</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Order Number:</span>
                        <span className="font-medium">{selectedOrder.order_number}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Status:</span>
                        <span className={`badge ${getStatusBadge(selectedOrder.status)}`}>
                          {selectedOrder.status.replace('_', ' ').charAt(0).toUpperCase() + selectedOrder.status.replace('_', ' ').slice(1)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Distance:</span>
                        <span className="font-medium">{selectedOrder.distance} km</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Fare:</span>
                        <span className="font-medium">{formatCurrency(selectedOrder.actual_fare || selectedOrder.estimated_fare)}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Passenger</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Name:</span>
                        <span className="font-medium">{selectedOrder.passenger.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Phone:</span>
                        <span className="font-medium">{selectedOrder.passenger.phone}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Email:</span>
                        <span className="font-medium">{selectedOrder.passenger.email}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  {selectedOrder.driver && (
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Driver</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Name:</span>
                          <span className="font-medium">{selectedOrder.driver.name}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Phone:</span>
                          <span className="font-medium">{selectedOrder.driver.phone}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Vehicle:</span>
                          <span className="font-medium">{selectedOrder.driver.vehicle_number}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Type:</span>
                          <span className="font-medium">
                            {selectedOrder.driver.vehicle_type === 'motor' ? 'Motor' : 'Mobil'}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Route</h4>
                    <div className="space-y-2 text-sm">
                      <div>
                        <span className="text-gray-600">Pickup:</span>
                        <div className="font-medium">{selectedOrder.pickup_location.address}</div>
                      </div>
                      <div>
                        <span className="text-gray-600">Destination:</span>
                        <div className="font-medium">{selectedOrder.destination.address}</div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Timeline</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Created:</span>
                        <span className="font-medium">{formatDate(selectedOrder.created_at)}</span>
                      </div>
                      {selectedOrder.accepted_at && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">Accepted:</span>
                          <span className="font-medium">{formatDate(selectedOrder.accepted_at)}</span>
                        </div>
                      )}
                      {selectedOrder.picked_up_at && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">Picked Up:</span>
                          <span className="font-medium">{formatDate(selectedOrder.picked_up_at)}</span>
                        </div>
                      )}
                      {selectedOrder.completed_at && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">Completed:</span>
                          <span className="font-medium">{formatDate(selectedOrder.completed_at)}</span>
                        </div>
                      )}
                      {selectedOrder.cancelled_at && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">Cancelled:</span>
                          <span className="font-medium">{formatDate(selectedOrder.cancelled_at)}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {selectedOrder.cancellation_reason && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <h4 className="font-medium text-red-900 mb-1">Cancellation Reason</h4>
                  <p className="text-sm text-red-700">{selectedOrder.cancellation_reason}</p>
                </div>
              )}

              {selectedOrder.notes && (
                <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <h4 className="font-medium text-blue-900 mb-1">Notes</h4>
                  <p className="text-sm text-blue-700">{selectedOrder.notes}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderManagement;
