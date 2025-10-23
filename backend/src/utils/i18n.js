const translations = {
  en: {
    // Auth messages
    auth: {
      loginSuccess: 'Login successful',
      loginFailed: 'Login failed',
      registerSuccess: 'Registration successful',
      registerFailed: 'Registration failed',
      invalidCredentials: 'Invalid email or password',
      emailAlreadyExists: 'Email already exists',
      phoneAlreadyExists: 'Phone number already exists',
      accountNotFound: 'Account not found',
      passwordMismatch: 'Passwords do not match',
      weakPassword: 'Password is too weak',
      invalidEmail: 'Invalid email format',
      invalidPhone: 'Invalid phone number',
      tokenExpired: 'Token has expired',
      tokenInvalid: 'Invalid token',
      unauthorized: 'Unauthorized access',
      forbidden: 'Access forbidden'
    },
    
    // Order messages
    order: {
      created: 'Order created successfully',
      updated: 'Order updated successfully',
      cancelled: 'Order cancelled successfully',
      notFound: 'Order not found',
      alreadyAccepted: 'Order already accepted by another driver',
      cannotCancel: 'Cannot cancel order in current status',
      invalidStatus: 'Invalid order status',
      driverNotFound: 'Driver not found',
      passengerNotFound: 'Passenger not found',
      locationRequired: 'Pickup and destination locations are required',
      fareCalculated: 'Fare calculated successfully'
    },
    
    // Payment messages
    payment: {
      created: 'Payment created successfully',
      processed: 'Payment processed successfully',
      failed: 'Payment failed',
      refunded: 'Payment refunded successfully',
      notFound: 'Payment not found',
      alreadyProcessed: 'Payment already processed',
      insufficientFunds: 'Insufficient funds',
      invalidAmount: 'Invalid payment amount',
      gatewayError: 'Payment gateway error',
      webhookVerified: 'Webhook verified successfully',
      webhookFailed: 'Webhook verification failed'
    },
    
    // Driver messages
    driver: {
      profileUpdated: 'Driver profile updated successfully',
      statusChanged: 'Driver status changed successfully',
      notFound: 'Driver not found',
      alreadyOnline: 'Driver is already online',
      alreadyOffline: 'Driver is already offline',
      licenseRequired: 'Driver license is required',
      vehicleRequired: 'Vehicle information is required',
      ratingUpdated: 'Driver rating updated',
      earningsCalculated: 'Earnings calculated successfully'
    },
    
    // Passenger messages
    passenger: {
      profileUpdated: 'Passenger profile updated successfully',
      notFound: 'Passenger not found',
      orderHistory: 'Order history retrieved successfully',
      ratingSubmitted: 'Rating submitted successfully'
    },
    
    // Notification messages
    notification: {
      sent: 'Notification sent successfully',
      failed: 'Failed to send notification',
      invalidToken: 'Invalid notification token',
      deviceNotFound: 'Device not found'
    },
    
    // Validation messages
    validation: {
      required: 'This field is required',
      email: 'Please enter a valid email address',
      phone: 'Please enter a valid phone number',
      minLength: 'Minimum length is {{min}} characters',
      maxLength: 'Maximum length is {{max}} characters',
      numeric: 'Please enter a valid number',
      positive: 'Please enter a positive number',
      date: 'Please enter a valid date',
      url: 'Please enter a valid URL'
    },
    
    // General messages
    general: {
      success: 'Operation completed successfully',
      error: 'An error occurred',
      notFound: 'Resource not found',
      forbidden: 'Access forbidden',
      serverError: 'Internal server error',
      badRequest: 'Bad request',
      conflict: 'Resource conflict',
      created: 'Resource created successfully',
      updated: 'Resource updated successfully',
      deleted: 'Resource deleted successfully',
      uploaded: 'File uploaded successfully',
      invalidFile: 'Invalid file type',
      fileTooLarge: 'File size too large'
    }
  },
  
  id: {
    // Auth messages
    auth: {
      loginSuccess: 'Login berhasil',
      loginFailed: 'Login gagal',
      registerSuccess: 'Pendaftaran berhasil',
      registerFailed: 'Pendaftaran gagal',
      invalidCredentials: 'Email atau kata sandi salah',
      emailAlreadyExists: 'Email sudah terdaftar',
      phoneAlreadyExists: 'Nomor telepon sudah terdaftar',
      accountNotFound: 'Akun tidak ditemukan',
      passwordMismatch: 'Kata sandi tidak cocok',
      weakPassword: 'Kata sandi terlalu lemah',
      invalidEmail: 'Format email tidak valid',
      invalidPhone: 'Format nomor telepon tidak valid',
      tokenExpired: 'Token sudah kadaluarsa',
      tokenInvalid: 'Token tidak valid',
      unauthorized: 'Akses tidak diizinkan',
      forbidden: 'Akses dilarang'
    },
    
    // Order messages
    order: {
      created: 'Pesanan berhasil dibuat',
      updated: 'Pesanan berhasil diperbarui',
      cancelled: 'Pesanan berhasil dibatalkan',
      notFound: 'Pesanan tidak ditemukan',
      alreadyAccepted: 'Pesanan sudah diterima driver lain',
      cannotCancel: 'Tidak dapat membatalkan pesanan dengan status saat ini',
      invalidStatus: 'Status pesanan tidak valid',
      driverNotFound: 'Driver tidak ditemukan',
      passengerNotFound: 'Penumpang tidak ditemukan',
      locationRequired: 'Lokasi jemput dan tujuan harus diisi',
      fareCalculated: 'Tarif berhasil dihitung'
    },
    
    // Payment messages
    payment: {
      created: 'Pembayaran berhasil dibuat',
      processed: 'Pembayaran berhasil diproses',
      failed: 'Pembayaran gagal',
      refunded: 'Pembayaran berhasil dikembalikan',
      notFound: 'Pembayaran tidak ditemukan',
      alreadyProcessed: 'Pembayaran sudah diproses',
      insufficientFunds: 'Saldo tidak mencukupi',
      invalidAmount: 'Jumlah pembayaran tidak valid',
      gatewayError: 'Error dari gateway pembayaran',
      webhookVerified: 'Webhook berhasil diverifikasi',
      webhookFailed: 'Verifikasi webhook gagal'
    },
    
    // Driver messages
    driver: {
      profileUpdated: 'Profil driver berhasil diperbarui',
      statusChanged: 'Status driver berhasil diubah',
      notFound: 'Driver tidak ditemukan',
      alreadyOnline: 'Driver sudah online',
      alreadyOffline: 'Driver sudah offline',
      licenseRequired: 'SIM driver diperlukan',
      vehicleRequired: 'Informasi kendaraan diperlukan',
      ratingUpdated: 'Rating driver diperbarui',
      earningsCalculated: 'Pendapatan berhasil dihitung'
    },
    
    // Passenger messages
    passenger: {
      profileUpdated: 'Profil penumpang berhasil diperbarui',
      notFound: 'Penumpang tidak ditemukan',
      orderHistory: 'Riwayat pesanan berhasil diambil',
      ratingSubmitted: 'Rating berhasil dikirim'
    },
    
    // Notification messages
    notification: {
      sent: 'Notifikasi berhasil dikirim',
      failed: 'Gagal mengirim notifikasi',
      invalidToken: 'Token notifikasi tidak valid',
      deviceNotFound: 'Device tidak ditemukan'
    },
    
    // Validation messages
    validation: {
      required: 'Field ini wajib diisi',
      email: 'Masukkan alamat email yang valid',
      phone: 'Masukkan nomor telepon yang valid',
      minLength: 'Minimal {{min}} karakter',
      maxLength: 'Maksimal {{max}} karakter',
      numeric: 'Masukkan angka yang valid',
      positive: 'Masukkan angka positif',
      date: 'Masukkan tanggal yang valid',
      url: 'Masukkan URL yang valid'
    },
    
    // General messages
    general: {
      success: 'Operasi berhasil dilakukan',
      error: 'Terjadi kesalahan',
      notFound: 'Resource tidak ditemukan',
      forbidden: 'Akses dilarang',
      serverError: 'Error server internal',
      badRequest: 'Request tidak valid',
      conflict: 'Konflik resource',
      created: 'Resource berhasil dibuat',
      updated: 'Resource berhasil diperbarui',
      deleted: 'Resource berhasil dihapus',
      uploaded: 'File berhasil diupload',
      invalidFile: 'Tipe file tidak valid',
      fileTooLarge: 'Ukuran file terlalu besar'
    }
  }
};

// Get translation function
const getTranslation = (key, language = 'id', params = {}) => {
  const keys = key.split('.');
  let translation = translations[language];
  
  for (const k of keys) {
    if (translation && translation[k]) {
      translation = translation[k];
    } else {
      // Fallback to Indonesian if not found
      translation = translations['id'];
      for (const fallbackKey of keys) {
        if (translation && translation[fallbackKey]) {
          translation = translation[fallbackKey];
        } else {
          return key; // Return key if translation not found
        }
      }
      break;
    }
  }
  
  // Replace parameters in translation
  if (typeof translation === 'string') {
    return translation.replace(/\{\{(\w+)\}\}/g, (match, param) => {
      return params[param] || match;
    });
  }
  
  return translation || key;
};

// Middleware to add language support
const languageMiddleware = (req, res, next) => {
  // Get language from header, query, or default to Indonesian
  const language = req.headers['accept-language']?.split(',')[0]?.split('-')[0] || 
                   req.query.lang || 
                   'id';
  
  // Validate language
  const supportedLanguages = ['id', 'en'];
  req.language = supportedLanguages.includes(language) ? language : 'id';
  
  // Add translation function to request
  req.t = (key, params = {}) => getTranslation(key, req.language, params);
  
  next();
};

module.exports = {
  translations,
  getTranslation,
  languageMiddleware
};
