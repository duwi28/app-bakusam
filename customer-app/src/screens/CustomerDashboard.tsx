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

interface Customer {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  avatar_url?: string;
  rating: number;
  total_orders: number;
}

interface Driver {
  id: string;
  full_name: string;
  phone: string;
  avatar_url?: string;
  vehicle_type: 'motor' | 'mobil';
  license_plate: string;
  rating: number;
  current_location: {
    latitude: number;
    longitude: number;
  };
  estimated_arrival: number;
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
  driver?: Driver;
  created_at: string;
  notes?: string;
}

const CustomerDashboard: React.FC = () => {
  const { t } = useTranslation();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'home' | 'orders' | 'profile'>('home');
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [region, setRegion] = useState({
    latitude: -6.2088,
    longitude: 106.8456,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  });
  const [orderForm, setOrderForm] = useState({
    pickup_address: '',
    destination_address: '',
    notes: '',
    vehicle_type: 'motor' as 'motor' | 'mobil'
  });

  // Fetch customer data
  const fetchCustomerData = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await fetch('/api/customers/profile', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setCustomer(data.data);
      }
    } catch (error) {
      console.error('Error fetching customer data:', error);
    }
  };

  // Fetch orders
  const fetchOrders = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await fetch('/api/customers/orders', {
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
      fetchCustomerData(),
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

  // Create new order
  const createOrder = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await fetch('/api/customers/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...orderForm,
          pickup_location: {
            address: orderForm.pickup_address,
            latitude: location?.coords.latitude || 0,
            longitude: location?.coords.longitude || 0
          }
        })
      });

      if (response.ok) {
        const data = await response.json();
        setCurrentOrder(data.data);
        setIsOrderModalOpen(false);
        fetchOrders();
        Alert.alert(t('customerApp.success'), t('customerApp.orderCreated'));
      }
    } catch (error) {
      console.error('Error creating order:', error);
      Alert.alert(t('customerApp.error'), t('customerApp.failedToCreateOrder'));
    }
  };

  // Cancel order
  const cancelOrder = async (orderId: string) => {
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await fetch(`/api/customers/orders/${orderId}/cancel`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        setCurrentOrder(null);
        fetchOrders();
        Alert.alert(t('customerApp.success'), t('customerApp.orderCancelled'));
      }
    } catch (error) {
      console.error('Error cancelling order:', error);
      Alert.alert(t('customerApp.error'), t('customerApp.failedToCancelOrder'));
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

  // Home Tab
  const renderHome = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      {/* Quick Order Button */}
      <TouchableOpacity
        style={styles.quickOrderButton}
        onPress={() => setIsOrderModalOpen(true)}
      >
        <Ionicons name="add-circle" size={24} color="#fff" />
        <Text style={styles.quickOrderText}>{t('customerApp.orderNow')}</Text>
      </TouchableOpacity>

      {/* Current Order */}
      {currentOrder && (
        <View style={styles.currentOrderCard}>
          <Text style={styles.currentOrderTitle}>{t('customerApp.currentOrder')}</Text>
          <View style={styles.orderInfo}>
            <Text style={styles.orderNumber}>#{currentOrder.order_number}</Text>
            <Text style={styles.orderStatus}>
              {t('customerApp.status')}: {currentOrder.status}
            </Text>
            <Text style={styles.orderFare}>{formatCurrency(currentOrder.fare)}</Text>
            <Text style={styles.orderTime}>{formatDate(currentOrder.created_at)}</Text>
          </View>
          {currentOrder.driver && (
            <View style={styles.driverInfo}>
              <Text style={styles.driverName}>{currentOrder.driver.full_name}</Text>
              <Text style={styles.driverVehicle}>
                {currentOrder.driver.vehicle_type === 'motor' ? '🏍️' : '🚗'} {currentOrder.driver.license_plate}
              </Text>
              <Text style={styles.driverRating}>
                ⭐ {currentOrder.driver.rating.toFixed(1)}
              </Text>
            </View>
          )}
          <View style={styles.orderActions}>
            <TouchableOpacity
              style={[styles.actionButton, styles.cancelButton]}
              onPress={() => cancelOrder(currentOrder.id)}
            >
              <Text style={styles.actionButtonText}>{t('customerApp.cancel')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Map */}
      <View style={styles.mapContainer}>
        <Text style={styles.mapTitle}>{t('customerApp.nearbyDrivers')}</Text>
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
              title={t('customerApp.yourLocation')}
              description={customer?.full_name}
            />
          )}
          {currentOrder && currentOrder.driver && (
            <Marker
              coordinate={currentOrder.driver.current_location}
              title={t('customerApp.driverLocation')}
              description={currentOrder.driver.full_name}
              pinColor="blue"
            />
          )}
        </MapView>
      </View>
    </ScrollView>
  );

  // Orders Tab
  const renderOrders = () => (
    <View style={styles.tabContent}>
      <Text style={styles.tabTitle}>{t('customerApp.orderHistory')}</Text>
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
            <Text style={styles.orderTime}>{formatDate(item.created_at)}</Text>
            <Text style={styles.orderFare}>{formatCurrency(item.fare)}</Text>
            <Text style={styles.orderDistance}>{item.distance} km</Text>
            {item.driver && (
              <Text style={styles.driverName}>{item.driver.full_name}</Text>
            )}
          </View>
        )}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );

  // Profile Tab
  const renderProfile = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      <Text style={styles.tabTitle}>{t('customerApp.profile')}</Text>
      
      <View style={styles.profileCard}>
        <Image
          source={{ uri: customer?.avatar_url || 'https://via.placeholder.com/100' }}
          style={styles.profileImage}
        />
        <Text style={styles.profileName}>{customer?.full_name}</Text>
        <Text style={styles.profileEmail}>{customer?.email}</Text>
        <Text style={styles.profilePhone}>{customer?.phone}</Text>
      </View>

      <View style={styles.profileCard}>
        <Text style={styles.profileCardTitle}>{t('customerApp.statistics')}</Text>
        <Text style={styles.profileInfo}>
          {t('customerApp.totalOrders')}: {customer?.total_orders}
        </Text>
        <Text style={styles.profileInfo}>
          {t('customerApp.rating')}: ⭐ {customer?.rating.toFixed(1)}
        </Text>
      </View>

      <TouchableOpacity style={styles.logoutButton}>
        <Ionicons name="log-out-outline" size={20} color="#ef4444" />
        <Text style={styles.logoutText}>{t('customerApp.logout')}</Text>
      </TouchableOpacity>
    </ScrollView>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('customerApp.title')}</Text>
        <TouchableOpacity style={styles.notificationButton}>
          <Ionicons name="notifications-outline" size={24} color="#374151" />
        </TouchableOpacity>
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabNavigation}>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'home' && styles.activeTab]}
          onPress={() => setActiveTab('home')}
        >
          <Ionicons
            name="home-outline"
            size={20}
            color={activeTab === 'home' ? '#3b82f6' : '#6b7280'}
          />
          <Text style={[
            styles.tabText,
            activeTab === 'home' && styles.activeTabText
          ]}>
            {t('customerApp.home')}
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
            {t('customerApp.orders')}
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
            {t('customerApp.profile')}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Tab Content */}
      <View style={styles.tabContainer}>
        {activeTab === 'home' && renderHome()}
        {activeTab === 'orders' && renderOrders()}
        {activeTab === 'profile' && renderProfile()}
      </View>

      {/* Order Modal */}
      <Modal
        visible={isOrderModalOpen}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setIsOrderModalOpen(false)}>
              <Text style={styles.cancelText}>{t('customerApp.cancel')}</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>{t('customerApp.createOrder')}</Text>
            <TouchableOpacity onPress={createOrder}>
              <Text style={styles.saveText}>{t('customerApp.create')}</Text>
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.modalContent}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>{t('customerApp.pickupLocation')}</Text>
              <TextInput
                style={styles.textInput}
                value={orderForm.pickup_address}
                onChangeText={(text) => setOrderForm(prev => ({ ...prev, pickup_address: text }))}
                placeholder={t('customerApp.enterPickupLocation')}
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>{t('customerApp.destination')}</Text>
              <TextInput
                style={styles.textInput}
                value={orderForm.destination_address}
                onChangeText={(text) => setOrderForm(prev => ({ ...prev, destination_address: text }))}
                placeholder={t('customerApp.enterDestination')}
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>{t('customerApp.vehicleType')}</Text>
              <View style={styles.vehicleTypeContainer}>
                <TouchableOpacity
                  style={[
                    styles.vehicleTypeButton,
                    orderForm.vehicle_type === 'motor' && styles.vehicleTypeButtonActive
                  ]}
                  onPress={() => setOrderForm(prev => ({ ...prev, vehicle_type: 'motor' }))}
                >
                  <Text style={styles.vehicleTypeText}>🏍️ Motor</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.vehicleTypeButton,
                    orderForm.vehicle_type === 'mobil' && styles.vehicleTypeButtonActive
                  ]}
                  onPress={() => setOrderForm(prev => ({ ...prev, vehicle_type: 'mobil' }))}
                >
                  <Text style={styles.vehicleTypeText}>🚗 Mobil</Text>
                </TouchableOpacity>
              </View>
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>{t('customerApp.notes')}</Text>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                value={orderForm.notes}
                onChangeText={(text) => setOrderForm(prev => ({ ...prev, notes: text }))}
                placeholder={t('customerApp.enterNotes')}
                multiline
                numberOfLines={3}
              />
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>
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
  quickOrderButton: {
    backgroundColor: '#3b82f6',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  quickOrderText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginLeft: 8,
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
  orderStatus: {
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
  orderTime: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 2,
  },
  driverInfo: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  driverName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  driverVehicle: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  driverRating: {
    fontSize: 14,
    color: '#f59e0b',
    marginTop: 2,
  },
  orderActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 12,
  },
  actionButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginLeft: 8,
  },
  cancelButton: {
    backgroundColor: '#ef4444',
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
  orderDistance: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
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
  modalContainer: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  cancelText: {
    fontSize: 16,
    color: '#6b7280',
  },
  saveText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#3b82f6',
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#d1d5db',
    fontSize: 16,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  vehicleTypeContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  vehicleTypeButton: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#d1d5db',
    alignItems: 'center',
  },
  vehicleTypeButtonActive: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },
  vehicleTypeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
});

export default CustomerDashboard;
