import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  RefreshControl,
  Modal,
  TextInput,
  Switch,
  FlatList,
  Dimensions,
  StatusBar
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');

interface Driver {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  avatar_url?: string;
  vehicle_type: 'motor' | 'mobil';
  license_plate: string;
  is_online: boolean;
  is_available: boolean;
  current_location?: {
    latitude: number;
    longitude: number;
  };
  rating: number;
  total_trips: number;
  total_earnings: number;
}

interface Order {
  id: string;
  order_number: string;
  status: 'pending' | 'accepted' | 'picked_up' | 'delivered' | 'cancelled';
  pickup_location: {
    address: string;
    latitude: number;
    longitude: number;
  };
  destination_location: {
    address: string;
    latitude: number;
    longitude: number;
  };
  fare: number;
  distance: number;
  estimated_time: number;
  customer: {
    full_name: string;
    phone: string;
    avatar_url?: string;
  };
  created_at: string;
  notes?: string;
}

const DriverDashboard: React.FC = () => {
  const { t } = useTranslation();
  const [driver, setDriver] = useState<Driver | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'orders' | 'earnings' | 'profile'>('dashboard');
  const [isOnline, setIsOnline] = useState(false);
  const [isAvailable, setIsAvailable] = useState(false);
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [region, setRegion] = useState({
    latitude: -6.2088,
    longitude: 106.8456,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  });

  // Fetch driver data
  const fetchDriverData = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await fetch('/api/drivers/profile', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setDriver(data.data);
        setIsOnline(data.data.is_online);
        setIsAvailable(data.data.is_available);
      }
    } catch (error) {
      console.error('Error fetching driver data:', error);
    }
  };

  // Fetch orders
  const fetchOrders = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await fetch('/api/drivers/orders', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setOrders(data.data.orders);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  };

  // Get current location
  const getCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission denied', 'Location permission is required');
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      setLocation(location);
      setRegion({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      });
    } catch (error) {
      console.error('Error getting location:', error);
    }
  };

  // Load all data
  const loadData = async () => {
    setLoading(true);
    await Promise.all([
      fetchDriverData(),
      fetchOrders(),
      getCurrentLocation()
    ]);
    setLoading(false);
  };

  // Refresh data
  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  // Toggle online status
  const toggleOnlineStatus = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await fetch('/api/drivers/toggle-online', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ is_online: !isOnline })
      });

      if (response.ok) {
        setIsOnline(!isOnline);
        if (!isOnline) {
          setIsAvailable(true);
        }
      }
    } catch (error) {
      console.error('Error updating online status:', error);
    }
  };

  // Toggle available status
  const toggleAvailableStatus = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await fetch('/api/drivers/toggle-available', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ is_available: !isAvailable })
      });

      if (response.ok) {
        setIsAvailable(!isAvailable);
      }
    } catch (error) {
      console.error('Error updating available status:', error);
    }
  };

  // Accept order
  const acceptOrder = async (orderId: string) => {
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await fetch(`/api/drivers/orders/${orderId}/accept`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        setCurrentOrder(orders.find(order => order.id === orderId) || null);
        fetchOrders();
        Alert.alert(t('driverApp.success'), t('driverApp.orderAccepted'));
      }
    } catch (error) {
      console.error('Error accepting order:', error);
      Alert.alert(t('driverApp.error'), t('driverApp.failedToAcceptOrder'));
    }
  };

  // Update order status
  const updateOrderStatus = async (orderId: string, status: string) => {
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await fetch(`/api/drivers/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });

      if (response.ok) {
        fetchOrders();
        if (status === 'delivered') {
          setCurrentOrder(null);
        }
        Alert.alert(t('driverApp.success'), t('driverApp.orderStatusUpdated'));
      }
    } catch (error) {
      console.error('Error updating order status:', error);
      Alert.alert(t('driverApp.error'), t('driverApp.failedToUpdateOrder'));
    }
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      day: 'numeric',
      month: 'short'
    });
  };

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return '#f59e0b';
      case 'accepted': return '#10b981';
      case 'picked_up': return '#3b82f6';
      case 'delivered': return '#10b981';
      case 'cancelled': return '#ef4444';
      default: return '#6b7280';
    }
  };

  // Dashboard Tab
  const renderDashboard = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      {/* Status Card */}
      <View style={styles.statusCard}>
        <View style={styles.statusHeader}>
          <Text style={styles.statusTitle}>{t('driverApp.driverStatus')}</Text>
          <View style={[
            styles.statusBadge,
            { backgroundColor: isOnline ? '#10b981' : '#ef4444' }
          ]}>
            <Text style={styles.statusText}>
              {isOnline ? t('driverApp.online') : t('driverApp.offline')}
            </Text>
          </View>
        </View>
        <Text style={styles.driverName}>{driver?.full_name}</Text>
        <Text style={styles.vehicleInfo}>
          {driver?.vehicle_type === 'motor' ? '🏍️' : '🚗'} {driver?.license_plate}
        </Text>
        
        <View style={styles.statusControls}>
          <TouchableOpacity
            style={[
              styles.statusButton,
              { backgroundColor: isOnline ? '#ef4444' : '#10b981' }
            ]}
            onPress={toggleOnlineStatus}
          >
            <Text style={styles.statusButtonText}>
              {isOnline ? t('driverApp.goOffline') : t('driverApp.goOnline')}
            </Text>
          </TouchableOpacity>
          
          {isOnline && (
            <TouchableOpacity
              style={[
                styles.statusButton,
                { backgroundColor: isAvailable ? '#ef4444' : '#3b82f6' }
              ]}
              onPress={toggleAvailableStatus}
            >
              <Text style={styles.statusButtonText}>
                {isAvailable ? t('driverApp.stopAccepting') : t('driverApp.startAccepting')}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Statistics Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Ionicons name="star" size={24} color="#f59e0b" />
          <Text style={styles.statValue}>{driver?.rating.toFixed(1)}</Text>
          <Text style={styles.statLabel}>{t('driverApp.rating')}</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="car" size={24} color="#3b82f6" />
          <Text style={styles.statValue}>{driver?.total_trips}</Text>
          <Text style={styles.statLabel}>{t('driverApp.totalTrips')}</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="cash" size={24} color="#10b981" />
          <Text style={styles.statValue}>{formatCurrency(driver?.total_earnings || 0)}</Text>
          <Text style={styles.statLabel}>{t('driverApp.totalEarnings')}</Text>
        </View>
      </View>

      {/* Current Order */}
      {currentOrder && (
        <View style={styles.currentOrderCard}>
          <Text style={styles.currentOrderTitle}>{t('driverApp.currentOrder')}</Text>
          <View style={styles.orderInfo}>
            <Text style={styles.orderNumber}>#{currentOrder.order_number}</Text>
            <Text style={styles.customerName}>{currentOrder.customer.full_name}</Text>
            <Text style={styles.orderTime}>{formatDate(currentOrder.created_at)}</Text>
          </View>
          <View style={styles.orderActions}>
            {currentOrder.status === 'accepted' && (
              <TouchableOpacity
                style={[styles.actionButton, styles.pickupButton]}
                onPress={() => updateOrderStatus(currentOrder.id, 'picked_up')}
              >
                <Text style={styles.actionButtonText}>{t('driverApp.pickupCustomer')}</Text>
              </TouchableOpacity>
            )}
            {currentOrder.status === 'picked_up' && (
              <TouchableOpacity
                style={[styles.actionButton, styles.deliverButton]}
                onPress={() => updateOrderStatus(currentOrder.id, 'delivered')}
              >
                <Text style={styles.actionButtonText}>{t('driverApp.completeDelivery')}</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      )}

      {/* Map */}
      <View style={styles.mapContainer}>
        <Text style={styles.mapTitle}>{t('driverApp.currentLocation')}</Text>
        <MapView
          style={styles.map}
          provider={PROVIDER_GOOGLE}
          region={region}
          showsUserLocation={true}
          showsMyLocationButton={true}
        >
          {location && (
            <Marker
              coordinate={{
                latitude: location.coords.latitude,
                longitude: location.coords.longitude,
              }}
              title={t('driverApp.yourLocation')}
              description={driver?.full_name}
            />
          )}
          {currentOrder && (
            <>
              <Marker
                coordinate={currentOrder.pickup_location}
                title={t('driverApp.pickupLocation')}
                pinColor="green"
              />
              <Marker
                coordinate={currentOrder.destination_location}
                title={t('driverApp.destination')}
                pinColor="red"
              />
            </>
          )}
        </MapView>
      </View>
    </ScrollView>
  );

  // Orders Tab
  const renderOrders = () => (
    <View style={styles.tabContent}>
      <Text style={styles.tabTitle}>{t('driverApp.orders')}</Text>
      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.orderCard}>
            <View style={styles.orderHeader}>
              <Text style={styles.orderNumber}>#{item.order_number}</Text>
              <View style={[
                styles.orderStatus,
                { backgroundColor: getStatusColor(item.status) }
              ]}>
                <Text style={styles.orderStatusText}>{item.status}</Text>
              </View>
            </View>
            <Text style={styles.customerName}>{item.customer.full_name}</Text>
            <Text style={styles.customerPhone}>{item.customer.phone}</Text>
            <Text style={styles.orderTime}>{formatDate(item.created_at)}</Text>
            <Text style={styles.orderFare}>{formatCurrency(item.fare)}</Text>
            <Text style={styles.orderDistance}>{item.distance} km</Text>
            {item.notes && (
              <Text style={styles.orderNotes}>{t('driverApp.notes')}: {item.notes}</Text>
            )}
            <View style={styles.orderActions}>
              {item.status === 'pending' && isAvailable && (
                <TouchableOpacity
                  style={[styles.actionButton, styles.acceptButton]}
                  onPress={() => acceptOrder(item.id)}
                >
                  <Text style={styles.actionButtonText}>{t('driverApp.accept')}</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );

  // Earnings Tab
  const renderEarnings = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      <Text style={styles.tabTitle}>{t('driverApp.earnings')}</Text>
      
      <View style={styles.earningsCard}>
        <Text style={styles.earningsTitle}>{t('driverApp.todayEarnings')}</Text>
        <Text style={styles.earningsAmount}>{formatCurrency(0)}</Text>
      </View>

      <View style={styles.earningsCard}>
        <Text style={styles.earningsTitle}>{t('driverApp.weeklyEarnings')}</Text>
        <Text style={styles.earningsAmount}>{formatCurrency(0)}</Text>
      </View>

      <View style={styles.earningsCard}>
        <Text style={styles.earningsTitle}>{t('driverApp.monthlyEarnings')}</Text>
        <Text style={styles.earningsAmount}>{formatCurrency(driver?.total_earnings || 0)}</Text>
      </View>
    </ScrollView>
  );

  // Profile Tab
  const renderProfile = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      <Text style={styles.tabTitle}>{t('driverApp.profile')}</Text>
      
      <View style={styles.profileCard}>
        <Image
          source={{ uri: driver?.avatar_url || 'https://via.placeholder.com/100' }}
          style={styles.profileImage}
        />
        <Text style={styles.profileName}>{driver?.full_name}</Text>
        <Text style={styles.profileEmail}>{driver?.email}</Text>
        <Text style={styles.profilePhone}>{driver?.phone}</Text>
      </View>

      <View style={styles.profileCard}>
        <Text style={styles.profileCardTitle}>{t('driverApp.vehicleInfo')}</Text>
        <Text style={styles.profileInfo}>
          {driver?.vehicle_type === 'motor' ? '🏍️ Motorcycle' : '🚗 Car'}
        </Text>
        <Text style={styles.profileInfo}>{driver?.license_plate}</Text>
      </View>

      <TouchableOpacity style={styles.logoutButton}>
        <Ionicons name="log-out-outline" size={20} color="#ef4444" />
        <Text style={styles.logoutText}>{t('driverApp.logout')}</Text>
      </TouchableOpacity>
    </ScrollView>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('driverApp.title')}</Text>
        <TouchableOpacity style={styles.notificationButton}>
          <Ionicons name="notifications-outline" size={24} color="#374151" />
        </TouchableOpacity>
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabNavigation}>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'dashboard' && styles.activeTab]}
          onPress={() => setActiveTab('dashboard')}
        >
          <Ionicons
            name="home-outline"
            size={20}
            color={activeTab === 'dashboard' ? '#3b82f6' : '#6b7280'}
          />
          <Text style={[
            styles.tabText,
            activeTab === 'dashboard' && styles.activeTabText
          ]}>
            {t('driverApp.dashboard')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'orders' && styles.activeTab]}
          onPress={() => setActiveTab('orders')}
        >
          <Ionicons
            name="receipt-outline"
            size={20}
            color={activeTab === 'orders' ? '#3b82f6' : '#6b7280'}
          />
          <Text style={[
            styles.tabText,
            activeTab === 'orders' && styles.activeTabText
          ]}>
            {t('driverApp.orders')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'earnings' && styles.activeTab]}
          onPress={() => setActiveTab('earnings')}
        >
          <Ionicons
            name="cash-outline"
            size={20}
            color={activeTab === 'earnings' ? '#3b82f6' : '#6b7280'}
          />
          <Text style={[
            styles.tabText,
            activeTab === 'earnings' && styles.activeTabText
          ]}>
            {t('driverApp.earnings')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'profile' && styles.activeTab]}
          onPress={() => setActiveTab('profile')}
        >
          <Ionicons
            name="person-outline"
            size={20}
            color={activeTab === 'profile' ? '#3b82f6' : '#6b7280'}
          />
          <Text style={[
            styles.tabText,
            activeTab === 'profile' && styles.activeTabText
          ]}>
            {t('driverApp.profile')}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Tab Content */}
      <View style={styles.tabContainer}>
        {activeTab === 'dashboard' && renderDashboard()}
        {activeTab === 'orders' && renderOrders()}
        {activeTab === 'earnings' && renderEarnings()}
        {activeTab === 'profile' && renderProfile()}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  notificationButton: {
    padding: 8,
  },
  tabNavigation: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: '#3b82f6',
  },
  tabText: {
    marginLeft: 4,
    fontSize: 12,
    color: '#6b7280',
  },
  activeTabText: {
    color: '#3b82f6',
    fontWeight: '600',
  },
  tabContainer: {
    flex: 1,
  },
  tabContent: {
    flex: 1,
    padding: 16,
  },
  tabTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  statusCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
  driverName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  vehicleInfo: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 16,
  },
  statusControls: {
    flexDirection: 'row',
    gap: 8,
  },
  statusButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  statusButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  currentOrderCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  currentOrderTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  orderInfo: {
    marginBottom: 12,
  },
  orderNumber: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  customerName: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  orderTime: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 2,
  },
  orderActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  actionButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginLeft: 8,
  },
  acceptButton: {
    backgroundColor: '#10b981',
  },
  pickupButton: {
    backgroundColor: '#3b82f6',
  },
  deliverButton: {
    backgroundColor: '#8b5cf6',
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  mapContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  mapTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  map: {
    height: 200,
    borderRadius: 8,
  },
  orderCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  orderStatus: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  orderStatusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
  customerPhone: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  orderFare: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#10b981',
    marginTop: 8,
  },
  orderDistance: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  orderNotes: {
    fontSize: 14,
    color: '#6b7280',
    fontStyle: 'italic',
    marginTop: 8,
  },
  earningsCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  earningsTitle: {
    fontSize: 14,
    color: '#6b7280',
  },
  earningsAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#10b981',
    marginTop: 8,
  },
  profileCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#f3f4f6',
  },
  profileName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 12,
  },
  profileEmail: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  profilePhone: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  profileCardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  profileInfo: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 4,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#ef4444',
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ef4444',
    marginLeft: 8,
  },
});

export default DriverDashboard;
