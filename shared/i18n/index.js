import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Translation resources
const resources = {
  en: {
    translation: {
      // Common
      common: {
        save: 'Save',
        cancel: 'Cancel',
        delete: 'Delete',
        edit: 'Edit',
        view: 'View',
        search: 'Search',
        filter: 'Filter',
        loading: 'Loading...',
        noData: 'No data available',
        confirm: 'Confirm',
        yes: 'Yes',
        no: 'No',
        success: 'Success',
        error: 'Error',
        warning: 'Warning',
        info: 'Information',
        retry: 'Retry',
        back: 'Back',
        next: 'Next',
        done: 'Done'
      },
      // Auth
      auth: {
        login: 'Login',
        register: 'Register',
        logout: 'Logout',
        email: 'Email',
        password: 'Password',
        confirmPassword: 'Confirm Password',
        phone: 'Phone Number',
        name: 'Full Name',
        forgotPassword: 'Forgot Password?',
        dontHaveAccount: "Don't have an account?",
        alreadyHaveAccount: 'Already have an account?',
        loginSuccess: 'Login successful',
        registerSuccess: 'Registration successful',
        loginError: 'Login failed',
        registerError: 'Registration failed'
      },
      // Driver App
      driver: {
        dashboard: 'Dashboard',
        earnings: 'Earnings',
        orders: 'Orders',
        profile: 'Profile',
        settings: 'Settings',
        goOnline: 'Go Online',
        goOffline: 'Go Offline',
        acceptOrder: 'Accept Order',
        rejectOrder: 'Reject Order',
        startTrip: 'Start Trip',
        endTrip: 'End Trip',
        currentLocation: 'Current Location',
        totalEarnings: 'Total Earnings',
        todayEarnings: "Today's Earnings",
        totalTrips: 'Total Trips',
        rating: 'Rating',
        vehicleInfo: 'Vehicle Information',
        licenseNumber: 'License Number',
        vehicleType: 'Vehicle Type',
        vehicleNumber: 'Vehicle Number'
      },
      // Passenger App
      passenger: {
        dashboard: 'Dashboard',
        orderRide: 'Order Ride',
        history: 'History',
        profile: 'Profile',
        settings: 'Settings',
        pickupLocation: 'Pickup Location',
        destination: 'Destination',
        selectDriver: 'Select Driver',
        trackDriver: 'Track Driver',
        rateDriver: 'Rate Driver',
        paymentMethod: 'Payment Method',
        cash: 'Cash',
        digital: 'Digital Payment',
        estimatedFare: 'Estimated Fare',
        estimatedTime: 'Estimated Time',
        distance: 'Distance',
        orderNow: 'Order Now',
        cancelOrder: 'Cancel Order'
      },
      // Order Status
      orderStatus: {
        pending: 'Pending',
        accepted: 'Accepted',
        driverArriving: 'Driver Arriving',
        driverArrived: 'Driver Arrived',
        tripStarted: 'Trip Started',
        tripCompleted: 'Trip Completed',
        cancelled: 'Cancelled'
      },
      // Payment
      payment: {
        paymentMethod: 'Payment Method',
        cash: 'Cash',
        gopay: 'GoPay',
        ovo: 'OVO',
        dana: 'DANA',
        creditCard: 'Credit Card',
        payNow: 'Pay Now',
        paymentSuccess: 'Payment Successful',
        paymentFailed: 'Payment Failed',
        refundRequested: 'Refund Requested'
      },
      // Notifications
      notifications: {
        newOrder: 'New Order Available',
        orderAccepted: 'Order Accepted',
        driverArriving: 'Driver is Arriving',
        driverArrived: 'Driver has Arrived',
        tripCompleted: 'Trip Completed',
        paymentReceived: 'Payment Received'
      }
    }
  },
  id: {
    translation: {
      // Common
      common: {
        save: 'Simpan',
        cancel: 'Batal',
        delete: 'Hapus',
        edit: 'Edit',
        view: 'Lihat',
        search: 'Cari',
        filter: 'Filter',
        loading: 'Memuat...',
        noData: 'Tidak ada data',
        confirm: 'Konfirmasi',
        yes: 'Ya',
        no: 'Tidak',
        success: 'Berhasil',
        error: 'Error',
        warning: 'Peringatan',
        info: 'Informasi',
        retry: 'Coba Lagi',
        back: 'Kembali',
        next: 'Selanjutnya',
        done: 'Selesai'
      },
      // Auth
      auth: {
        login: 'Masuk',
        register: 'Daftar',
        logout: 'Keluar',
        email: 'Email',
        password: 'Kata Sandi',
        confirmPassword: 'Konfirmasi Kata Sandi',
        phone: 'Nomor Telepon',
        name: 'Nama Lengkap',
        forgotPassword: 'Lupa Kata Sandi?',
        dontHaveAccount: 'Belum punya akun?',
        alreadyHaveAccount: 'Sudah punya akun?',
        loginSuccess: 'Login berhasil',
        registerSuccess: 'Pendaftaran berhasil',
        loginError: 'Login gagal',
        registerError: 'Pendaftaran gagal'
      },
      // Driver App
      driver: {
        dashboard: 'Dashboard',
        earnings: 'Pendapatan',
        orders: 'Pesanan',
        profile: 'Profil',
        settings: 'Pengaturan',
        goOnline: 'Mulai Online',
        goOffline: 'Berhenti Online',
        acceptOrder: 'Terima Pesanan',
        rejectOrder: 'Tolak Pesanan',
        startTrip: 'Mulai Perjalanan',
        endTrip: 'Selesaikan Perjalanan',
        currentLocation: 'Lokasi Saat Ini',
        totalEarnings: 'Total Pendapatan',
        todayEarnings: 'Pendapatan Hari Ini',
        totalTrips: 'Total Perjalanan',
        rating: 'Rating',
        vehicleInfo: 'Informasi Kendaraan',
        licenseNumber: 'Nomor SIM',
        vehicleType: 'Jenis Kendaraan',
        vehicleNumber: 'Nomor Kendaraan'
      },
      // Passenger App
      passenger: {
        dashboard: 'Dashboard',
        orderRide: 'Pesan Ojek',
        history: 'Riwayat',
        profile: 'Profil',
        settings: 'Pengaturan',
        pickupLocation: 'Lokasi Jemput',
        destination: 'Tujuan',
        selectDriver: 'Pilih Driver',
        trackDriver: 'Lacak Driver',
        rateDriver: 'Rating Driver',
        paymentMethod: 'Metode Pembayaran',
        cash: 'Tunai',
        digital: 'Pembayaran Digital',
        estimatedFare: 'Estimasi Tarif',
        estimatedTime: 'Estimasi Waktu',
        distance: 'Jarak',
        orderNow: 'Pesan Sekarang',
        cancelOrder: 'Batalkan Pesanan'
      },
      // Order Status
      orderStatus: {
        pending: 'Menunggu',
        accepted: 'Diterima',
        driverArriving: 'Driver Menuju Lokasi',
        driverArrived: 'Driver Sudah Tiba',
        tripStarted: 'Perjalanan Dimulai',
        tripCompleted: 'Perjalanan Selesai',
        cancelled: 'Dibatalkan'
      },
      // Payment
      payment: {
        paymentMethod: 'Metode Pembayaran',
        cash: 'Tunai',
        gopay: 'GoPay',
        ovo: 'OVO',
        dana: 'DANA',
        creditCard: 'Kartu Kredit',
        payNow: 'Bayar Sekarang',
        paymentSuccess: 'Pembayaran Berhasil',
        paymentFailed: 'Pembayaran Gagal',
        refundRequested: 'Refund Diminta'
      },
      // Notifications
      notifications: {
        newOrder: 'Pesanan Baru Tersedia',
        orderAccepted: 'Pesanan Diterima',
        driverArriving: 'Driver Sedang Menuju',
        driverArrived: 'Driver Sudah Tiba',
        tripCompleted: 'Perjalanan Selesai',
        paymentReceived: 'Pembayaran Diterima'
      }
    }
  }
};

// Language detection
const languageDetector = {
  type: 'languageDetector',
  async: true,
  detect: async (callback) => {
    try {
      const savedLanguage = await AsyncStorage.getItem('user-language');
      callback(savedLanguage || 'id'); // Default to Indonesian
    } catch (error) {
      callback('id');
    }
  },
  init: () => {},
  cacheUserLanguage: async (language) => {
    try {
      await AsyncStorage.setItem('user-language', language);
    } catch (error) {
      console.error('Error saving language:', error);
    }
  }
};

i18n
  .use(languageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'id', // Default to Indonesian
    debug: __DEV__,
    
    interpolation: {
      escapeValue: false, // React Native already does escaping
    },
    
    react: {
      useSuspense: false,
    }
  });

export default i18n;
