import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  en: {
    translation: {
      customerApp: {
        title: 'Bakusam Customer',
        home: 'Home',
        orders: 'Orders',
        profile: 'Profile',
        orderNow: 'Order Now',
        currentOrder: 'Current Order',
        status: 'Status',
        nearbyDrivers: 'Nearby Drivers',
        yourLocation: 'Your Location',
        driverLocation: 'Driver Location',
        cancel: 'Cancel',
        orderHistory: 'Order History',
        statistics: 'Statistics',
        totalOrders: 'Total Orders',
        rating: 'Rating',
        logout: 'Logout',
        createOrder: 'Create Order',
        create: 'Create',
        pickupLocation: 'Pickup Location',
        destination: 'Destination',
        vehicleType: 'Vehicle Type',
        notes: 'Notes',
        enterPickupLocation: 'Enter pickup location',
        enterDestination: 'Enter destination',
        enterNotes: 'Enter notes',
        success: 'Success',
        error: 'Error',
        orderCreated: 'Order created successfully',
        orderCancelled: 'Order cancelled successfully',
        failedToCreateOrder: 'Failed to create order',
        failedToCancelOrder: 'Failed to cancel order'
      }
    }
  },
  id: {
    translation: {
      customerApp: {
        title: 'Bakusam Customer',
        home: 'Beranda',
        orders: 'Pesanan',
        profile: 'Profil',
        orderNow: 'Pesan Sekarang',
        currentOrder: 'Pesanan Saat Ini',
        status: 'Status',
        nearbyDrivers: 'Driver Terdekat',
        yourLocation: 'Lokasi Anda',
        driverLocation: 'Lokasi Driver',
        cancel: 'Batal',
        orderHistory: 'Riwayat Pesanan',
        statistics: 'Statistik',
        totalOrders: 'Total Pesanan',
        rating: 'Rating',
        logout: 'Keluar',
        createOrder: 'Buat Pesanan',
        create: 'Buat',
        pickupLocation: 'Lokasi Jemput',
        destination: 'Tujuan',
        vehicleType: 'Jenis Kendaraan',
        notes: 'Catatan',
        enterPickupLocation: 'Masukkan lokasi jemput',
        enterDestination: 'Masukkan tujuan',
        enterNotes: 'Masukkan catatan',
        success: 'Berhasil',
        error: 'Error',
        orderCreated: 'Pesanan berhasil dibuat',
        orderCancelled: 'Pesanan berhasil dibatalkan',
        failedToCreateOrder: 'Gagal membuat pesanan',
        failedToCancelOrder: 'Gagal membatalkan pesanan'
      }
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    debug: false,
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
