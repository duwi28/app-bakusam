import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Translation resources
const resources = {
  en: {
    translation: {
      // Navigation
      nav: {
        dashboard: 'Dashboard',
        driverTracking: 'Driver Tracking',
        users: 'Users',
        drivers: 'Drivers',
        passengers: 'Passengers',
        orders: 'Orders',
        payments: 'Payments',
        pricingZones: 'Pricing Zones',
        supportTickets: 'Support Tickets',
        settings: 'Settings',
        reports: 'Reports',
        logout: 'Logout'
      },
      // Dashboard
      dashboard: {
        title: 'Dashboard',
        totalUsers: 'Total Users',
        totalDrivers: 'Total Drivers',
        totalOrders: 'Total Orders',
        totalRevenue: 'Total Revenue',
        recentOrders: 'Recent Orders',
        activeDrivers: 'Active Drivers',
        pendingOrders: 'Pending Orders',
        completedOrders: 'Completed Orders',
        driverTracking: 'Driver Tracking',
        realTimeTracking: 'Real-time Driver Location Tracking',
        onlineDrivers: 'Online Drivers',
        motorDrivers: 'Motor Drivers',
        mobilDrivers: 'Car Drivers',
        availableDrivers: 'Available Drivers',
        busyDrivers: 'Busy Drivers',
        filterByVehicle: 'Filter by Vehicle Type',
        filterByStatus: 'Filter by Status',
        allVehicles: 'All Vehicles',
        allStatus: 'All Status',
        motorcycle: 'Motorcycle',
        car: 'Car',
        online: 'Online',
        offline: 'Offline',
        driverList: 'Driver List',
        trips: 'trips',
        noDriversFound: 'No drivers found',
        lastSeen: 'Last seen',
        justNow: 'Just now',
        minutesAgo: '{{minutes}} minutes ago',
        hoursAgo: '{{hours}} hours ago',
        daysAgo: '{{days}} days ago',
        rating: 'Rating',
        status: 'Status'
      },
      // Users
      users: {
        title: 'User Management',
        addUser: 'Add User',
        editUser: 'Edit User',
        deleteUser: 'Delete User',
        name: 'Name',
        email: 'Email',
        phone: 'Phone',
        status: 'Status',
        role: 'Role',
        createdAt: 'Created At',
        actions: 'Actions'
      },
      // Drivers
      drivers: {
        title: 'Driver Management',
        addDriver: 'Add Driver',
        editDriver: 'Edit Driver',
        deleteDriver: 'Delete Driver',
        licenseNumber: 'License Number',
        vehicleType: 'Vehicle Type',
        vehicleNumber: 'Vehicle Number',
        isOnline: 'Online Status',
        rating: 'Rating',
        totalTrips: 'Total Trips',
        earnings: 'Earnings'
      },
      // Orders
      orders: {
        title: 'Order Management',
        orderId: 'Order ID',
        passenger: 'Passenger',
        driver: 'Driver',
        pickupLocation: 'Pickup Location',
        destination: 'Destination',
        distance: 'Distance',
        fare: 'Fare',
        status: 'Status',
        createdAt: 'Created At',
        completedAt: 'Completed At'
      },
      // Auth
      auth: {
        login: 'Login',
        logout: 'Logout',
        email: 'Email',
        password: 'Password'
      },
      // Common
      common: {
        save: 'Save',
        cancel: 'Cancel',
        delete: 'Delete',
        edit: 'Edit',
        view: 'View',
        search: 'Search',
        filter: 'Filter',
        export: 'Export',
        import: 'Import',
        loading: 'Loading...',
        noData: 'No data available',
        confirm: 'Confirm',
        yes: 'Yes',
        no: 'No',
        success: 'Success',
        error: 'Error',
        warning: 'Warning',
        info: 'Information',
        refresh: 'Refresh'
      },
      // Status
      status: {
        active: 'Active',
        inactive: 'Inactive',
        pending: 'Pending',
        completed: 'Completed',
        cancelled: 'Cancelled',
        online: 'Online',
        offline: 'Offline',
        available: 'Available',
        busy: 'Busy'
      },
      
      // Additional pages
      passengers: {
        title: 'Passenger Management'
      },
      pricingZones: {
        title: 'Pricing Zones Management'
      },
      supportTickets: {
        title: 'Support Tickets Management'
      },
      settings: {
        title: 'Settings'
      },
      reports: {
        title: 'Reports'
      }
    }
  },
  id: {
    translation: {
      // Navigation
      nav: {
        dashboard: 'Dashboard',
        driverTracking: 'Pelacakan Driver',
        users: 'Pengguna',
        drivers: 'Driver',
        passengers: 'Penumpang',
        orders: 'Pesanan',
        payments: 'Pembayaran',
        pricingZones: 'Zona Tarif',
        supportTickets: 'Tiket Dukungan',
        settings: 'Pengaturan',
        reports: 'Laporan',
        logout: 'Keluar'
      },
      // Dashboard
      dashboard: {
        title: 'Dashboard',
        totalUsers: 'Total Pengguna',
        totalDrivers: 'Total Driver',
        totalOrders: 'Total Pesanan',
        totalRevenue: 'Total Pendapatan',
        recentOrders: 'Pesanan Terbaru',
        activeDrivers: 'Driver Aktif',
        pendingOrders: 'Pesanan Menunggu',
        completedOrders: 'Pesanan Selesai',
        driverTracking: 'Pelacakan Driver',
        realTimeTracking: 'Pelacakan Lokasi Driver Real-time',
        onlineDrivers: 'Driver Online',
        motorDrivers: 'Driver Motor',
        mobilDrivers: 'Driver Mobil',
        availableDrivers: 'Driver Tersedia',
        busyDrivers: 'Driver Sibuk',
        filterByVehicle: 'Filter Berdasarkan Jenis Kendaraan',
        filterByStatus: 'Filter Berdasarkan Status',
        allVehicles: 'Semua Kendaraan',
        allStatus: 'Semua Status',
        motorcycle: 'Motor',
        car: 'Mobil',
        online: 'Online',
        offline: 'Offline',
        driverList: 'Daftar Driver',
        trips: 'perjalanan',
        noDriversFound: 'Tidak ada driver ditemukan',
        lastSeen: 'Terakhir terlihat',
        justNow: 'Baru saja',
        minutesAgo: '{{minutes}} menit yang lalu',
        hoursAgo: '{{hours}} jam yang lalu',
        daysAgo: '{{days}} hari yang lalu',
        rating: 'Rating',
        status: 'Status'
      },
      // Users
      users: {
        title: 'Manajemen Pengguna',
        addUser: 'Tambah Pengguna',
        editUser: 'Edit Pengguna',
        deleteUser: 'Hapus Pengguna',
        name: 'Nama',
        email: 'Email',
        phone: 'Telepon',
        status: 'Status',
        role: 'Peran',
        createdAt: 'Dibuat Pada',
        actions: 'Aksi'
      },
      // Drivers
      drivers: {
        title: 'Manajemen Driver',
        addDriver: 'Tambah Driver',
        editDriver: 'Edit Driver',
        deleteDriver: 'Hapus Driver',
        licenseNumber: 'Nomor SIM',
        vehicleType: 'Jenis Kendaraan',
        vehicleNumber: 'Nomor Kendaraan',
        isOnline: 'Status Online',
        rating: 'Rating',
        totalTrips: 'Total Perjalanan',
        earnings: 'Pendapatan'
      },
      // Orders
      orders: {
        title: 'Manajemen Pesanan',
        orderId: 'ID Pesanan',
        passenger: 'Penumpang',
        driver: 'Driver',
        pickupLocation: 'Lokasi Jemput',
        destination: 'Tujuan',
        distance: 'Jarak',
        fare: 'Tarif',
        status: 'Status',
        createdAt: 'Dibuat Pada',
        completedAt: 'Selesai Pada'
      },
      // Auth
      auth: {
        login: 'Masuk',
        logout: 'Keluar',
        email: 'Email',
        password: 'Kata Sandi'
      },
      // Common
      common: {
        save: 'Simpan',
        cancel: 'Batal',
        delete: 'Hapus',
        edit: 'Edit',
        view: 'Lihat',
        search: 'Cari',
        filter: 'Filter',
        export: 'Ekspor',
        import: 'Impor',
        loading: 'Memuat...',
        noData: 'Tidak ada data',
        confirm: 'Konfirmasi',
        yes: 'Ya',
        no: 'Tidak',
        success: 'Berhasil',
        error: 'Error',
        warning: 'Peringatan',
        info: 'Informasi',
        refresh: 'Refresh'
      },
      // Status
      status: {
        active: 'Aktif',
        inactive: 'Tidak Aktif',
        pending: 'Menunggu',
        completed: 'Selesai',
        cancelled: 'Dibatalkan',
        online: 'Online',
        offline: 'Offline',
        available: 'Tersedia',
        busy: 'Sibuk'
      },
      
      // Additional pages
      passengers: {
        title: 'Manajemen Penumpang'
      },
      pricingZones: {
        title: 'Manajemen Zona Tarif'
      },
      supportTickets: {
        title: 'Manajemen Tiket Dukungan'
      },
      settings: {
        title: 'Pengaturan'
      },
      reports: {
        title: 'Laporan'
      }
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'id', // Default to Indonesian
    debug: false,
    
    interpolation: {
      escapeValue: false, // React already does escaping
    },
    
    detection: {
      order: ['localStorage', 'navigator', 'htmlTag'],
      caches: ['localStorage'],
    }
  });

export default i18n;
