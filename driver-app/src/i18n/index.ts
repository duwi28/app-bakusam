import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  en: {
    translation: {
      driverApp: {
        title: 'Bakusam Driver',
        dashboard: 'Dashboard',
        orders: 'Orders',
        earnings: 'Earnings',
        profile: 'Profile',
        driverStatus: 'Driver Status',
        online: 'Online',
        offline: 'Offline',
        goOnline: 'Go Online',
        goOffline: 'Go Offline',
        startAccepting: 'Start Accepting',
        stopAccepting: 'Stop Accepting',
        rating: 'Rating',
        totalTrips: 'Total Trips',
        totalEarnings: 'Total Earnings',
        currentOrder: 'Current Order',
        currentLocation: 'Current Location',
        yourLocation: 'Your Location',
        pickupLocation: 'Pickup Location',
        destination: 'Destination',
        accept: 'Accept',
        pickupCustomer: 'Pickup Customer',
        completeDelivery: 'Complete Delivery',
        notes: 'Notes',
        vehicleInfo: 'Vehicle Info',
        logout: 'Logout',
        todayEarnings: 'Today Earnings',
        weeklyEarnings: 'Weekly Earnings',
        monthlyEarnings: 'Monthly Earnings',
        success: 'Success',
        error: 'Error',
        orderAccepted: 'Order accepted successfully',
        orderStatusUpdated: 'Order status updated successfully',
        failedToAcceptOrder: 'Failed to accept order',
        failedToUpdateOrder: 'Failed to update order'
      }
    }
  },
  id: {
    translation: {
      driverApp: {
        title: 'Bakusam Driver',
        dashboard: 'Dashboard',
        orders: 'Pesanan',
        earnings: 'Pendapatan',
        profile: 'Profil',
        driverStatus: 'Status Driver',
        online: 'Online',
        offline: 'Offline',
        goOnline: 'Mulai Online',
        goOffline: 'Berhenti Online',
        startAccepting: 'Mulai Menerima',
        stopAccepting: 'Berhenti Menerima',
        rating: 'Rating',
        totalTrips: 'Total Perjalanan',
        totalEarnings: 'Total Pendapatan',
        currentOrder: 'Pesanan Saat Ini',
        currentLocation: 'Lokasi Saat Ini',
        yourLocation: 'Lokasi Anda',
        pickupLocation: 'Lokasi Jemput',
        destination: 'Tujuan',
        accept: 'Terima',
        pickupCustomer: 'Jemput Pelanggan',
        completeDelivery: 'Selesaikan Pengantaran',
        notes: 'Catatan',
        vehicleInfo: 'Info Kendaraan',
        logout: 'Keluar',
        todayEarnings: 'Pendapatan Hari Ini',
        weeklyEarnings: 'Pendapatan Mingguan',
        monthlyEarnings: 'Pendapatan Bulanan',
        success: 'Berhasil',
        error: 'Error',
        orderAccepted: 'Pesanan berhasil diterima',
        orderStatusUpdated: 'Status pesanan berhasil diperbarui',
        failedToAcceptOrder: 'Gagal menerima pesanan',
        failedToUpdateOrder: 'Gagal memperbarui status pesanan'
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
