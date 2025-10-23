import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

interface AppSettings {
  general: {
    app_name: string;
    app_version: string;
    default_language: string;
    timezone: string;
    currency: string;
    maintenance_mode: boolean;
  };
  pricing: {
    base_fare_motor: number;
    base_fare_mobil: number;
    per_km_motor: number;
    per_km_mobil: number;
    minimum_fare: number;
    surge_multiplier: number;
  };
  notifications: {
    email_notifications: boolean;
    sms_notifications: boolean;
    push_notifications: boolean;
    admin_notifications: boolean;
  };
  payment: {
    ipaymu_api_key: string;
    ipaymu_vanity_url: string;
    ipaymu_production: boolean;
    cash_enabled: boolean;
    gopay_enabled: boolean;
    ovo_enabled: boolean;
    dana_enabled: boolean;
    credit_card_enabled: boolean;
  };
  maps: {
    google_maps_api_key: string;
    default_zoom: number;
    max_search_radius: number;
  };
  security: {
    password_min_length: number;
    require_email_verification: boolean;
    require_phone_verification: boolean;
    session_timeout: number;
    max_login_attempts: number;
  };
}

const SettingsPage: React.FC = () => {
  const { t } = useTranslation();
  const [settings, setSettings] = useState<AppSettings>({
    general: {
      app_name: 'Bakusam',
      app_version: '1.0.0',
      default_language: 'id',
      timezone: 'Asia/Jakarta',
      currency: 'IDR',
      maintenance_mode: false
    },
    pricing: {
      base_fare_motor: 10000,
      base_fare_mobil: 15000,
      per_km_motor: 2000,
      per_km_mobil: 3000,
      minimum_fare: 5000,
      surge_multiplier: 1.5
    },
    notifications: {
      email_notifications: true,
      sms_notifications: true,
      push_notifications: true,
      admin_notifications: true
    },
    payment: {
      ipaymu_api_key: '',
      ipaymu_vanity_url: '',
      ipaymu_production: false,
      cash_enabled: true,
      gopay_enabled: true,
      ovo_enabled: true,
      dana_enabled: true,
      credit_card_enabled: true
    },
    maps: {
      google_maps_api_key: '',
      default_zoom: 12,
      max_search_radius: 10
    },
    security: {
      password_min_length: 8,
      require_email_verification: true,
      require_phone_verification: true,
      session_timeout: 24,
      max_login_attempts: 5
    }
  });

  const [activeTab, setActiveTab] = useState<'general' | 'pricing' | 'notifications' | 'payment' | 'maps' | 'security'>('general');
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleSettingChange = (section: keyof AppSettings, key: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [key]: value
      }
    }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    // Simulate API call
    setTimeout(() => {
      setIsSaving(false);
      alert('Settings saved successfully!');
    }, 1000);
  };

  const handleReset = () => {
    if (window.confirm('Are you sure you want to reset all settings to default?')) {
      // Reset to default values
      window.location.reload();
    }
  };

  const tabs = [
    { id: 'general', name: 'General', icon: 'fas fa-cog' },
    { id: 'pricing', name: 'Pricing', icon: 'fas fa-dollar-sign' },
    { id: 'notifications', name: 'Notifications', icon: 'fas fa-bell' },
    { id: 'payment', name: 'Payment', icon: 'fas fa-credit-card' },
    { id: 'maps', name: 'Maps', icon: 'fas fa-map' },
    { id: 'security', name: 'Security', icon: 'fas fa-shield-alt' }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pengaturan Aplikasi</h1>
          <p className="text-gray-600">Konfigurasi sistem dan preferensi aplikasi</p>
        </div>
        <div className="flex space-x-4">
          <button
            onClick={handleReset}
            className="btn-secondary"
          >
            <i className="fas fa-undo mr-2"></i>
            Reset to Default
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="btn-primary"
          >
            {isSaving ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
            ) : (
              <i className="fas fa-save mr-2"></i>
            )}
            {isSaving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="card">
            <nav className="space-y-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                    activeTab === tab.id
                      ? 'bg-blue-100 text-blue-900'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <i className={`${tab.icon} mr-3`}></i>
                  {tab.name}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3">
          <div className="card">
            {/* General Settings */}
            {activeTab === 'general' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900">General Settings</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      App Name
                    </label>
                    <input
                      type="text"
                      value={settings.general.app_name}
                      onChange={(e) => handleSettingChange('general', 'app_name', e.target.value)}
                      className="form-input"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      App Version
                    </label>
                    <input
                      type="text"
                      value={settings.general.app_version}
                      onChange={(e) => handleSettingChange('general', 'app_version', e.target.value)}
                      className="form-input"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Default Language
                    </label>
                    <select
                      value={settings.general.default_language}
                      onChange={(e) => handleSettingChange('general', 'default_language', e.target.value)}
                      className="form-select"
                    >
                      <option value="id">Bahasa Indonesia</option>
                      <option value="en">English</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Timezone
                    </label>
                    <select
                      value={settings.general.timezone}
                      onChange={(e) => handleSettingChange('general', 'timezone', e.target.value)}
                      className="form-select"
                    >
                      <option value="Asia/Jakarta">Asia/Jakarta</option>
                      <option value="Asia/Makassar">Asia/Makassar</option>
                      <option value="Asia/Jayapura">Asia/Jayapura</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Currency
                    </label>
                    <select
                      value={settings.general.currency}
                      onChange={(e) => handleSettingChange('general', 'currency', e.target.value)}
                      className="form-select"
                    >
                      <option value="IDR">Indonesian Rupiah (IDR)</option>
                      <option value="USD">US Dollar (USD)</option>
                    </select>
                  </div>

                  <div className="flex items-center">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={settings.general.maintenance_mode}
                        onChange={(e) => handleSettingChange('general', 'maintenance_mode', e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                      />
                      <span className="ml-2 text-sm text-gray-700">Maintenance Mode</span>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* Pricing Settings */}
            {activeTab === 'pricing' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900">Pricing Settings</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Base Fare Motor (Rp)
                    </label>
                    <input
                      type="number"
                      value={settings.pricing.base_fare_motor}
                      onChange={(e) => handleSettingChange('pricing', 'base_fare_motor', parseInt(e.target.value))}
                      className="form-input"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Base Fare Mobil (Rp)
                    </label>
                    <input
                      type="number"
                      value={settings.pricing.base_fare_mobil}
                      onChange={(e) => handleSettingChange('pricing', 'base_fare_mobil', parseInt(e.target.value))}
                      className="form-input"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Per KM Motor (Rp)
                    </label>
                    <input
                      type="number"
                      value={settings.pricing.per_km_motor}
                      onChange={(e) => handleSettingChange('pricing', 'per_km_motor', parseInt(e.target.value))}
                      className="form-input"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Per KM Mobil (Rp)
                    </label>
                    <input
                      type="number"
                      value={settings.pricing.per_km_mobil}
                      onChange={(e) => handleSettingChange('pricing', 'per_km_mobil', parseInt(e.target.value))}
                      className="form-input"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Minimum Fare (Rp)
                    </label>
                    <input
                      type="number"
                      value={settings.pricing.minimum_fare}
                      onChange={(e) => handleSettingChange('pricing', 'minimum_fare', parseInt(e.target.value))}
                      className="form-input"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Surge Multiplier
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={settings.pricing.surge_multiplier}
                      onChange={(e) => handleSettingChange('pricing', 'surge_multiplier', parseFloat(e.target.value))}
                      className="form-input"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Notification Settings */}
            {activeTab === 'notifications' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900">Notification Settings</h3>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-medium text-gray-900">Email Notifications</h4>
                      <p className="text-sm text-gray-600">Send notifications via email</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.notifications.email_notifications}
                        onChange={(e) => handleSettingChange('notifications', 'email_notifications', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-medium text-gray-900">SMS Notifications</h4>
                      <p className="text-sm text-gray-600">Send notifications via SMS</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.notifications.sms_notifications}
                        onChange={(e) => handleSettingChange('notifications', 'sms_notifications', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-medium text-gray-900">Push Notifications</h4>
                      <p className="text-sm text-gray-600">Send push notifications to mobile apps</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.notifications.push_notifications}
                        onChange={(e) => handleSettingChange('notifications', 'push_notifications', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-medium text-gray-900">Admin Notifications</h4>
                      <p className="text-sm text-gray-600">Send notifications to admin dashboard</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.notifications.admin_notifications}
                        onChange={(e) => handleSettingChange('notifications', 'admin_notifications', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* Payment Settings */}
            {activeTab === 'payment' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900">Payment Settings</h3>
                
                <div className="space-y-6">
                  <div>
                    <h4 className="text-md font-medium text-gray-900 mb-4">iPaymu Configuration</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          API Key
                        </label>
                        <input
                          type="password"
                          value={settings.payment.ipaymu_api_key}
                          onChange={(e) => handleSettingChange('payment', 'ipaymu_api_key', e.target.value)}
                          className="form-input"
                          placeholder="Enter iPaymu API Key"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Vanity URL
                        </label>
                        <input
                          type="text"
                          value={settings.payment.ipaymu_vanity_url}
                          onChange={(e) => handleSettingChange('payment', 'ipaymu_vanity_url', e.target.value)}
                          className="form-input"
                          placeholder="Enter iPaymu Vanity URL"
                        />
                      </div>

                      <div className="flex items-center">
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={settings.payment.ipaymu_production}
                            onChange={(e) => handleSettingChange('payment', 'ipaymu_production', e.target.checked)}
                            className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                          />
                          <span className="ml-2 text-sm text-gray-700">Production Mode</span>
                        </label>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-md font-medium text-gray-900 mb-4">Payment Methods</h4>
                    <div className="space-y-4">
                      {[
                        { key: 'cash_enabled', label: 'Cash Payment', description: 'Allow cash payments' },
                        { key: 'gopay_enabled', label: 'GoPay', description: 'Enable GoPay payments' },
                        { key: 'ovo_enabled', label: 'OVO', description: 'Enable OVO payments' },
                        { key: 'dana_enabled', label: 'DANA', description: 'Enable DANA payments' },
                        { key: 'credit_card_enabled', label: 'Credit Card', description: 'Enable credit card payments' }
                      ].map((method) => (
                        <div key={method.key} className="flex items-center justify-between">
                          <div>
                            <h4 className="text-sm font-medium text-gray-900">{method.label}</h4>
                            <p className="text-sm text-gray-600">{method.description}</p>
                          </div>
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input
                              type="checkbox"
                              checked={settings.payment[method.key as keyof typeof settings.payment] as boolean}
                              onChange={(e) => handleSettingChange('payment', method.key, e.target.checked)}
                              className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Maps Settings */}
            {activeTab === 'maps' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900">Maps Settings</h3>
                
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Google Maps API Key
                    </label>
                    <input
                      type="password"
                      value={settings.maps.google_maps_api_key}
                      onChange={(e) => handleSettingChange('maps', 'google_maps_api_key', e.target.value)}
                      className="form-input"
                      placeholder="Enter Google Maps API Key"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Default Zoom Level
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="20"
                        value={settings.maps.default_zoom}
                        onChange={(e) => handleSettingChange('maps', 'default_zoom', parseInt(e.target.value))}
                        className="form-input"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Max Search Radius (km)
                      </label>
                      <input
                        type="number"
                        value={settings.maps.max_search_radius}
                        onChange={(e) => handleSettingChange('maps', 'max_search_radius', parseInt(e.target.value))}
                        className="form-input"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Security Settings */}
            {activeTab === 'security' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900">Security Settings</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Password Min Length
                    </label>
                    <input
                      type="number"
                      min="6"
                      max="20"
                      value={settings.security.password_min_length}
                      onChange={(e) => handleSettingChange('security', 'password_min_length', parseInt(e.target.value))}
                      className="form-input"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Session Timeout (hours)
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="168"
                      value={settings.security.session_timeout}
                      onChange={(e) => handleSettingChange('security', 'session_timeout', parseInt(e.target.value))}
                      className="form-input"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Max Login Attempts
                    </label>
                    <input
                      type="number"
                      min="3"
                      max="10"
                      value={settings.security.max_login_attempts}
                      onChange={(e) => handleSettingChange('security', 'max_login_attempts', parseInt(e.target.value))}
                      className="form-input"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-medium text-gray-900">Require Email Verification</h4>
                      <p className="text-sm text-gray-600">Users must verify their email address</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.security.require_email_verification}
                        onChange={(e) => handleSettingChange('security', 'require_email_verification', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-medium text-gray-900">Require Phone Verification</h4>
                      <p className="text-sm text-gray-600">Users must verify their phone number</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.security.require_phone_verification}
                        onChange={(e) => handleSettingChange('security', 'require_phone_verification', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
