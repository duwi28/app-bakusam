import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

interface Driver {
  id: string;
  name: string;
  phone: string;
  vehicleType: 'motor' | 'mobil';
  vehicleNumber: string;
  licenseNumber: string;
  isOnline: boolean;
  currentLocation: {
    lat: number;
    lng: number;
  };
  lastSeen: string;
  rating: number;
  totalTrips: number;
  earnings: number;
  status: 'available' | 'busy' | 'offline';
}

interface DriverTrackingDashboardProps {
  socket: any;
}

const DriverTrackingDashboard: React.FC<DriverTrackingDashboardProps> = ({ socket }) => {
  const { t } = useTranslation();
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [filteredDrivers, setFilteredDrivers] = useState<Driver[]>([]);
  const [selectedVehicleType, setSelectedVehicleType] = useState<'all' | 'motor' | 'mobil'>('all');
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'online' | 'offline'>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    totalDrivers: 0,
    onlineDrivers: 0,
    motorDrivers: 0,
    mobilDrivers: 0,
    availableDrivers: 0,
    busyDrivers: 0
  });

  // Mock data for demonstration
  useEffect(() => {
    const mockDrivers: Driver[] = [
      {
        id: '1',
        name: 'Ahmad Supriadi',
        phone: '+6281234567890',
        vehicleType: 'motor',
        vehicleNumber: 'B 1234 ABC',
        licenseNumber: '1234567890',
        isOnline: true,
        currentLocation: { lat: -6.2088, lng: 106.8456 },
        lastSeen: new Date().toISOString(),
        rating: 4.8,
        totalTrips: 150,
        earnings: 2500000,
        status: 'available'
      },
      {
        id: '2',
        name: 'Budi Santoso',
        phone: '+6281234567891',
        vehicleType: 'mobil',
        vehicleNumber: 'B 5678 DEF',
        licenseNumber: '1234567891',
        isOnline: true,
        currentLocation: { lat: -6.2188, lng: 106.8556 },
        lastSeen: new Date().toISOString(),
        rating: 4.9,
        totalTrips: 200,
        earnings: 5000000,
        status: 'busy'
      },
      {
        id: '3',
        name: 'Cahyo Wijaya',
        phone: '+6281234567892',
        vehicleType: 'motor',
        vehicleNumber: 'B 9012 GHI',
        licenseNumber: '1234567892',
        isOnline: false,
        currentLocation: { lat: -6.2288, lng: 106.8656 },
        lastSeen: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        rating: 4.7,
        totalTrips: 120,
        earnings: 2000000,
        status: 'offline'
      }
    ];

    setTimeout(() => {
      setDrivers(mockDrivers);
      setFilteredDrivers(mockDrivers);
      updateStats(mockDrivers);
      setIsLoading(false);
    }, 1000);
  }, []);

  // Update filtered drivers when filters change
  useEffect(() => {
    let filtered = drivers;

    if (selectedVehicleType !== 'all') {
      filtered = filtered.filter(driver => driver.vehicleType === selectedVehicleType);
    }

    if (selectedStatus !== 'all') {
      filtered = filtered.filter(driver => 
        selectedStatus === 'online' ? driver.isOnline : !driver.isOnline
      );
    }

    setFilteredDrivers(filtered);
  }, [drivers, selectedVehicleType, selectedStatus]);

  const updateStats = (driverList: Driver[]) => {
    const stats = {
      totalDrivers: driverList.length,
      onlineDrivers: driverList.filter(d => d.isOnline).length,
      motorDrivers: driverList.filter(d => d.vehicleType === 'motor').length,
      mobilDrivers: driverList.filter(d => d.vehicleType === 'mobil').length,
      availableDrivers: driverList.filter(d => d.status === 'available').length,
      busyDrivers: driverList.filter(d => d.status === 'busy').length
    };
    setStats(stats);
  };

  const formatLastSeen = (lastSeen: string) => {
    const now = new Date();
    const lastSeenDate = new Date(lastSeen);
    const diffInMinutes = Math.floor((now.getTime() - lastSeenDate.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return t('dashboard.justNow');
    if (diffInMinutes < 60) return `${diffInMinutes} menit yang lalu`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours} jam yang lalu`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays} hari yang lalu`;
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
          <h1 className="text-2xl font-bold text-gray-900">{t('dashboard.driverTracking')}</h1>
          <p className="text-gray-600">{t('dashboard.realTimeTracking')}</p>
        </div>
        <div className="flex space-x-4">
          <button
            onClick={() => window.location.reload()}
            className="btn-primary"
          >
            <i className="fas fa-sync-alt mr-2"></i>
            Refresh
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
        <div className="card">
          <div className="flex items-center">
            <div className="bg-blue-100 p-3 rounded-lg">
              <i className="fas fa-users text-blue-600 text-xl"></i>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">{t('dashboard.totalDrivers')}</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalDrivers}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="bg-green-100 p-3 rounded-lg">
              <i className="fas fa-circle text-green-600 text-xl"></i>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">{t('dashboard.onlineDrivers')}</p>
              <p className="text-2xl font-bold text-gray-900">{stats.onlineDrivers}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="bg-orange-100 p-3 rounded-lg">
              <i className="fas fa-motorcycle text-orange-600 text-xl"></i>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">{t('dashboard.motorDrivers')}</p>
              <p className="text-2xl font-bold text-gray-900">{stats.motorDrivers}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="bg-purple-100 p-3 rounded-lg">
              <i className="fas fa-car text-purple-600 text-xl"></i>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">{t('dashboard.mobilDrivers')}</p>
              <p className="text-2xl font-bold text-gray-900">{stats.mobilDrivers}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="bg-green-100 p-3 rounded-lg">
              <i className="fas fa-check-circle text-green-600 text-xl"></i>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">{t('dashboard.availableDrivers')}</p>
              <p className="text-2xl font-bold text-gray-900">{stats.availableDrivers}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="bg-red-100 p-3 rounded-lg">
              <i className="fas fa-clock text-red-600 text-xl"></i>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">{t('dashboard.busyDrivers')}</p>
              <p className="text-2xl font-bold text-gray-900">{stats.busyDrivers}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-wrap gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('dashboard.filterByVehicle')}
            </label>
            <select
              value={selectedVehicleType}
              onChange={(e) => setSelectedVehicleType(e.target.value as any)}
              className="form-select"
            >
              <option value="all">{t('dashboard.allVehicles')}</option>
              <option value="motor">{t('dashboard.motorcycle')}</option>
              <option value="mobil">{t('dashboard.car')}</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('dashboard.filterByStatus')}
            </label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value as any)}
              className="form-select"
            >
              <option value="all">{t('dashboard.allStatus')}</option>
              <option value="online">{t('dashboard.online')}</option>
              <option value="offline">{t('dashboard.offline')}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Map Placeholder */}
      <div className="card">
        <div className="h-96 bg-gray-100 rounded-lg flex items-center justify-center">
          <div className="text-center">
            <i className="fas fa-map text-6xl text-gray-400 mb-4"></i>
            <h3 className="text-xl font-semibold text-gray-600 mb-2">Interactive Map</h3>
            <p className="text-gray-500 mb-4">Real-time driver locations will be displayed here</p>
            <div className="flex justify-center space-x-4">
              <div className="flex items-center">
                <div className="w-4 h-4 bg-green-500 rounded-full mr-2"></div>
                <span className="text-sm text-gray-600">Online Drivers</span>
              </div>
              <div className="flex items-center">
                <div className="w-4 h-4 bg-gray-400 rounded-full mr-2"></div>
                <span className="text-sm text-gray-600">Offline Drivers</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Driver List */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          {t('dashboard.driverList')} ({filteredDrivers.length})
        </h3>
        
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {filteredDrivers.map((driver) => (
            <div
              key={driver.id}
              className={`p-4 rounded-lg border transition-colors ${
                driver.isOnline 
                  ? 'border-green-200 bg-green-50 hover:bg-green-100' 
                  : 'border-gray-200 bg-gray-50 hover:bg-gray-100'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${
                    driver.isOnline ? 'bg-green-500' : 'bg-gray-400'
                  }`}></div>
                  <div>
                    <h4 className="font-medium text-gray-900">{driver.name}</h4>
                    <p className="text-sm text-gray-600">
                      {driver.vehicleType === 'motor' ? t('dashboard.motorcycle') : t('dashboard.car')} - {driver.vehicleNumber}
                    </p>
                    <p className="text-sm text-gray-600">
                      📍 {driver.currentLocation.lat.toFixed(4)}, {driver.currentLocation.lng.toFixed(4)}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center space-x-1">
                    <span className="text-sm text-gray-600">{driver.rating.toFixed(1)}</span>
                    <i className="fas fa-star text-yellow-500 text-xs"></i>
                  </div>
                  <p className="text-xs text-gray-500">
                    {formatLastSeen(driver.lastSeen)}
                  </p>
                </div>
              </div>
              
              <div className="mt-2 flex items-center justify-between text-xs">
                <span className={`px-2 py-1 rounded-full ${
                  driver.status === 'available' ? 'bg-green-100 text-green-800' :
                  driver.status === 'busy' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {t(`status.${driver.status}`)}
                </span>
                <span className="text-gray-500">
                  {driver.totalTrips} {t('dashboard.trips')}
                </span>
              </div>
            </div>
          ))}
          
          {filteredDrivers.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <i className="fas fa-map-marker-alt text-3xl mb-2"></i>
              <p>{t('dashboard.noDriversFound')}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DriverTrackingDashboard;