import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

interface Seller {
  id: string;
  store_name: string;
  store_description: string;
  store_logo: string;
  status: 'pending' | 'approved' | 'rejected' | 'suspended';
  verification_status: 'unverified' | 'verified' | 'rejected';
  rating: number;
  total_orders: number;
  total_revenue: number;
  created_at: string;
  users: {
    full_name: string;
    email: string;
    phone: string;
    avatar_url: string;
  };
  categories: string[];
}

const SellerManagement: React.FC = () => {
  const { t } = useTranslation();
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [filteredSellers, setFilteredSellers] = useState<Seller[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'rejected' | 'suspended'>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'makanan' | 'fashion' | 'kosmetik'>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedSeller, setSelectedSeller] = useState<Seller | null>(null);
  const [stats, setStats] = useState({
    totalSellers: 0,
    activeSellers: 0,
    pendingSellers: 0,
    suspendedSellers: 0,
    categoryDistribution: []
  });

  // Mock data
  useEffect(() => {
    const mockSellers: Seller[] = [
      {
        id: '1',
        store_name: 'Warung Makan Bu Siti',
        store_description: 'Makanan tradisional Indonesia yang lezat dan sehat',
        store_logo: '',
        status: 'approved',
        verification_status: 'verified',
        rating: 4.8,
        total_orders: 156,
        total_revenue: 25000000,
        created_at: '2024-01-15T00:00:00Z',
        users: {
          full_name: 'Bu Siti',
          email: 'busiti@example.com',
          phone: '+6281234567890',
          avatar_url: ''
        },
        categories: ['Makanan']
      },
      {
        id: '2',
        store_name: 'Fashion Store',
        store_description: 'Pakaian trendy dan berkualitas untuk semua usia',
        store_logo: '',
        status: 'approved',
        verification_status: 'verified',
        rating: 4.6,
        total_orders: 89,
        total_revenue: 15000000,
        created_at: '2024-01-20T00:00:00Z',
        users: {
          full_name: 'Ahmad Fashion',
          email: 'ahmad@example.com',
          phone: '+6281234567891',
          avatar_url: ''
        },
        categories: ['Fashion']
      },
      {
        id: '3',
        store_name: 'Beauty Corner',
        store_description: 'Produk kecantikan dan perawatan kulit terbaik',
        store_logo: '',
        status: 'pending',
        verification_status: 'unverified',
        rating: 0,
        total_orders: 0,
        total_revenue: 0,
        created_at: '2024-01-25T00:00:00Z',
        users: {
          full_name: 'Sari Beauty',
          email: 'sari@example.com',
          phone: '+6281234567892',
          avatar_url: ''
        },
        categories: ['Kosmetik']
      },
      {
        id: '4',
        store_name: 'Cafe Delight',
        store_description: 'Kopi dan makanan ringan yang nikmat',
        store_logo: '',
        status: 'approved',
        verification_status: 'verified',
        rating: 4.9,
        total_orders: 234,
        total_revenue: 35000000,
        created_at: '2024-01-10T00:00:00Z',
        users: {
          full_name: 'Budi Cafe',
          email: 'budi@example.com',
          phone: '+6281234567893',
          avatar_url: ''
        },
        categories: ['Makanan']
      },
      {
        id: '5',
        store_name: 'Style Hub',
        store_description: 'Fashion modern untuk wanita muda',
        store_logo: '',
        status: 'suspended',
        verification_status: 'verified',
        rating: 3.2,
        total_orders: 45,
        total_revenue: 8000000,
        created_at: '2024-01-05T00:00:00Z',
        users: {
          full_name: 'Maya Style',
          email: 'maya@example.com',
          phone: '+6281234567894',
          avatar_url: ''
        },
        categories: ['Fashion']
      }
    ];

    const mockStats = {
      totalSellers: 5,
      activeSellers: 3,
      pendingSellers: 1,
      suspendedSellers: 1,
      categoryDistribution: [
        { category: 'Makanan', sellerCount: 2 },
        { category: 'Fashion', sellerCount: 2 },
        { category: 'Kosmetik', sellerCount: 1 }
      ]
    };

    setTimeout(() => {
      setSellers(mockSellers);
      setFilteredSellers(mockSellers);
      setStats(mockStats);
      setIsLoading(false);
    }, 1000);
  }, []);

  // Filter sellers
  useEffect(() => {
    let filtered = sellers;

    if (searchTerm) {
      filtered = filtered.filter(seller =>
        seller.store_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        seller.users.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        seller.users.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(seller => seller.status === statusFilter);
    }

    if (categoryFilter !== 'all') {
      const categoryMap = {
        'makanan': 'Makanan',
        'fashion': 'Fashion',
        'kosmetik': 'Kosmetik'
      };
      filtered = filtered.filter(seller => 
        seller.categories.includes(categoryMap[categoryFilter])
      );
    }

    setFilteredSellers(filtered);
  }, [sellers, searchTerm, statusFilter, categoryFilter]);

  const getStatusBadge = (status: string) => {
    const badges = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
      suspended: 'bg-gray-100 text-gray-800'
    };
    return badges[status as keyof typeof badges] || 'bg-gray-100 text-gray-800';
  };

  const getVerificationBadge = (status: string) => {
    const badges = {
      unverified: 'bg-gray-100 text-gray-800',
      verified: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800'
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
      day: 'numeric'
    });
  };

  const handleStatusChange = (sellerId: string, newStatus: string) => {
    setSellers(prev => 
      prev.map(seller => 
        seller.id === sellerId 
          ? { ...seller, status: newStatus as any }
          : seller
      )
    );
  };

  const handleVerificationChange = (sellerId: string, newStatus: string) => {
    setSellers(prev => 
      prev.map(seller => 
        seller.id === sellerId 
          ? { ...seller, verification_status: newStatus as any }
          : seller
      )
    );
  };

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
          <h1 className="text-2xl font-bold text-gray-900">Manajemen Penjual</h1>
          <p className="text-gray-600">Kelola penjual dan toko online</p>
        </div>
        <div className="flex space-x-4">
          <button className="btn-secondary">
            <i className="fas fa-download mr-2"></i>
            Export Report
          </button>
          <button className="btn-primary">
            <i className="fas fa-plus mr-2"></i>
            Tambah Penjual
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card">
          <div className="flex items-center">
            <div className="bg-blue-100 p-3 rounded-lg">
              <i className="fas fa-store text-blue-600 text-xl"></i>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Penjual</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalSellers}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="bg-green-100 p-3 rounded-lg">
              <i className="fas fa-check-circle text-green-600 text-xl"></i>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Aktif</p>
              <p className="text-2xl font-bold text-gray-900">{stats.activeSellers}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="bg-yellow-100 p-3 rounded-lg">
              <i className="fas fa-clock text-yellow-600 text-xl"></i>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Menunggu</p>
              <p className="text-2xl font-bold text-gray-900">{stats.pendingSellers}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="bg-red-100 p-3 rounded-lg">
              <i className="fas fa-ban text-red-600 text-xl"></i>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Ditangguhkan</p>
              <p className="text-2xl font-bold text-gray-900">{stats.suspendedSellers}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Category Distribution */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Distribusi Kategori</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {stats.categoryDistribution.map((item, index) => (
            <div key={index} className="bg-gray-50 p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-gray-900">{item.category}</h4>
                  <p className="text-sm text-gray-600">{item.sellerCount} penjual</p>
                </div>
                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                  item.category === 'Makanan' ? 'bg-orange-100' :
                  item.category === 'Fashion' ? 'bg-purple-100' : 'bg-pink-100'
                }`}>
                  <i className={`text-xl ${
                    item.category === 'Makanan' ? 'fas fa-utensils text-orange-600' :
                    item.category === 'Fashion' ? 'fas fa-tshirt text-purple-600' : 'fas fa-palette text-pink-600'
                  }`}></i>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Cari Penjual
            </label>
            <input
              type="text"
              placeholder="Nama toko, nama penjual, atau email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="form-select"
            >
              <option value="all">Semua Status</option>
              <option value="pending">Menunggu</option>
              <option value="approved">Disetujui</option>
              <option value="rejected">Ditolak</option>
              <option value="suspended">Ditangguhkan</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Kategori
            </label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as any)}
              className="form-select"
            >
              <option value="all">Semua Kategori</option>
              <option value="makanan">Makanan</option>
              <option value="fashion">Fashion</option>
              <option value="kosmetik">Kosmetik</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('all');
                setCategoryFilter('all');
              }}
              className="btn-secondary w-full"
            >
              <i className="fas fa-times mr-2"></i>
              Reset Filter
            </button>
          </div>
        </div>
      </div>

      {/* Sellers Table */}
      <div className="card">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Toko</th>
                <th>Penjual</th>
                <th>Kategori</th>
                <th>Status</th>
                <th>Verifikasi</th>
                <th>Rating</th>
                <th>Pendapatan</th>
                <th>Bergabung</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredSellers.map((seller) => (
                <tr key={seller.id}>
                  <td>
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                        <i className="fas fa-store text-gray-500"></i>
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">{seller.store_name}</div>
                        <div className="text-sm text-gray-500">{seller.store_description}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="font-medium text-gray-900">{seller.users.full_name}</div>
                    <div className="text-sm text-gray-500">{seller.users.email}</div>
                    <div className="text-sm text-gray-500">{seller.users.phone}</div>
                  </td>
                  <td>
                    <div className="flex flex-wrap gap-1">
                      {seller.categories.map((category, index) => (
                        <span
                          key={index}
                          className={`px-2 py-1 text-xs rounded-full ${
                            category === 'Makanan' ? 'bg-orange-100 text-orange-800' :
                            category === 'Fashion' ? 'bg-purple-100 text-purple-800' :
                            'bg-pink-100 text-pink-800'
                          }`}
                        >
                          {category}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${getStatusBadge(seller.status)}`}>
                      {seller.status.charAt(0).toUpperCase() + seller.status.slice(1)}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${getVerificationBadge(seller.verification_status)}`}>
                      {seller.verification_status.charAt(0).toUpperCase() + seller.verification_status.slice(1)}
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center space-x-1">
                      <i className="fas fa-star text-yellow-500"></i>
                      <span className="font-medium">{seller.rating.toFixed(1)}</span>
                      <span className="text-sm text-gray-500">({seller.total_orders})</span>
                    </div>
                  </td>
                  <td className="font-semibold text-gray-900">
                    {formatCurrency(seller.total_revenue)}
                  </td>
                  <td className="text-sm text-gray-500">
                    {formatDate(seller.created_at)}
                  </td>
                  <td>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setSelectedSeller(seller)}
                        className="text-blue-600 hover:text-blue-800"
                        title="View Details"
                      >
                        <i className="fas fa-eye"></i>
                      </button>
                      
                      <select
                        value={seller.status}
                        onChange={(e) => handleStatusChange(seller.id, e.target.value)}
                        className="text-xs border border-gray-300 rounded px-2 py-1"
                      >
                        <option value="pending">Pending</option>
                        <option value="approved">Approved</option>
                        <option value="rejected">Rejected</option>
                        <option value="suspended">Suspended</option>
                      </select>
                      
                      <select
                        value={seller.verification_status}
                        onChange={(e) => handleVerificationChange(seller.id, e.target.value)}
                        className="text-xs border border-gray-300 rounded px-2 py-1"
                      >
                        <option value="unverified">Unverified</option>
                        <option value="verified">Verified</option>
                        <option value="rejected">Rejected</option>
                      </select>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredSellers.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <i className="fas fa-store text-3xl mb-2"></i>
            <p>Tidak ada penjual yang sesuai dengan filter</p>
          </div>
        )}
      </div>

      {/* Seller Details Modal */}
      {selectedSeller && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900">Detail Penjual</h3>
                <button
                  onClick={() => setSelectedSeller(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <i className="fas fa-times"></i>
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Informasi Toko</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Nama Toko:</span>
                        <span className="font-medium">{selectedSeller.store_name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Deskripsi:</span>
                        <span className="font-medium">{selectedSeller.store_description}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Status:</span>
                        <span className={`badge ${getStatusBadge(selectedSeller.status)}`}>
                          {selectedSeller.status.charAt(0).toUpperCase() + selectedSeller.status.slice(1)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Verifikasi:</span>
                        <span className={`badge ${getVerificationBadge(selectedSeller.verification_status)}`}>
                          {selectedSeller.verification_status.charAt(0).toUpperCase() + selectedSeller.verification_status.slice(1)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Informasi Penjual</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Nama:</span>
                        <span className="font-medium">{selectedSeller.users.full_name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Email:</span>
                        <span className="font-medium">{selectedSeller.users.email}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Telepon:</span>
                        <span className="font-medium">{selectedSeller.users.phone}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Statistik Toko</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Rating:</span>
                        <span className="font-medium">{selectedSeller.rating.toFixed(1)} ⭐</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Total Pesanan:</span>
                        <span className="font-medium">{selectedSeller.total_orders}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Total Pendapatan:</span>
                        <span className="font-medium">{formatCurrency(selectedSeller.total_revenue)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Bergabung:</span>
                        <span className="font-medium">{formatDate(selectedSeller.created_at)}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Kategori</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedSeller.categories.map((category, index) => (
                        <span
                          key={index}
                          className={`px-3 py-1 text-sm rounded-full ${
                            category === 'Makanan' ? 'bg-orange-100 text-orange-800' :
                            category === 'Fashion' ? 'bg-purple-100 text-purple-800' :
                            'bg-pink-100 text-pink-800'
                          }`}
                        >
                          {category}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SellerManagement;
