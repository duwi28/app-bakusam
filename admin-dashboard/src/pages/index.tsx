import React from 'react';
import { useTranslation } from 'react-i18next';

const Users: React.FC = () => {
  const { t } = useTranslation();
  return <div><h1 className="text-2xl font-bold">{t('users.title')}</h1></div>;
};

const Drivers: React.FC = () => {
  const { t } = useTranslation();
  return <div><h1 className="text-2xl font-bold">{t('drivers.title')}</h1></div>;
};

const Passengers: React.FC = () => {
  const { t } = useTranslation();
  return <div><h1 className="text-2xl font-bold">{t('passengers.title')}</h1></div>;
};

const Orders: React.FC = () => {
  const { t } = useTranslation();
  return <div><h1 className="text-2xl font-bold">{t('orders.title')}</h1></div>;
};

const Payments: React.FC = () => {
  const { t } = useTranslation();
  return <div><h1 className="text-2xl font-bold">{t('payments.title')}</h1></div>;
};

const PricingZones: React.FC = () => {
  const { t } = useTranslation();
  return <div><h1 className="text-2xl font-bold">{t('pricingZones.title')}</h1></div>;
};

const SupportTickets: React.FC = () => {
  const { t } = useTranslation();
  return <div><h1 className="text-2xl font-bold">{t('supportTickets.title')}</h1></div>;
};

const Settings: React.FC = () => {
  const { t } = useTranslation();
  return <div><h1 className="text-2xl font-bold">{t('settings.title')}</h1></div>;
};

const Reports: React.FC = () => {
  const { t } = useTranslation();
  return <div><h1 className="text-2xl font-bold">{t('reports.title')}</h1></div>;
};

// Import new pages
import AnalyticsDashboard from './Analytics';
import NotificationCenter from './Notifications';
import UserManagement from './UserManagement';
import PaymentManagement from './PaymentManagement';
import OrderManagement from './OrderManagement';
import SettingsPage from './SettingsPage';
import SellerManagement from './SellerManagement';
import MerchantManagement from './MerchantManagement';

export { 
  Users, 
  Drivers, 
  Passengers, 
  Orders, 
  Payments, 
  PricingZones, 
  SupportTickets, 
  Settings, 
  Reports,
  AnalyticsDashboard,
  NotificationCenter,
  UserManagement,
  PaymentManagement,
  OrderManagement,
  SettingsPage,
  SellerManagement,
  MerchantManagement
};
