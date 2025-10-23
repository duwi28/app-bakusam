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
  Dimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

const { width } = Dimensions.get('window');

interface Merchant {
  id: string;
  business_name: string;
  business_type: string;
  business_description: string;
  business_logo?: string;
  business_address: string;
  business_phone: string;
  delivery_radius: number;
  delivery_fee: number;
  minimum_order: number;
  status: string;
  verification_status: string;
  is_active: boolean;
  rating: number;
  total_orders: number;
  total_revenue: number;
  operating_hours: any;
}

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url?: string;
  is_available: boolean;
  preparation_time: number;
  is_popular: boolean;
  rating: number;
  order_count: number;
}

interface Order {
  id: string;
  order_number: string;
  status: string;
  payment_status: string;
  total_amount: number;
  delivery_fee: number;
  customer_notes?: string;
  created_at: string;
  customers: {
    users: {
      full_name: string;
      phone: string;
    };
  };
  order_items: Array<{
    product_name: string;
    quantity: number;
    unit_price: number;
    total_price: number;
  }>;
}

const MerchantDashboard: React.FC = () => {
  const { t } = useTranslation();
  const [merchant, setMerchant] = useState<Merchant | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'products' | 'orders' | 'settings'>('dashboard');
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    price: '',
    preparation_time: '15'
  });

  // Fetch merchant data
  const fetchMerchantData = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await fetch('/api/merchants/profile', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setMerchant(data.data);
      }
    } catch (error) {
      console.error('Error fetching merchant data:', error);
    }
  };

  // Fetch products
  const fetchProducts = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await fetch('/api/merchants/products', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setProducts(data.data.products);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  // Fetch orders
  const fetchOrders = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await fetch('/api/merchants/orders', {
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

  // Load all data
  const loadData = async () => {
    setLoading(true);
    await Promise.all([
      fetchMerchantData(),
      fetchProducts(),
      fetchOrders()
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

  // Update order status
  const updateOrderStatus = async (orderId: string, status: string) => {
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await fetch(`/api/merchants/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });

      if (response.ok) {
        fetchOrders();
        Alert.alert(t('merchantApp.success'), t('merchantApp.orderStatusUpdated'));
      }
    } catch (error) {
      console.error('Error updating order status:', error);
      Alert.alert(t('merchantApp.error'), t('merchantApp.failedToUpdateOrder'));
    }
  };

  // Add new product
  const addProduct = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await fetch('/api/merchants/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...newProduct,
          price: parseFloat(newProduct.price),
          preparation_time: parseInt(newProduct.preparation_time)
        })
      });

      if (response.ok) {
        fetchProducts();
        setIsProductModalOpen(false);
        setNewProduct({ name: '', description: '', price: '', preparation_time: '15' });
        Alert.alert(t('merchantApp.success'), t('merchantApp.productAdded'));
      }
    } catch (error) {
      console.error('Error adding product:', error);
      Alert.alert(t('merchantApp.error'), t('merchantApp.failedToAddProduct'));
    }
  };

  // Toggle product availability
  const toggleProductAvailability = async (productId: string, isAvailable: boolean) => {
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await fetch(`/api/merchants/products/${productId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ is_available: !isAvailable })
      });

      if (response.ok) {
        fetchProducts();
      }
    } catch (error) {
      console.error('Error updating product:', error);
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
      case 'preparing': return '#3b82f6';
      case 'ready': return '#8b5cf6';
      case 'picked_up': return '#06b6d4';
      case 'delivered': return '#10b981';
      case 'cancelled': return '#ef4444';
      default: return '#6b7280';
    }
  };

  // Dashboard Tab
  const renderDashboard = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      {/* Business Status Card */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>{t('merchantApp.businessStatus')}</Text>
          <View style={[
            styles.statusBadge,
            { backgroundColor: merchant?.is_active ? '#10b981' : '#ef4444' }
          ]}>
            <Text style={styles.statusText}>
              {merchant?.is_active ? t('merchantApp.active') : t('merchantApp.inactive')}
            </Text>
          </View>
        </View>
        <Text style={styles.businessName}>{merchant?.business_name}</Text>
        <Text style={styles.businessType}>{merchant?.business_type}</Text>
        <Text style={styles.businessAddress}>{merchant?.business_address}</Text>
      </View>

      {/* Statistics Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Ionicons name="star" size={24} color="#f59e0b" />
          <Text style={styles.statValue}>{merchant?.rating.toFixed(1)}</Text>
          <Text style={styles.statLabel}>{t('merchantApp.rating')}</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="receipt" size={24} color="#3b82f6" />
          <Text style={styles.statValue}>{merchant?.total_orders}</Text>
          <Text style={styles.statLabel}>{t('merchantApp.totalOrders')}</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="cash" size={24} color="#10b981" />
          <Text style={styles.statValue}>{formatCurrency(merchant?.total_revenue || 0)}</Text>
          <Text style={styles.statLabel}>{t('merchantApp.totalRevenue')}</Text>
        </View>
      </View>

      {/* Recent Orders */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>{t('merchantApp.recentOrders')}</Text>
          <TouchableOpacity onPress={() => setActiveTab('orders')}>
            <Text style={styles.seeAllText}>{t('merchantApp.seeAll')}</Text>
          </TouchableOpacity>
        </View>
        {orders.slice(0, 3).map((order) => (
          <View key={order.id} style={styles.orderItem}>
            <View style={styles.orderInfo}>
              <Text style={styles.orderNumber}>#{order.order_number}</Text>
              <Text style={styles.customerName}>{order.customers.users.full_name}</Text>
              <Text style={styles.orderTime}>{formatDate(order.created_at)}</Text>
            </View>
            <View style={styles.orderDetails}>
              <Text style={styles.orderAmount}>{formatCurrency(order.total_amount)}</Text>
              <View style={[
                styles.orderStatus,
                { backgroundColor: getStatusColor(order.status) }
              ]}>
                <Text style={styles.orderStatusText}>{order.status}</Text>
              </View>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );

  // Products Tab
  const renderProducts = () => (
    <View style={styles.tabContent}>
      <View style={styles.tabHeader}>
        <Text style={styles.tabTitle}>{t('merchantApp.products')}</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setIsProductModalOpen(true)}
        >
          <Ionicons name="add" size={20} color="#fff" />
        </TouchableOpacity>
      </View>
      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.productCard}>
            <Image
              source={{ uri: item.image_url || 'https://via.placeholder.com/80' }}
              style={styles.productImage}
            />
            <View style={styles.productInfo}>
              <Text style={styles.productName}>{item.name}</Text>
              <Text style={styles.productDescription} numberOfLines={2}>
                {item.description}
              </Text>
              <Text style={styles.productPrice}>{formatCurrency(item.price)}</Text>
              <Text style={styles.productTime}>
                {t('merchantApp.preparationTime')}: {item.preparation_time} {t('merchantApp.minutes')}
              </Text>
            </View>
            <View style={styles.productActions}>
              <Switch
                value={item.is_available}
                onValueChange={() => toggleProductAvailability(item.id, item.is_available)}
                trackColor={{ false: '#d1d5db', true: '#10b981' }}
                thumbColor={item.is_available ? '#fff' : '#f3f4f6'}
              />
            </View>
          </View>
        )}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );

  // Orders Tab
  const renderOrders = () => (
    <View style={styles.tabContent}>
      <Text style={styles.tabTitle}>{t('merchantApp.orders')}</Text>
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
            <Text style={styles.customerName}>{item.customers.users.full_name}</Text>
            <Text style={styles.customerPhone}>{item.customers.users.phone}</Text>
            <Text style={styles.orderTime}>{formatDate(item.created_at)}</Text>
            {item.customer_notes && (
              <Text style={styles.orderNotes}>{t('merchantApp.notes')}: {item.customer_notes}</Text>
            )}
            <View style={styles.orderItems}>
              {item.order_items.map((orderItem, index) => (
                <Text key={index} style={styles.orderItemText}>
                  {orderItem.quantity}x {orderItem.product_name} - {formatCurrency(orderItem.total_price)}
                </Text>
              ))}
            </View>
            <Text style={styles.orderTotal}>{t('merchantApp.total')}: {formatCurrency(item.total_amount)}</Text>
            <View style={styles.orderActions}>
              {item.status === 'pending' && (
                <TouchableOpacity
                  style={[styles.actionButton, styles.acceptButton]}
                  onPress={() => updateOrderStatus(item.id, 'accepted')}
                >
                  <Text style={styles.actionButtonText}>{t('merchantApp.accept')}</Text>
                </TouchableOpacity>
              )}
              {item.status === 'accepted' && (
                <TouchableOpacity
                  style={[styles.actionButton, styles.prepareButton]}
                  onPress={() => updateOrderStatus(item.id, 'preparing')}
                >
                  <Text style={styles.actionButtonText}>{t('merchantApp.startPreparing')}</Text>
                </TouchableOpacity>
              )}
              {item.status === 'preparing' && (
                <TouchableOpacity
                  style={[styles.actionButton, styles.readyButton]}
                  onPress={() => updateOrderStatus(item.id, 'ready')}
                >
                  <Text style={styles.actionButtonText}>{t('merchantApp.markReady')}</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );

  // Settings Tab
  const renderSettings = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      <Text style={styles.tabTitle}>{t('merchantApp.settings')}</Text>
      
      <View style={styles.card}>
        <Text style={styles.cardTitle}>{t('merchantApp.businessInfo')}</Text>
        <View style={styles.settingItem}>
          <Text style={styles.settingLabel}>{t('merchantApp.businessName')}</Text>
          <Text style={styles.settingValue}>{merchant?.business_name}</Text>
        </View>
        <View style={styles.settingItem}>
          <Text style={styles.settingLabel}>{t('merchantApp.businessType')}</Text>
          <Text style={styles.settingValue}>{merchant?.business_type}</Text>
        </View>
        <View style={styles.settingItem}>
          <Text style={styles.settingLabel}>{t('merchantApp.businessAddress')}</Text>
          <Text style={styles.settingValue}>{merchant?.business_address}</Text>
        </View>
        <View style={styles.settingItem}>
          <Text style={styles.settingLabel}>{t('merchantApp.businessPhone')}</Text>
          <Text style={styles.settingValue}>{merchant?.business_phone}</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>{t('merchantApp.deliverySettings')}</Text>
        <View style={styles.settingItem}>
          <Text style={styles.settingLabel}>{t('merchantApp.deliveryRadius')}</Text>
          <Text style={styles.settingValue}>{merchant?.delivery_radius} km</Text>
        </View>
        <View style={styles.settingItem}>
          <Text style={styles.settingLabel}>{t('merchantApp.deliveryFee')}</Text>
          <Text style={styles.settingValue}>{formatCurrency(merchant?.delivery_fee || 0)}</Text>
        </View>
        <View style={styles.settingItem}>
          <Text style={styles.settingLabel}>{t('merchantApp.minimumOrder')}</Text>
          <Text style={styles.settingValue}>{formatCurrency(merchant?.minimum_order || 0)}</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.logoutButton}>
        <Ionicons name="log-out-outline" size={20} color="#ef4444" />
        <Text style={styles.logoutText}>{t('merchantApp.logout')}</Text>
      </TouchableOpacity>
    </ScrollView>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('merchantApp.title')}</Text>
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
            {t('merchantApp.dashboard')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'products' && styles.activeTab]}
          onPress={() => setActiveTab('products')}
        >
          <Ionicons
            name="restaurant-outline"
            size={20}
            color={activeTab === 'products' ? '#3b82f6' : '#6b7280'}
          />
          <Text style={[
            styles.tabText,
            activeTab === 'products' && styles.activeTabText
          ]}>
            {t('merchantApp.products')}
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
            {t('merchantApp.orders')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'settings' && styles.activeTab]}
          onPress={() => setActiveTab('settings')}
        >
          <Ionicons
            name="settings-outline"
            size={20}
            color={activeTab === 'settings' ? '#3b82f6' : '#6b7280'}
          />
          <Text style={[
            styles.tabText,
            activeTab === 'settings' && styles.activeTabText
          ]}>
            {t('merchantApp.settings')}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Tab Content */}
      <View style={styles.tabContainer}>
        {activeTab === 'dashboard' && renderDashboard()}
        {activeTab === 'products' && renderProducts()}
        {activeTab === 'orders' && renderOrders()}
        {activeTab === 'settings' && renderSettings()}
      </View>

      {/* Add Product Modal */}
      <Modal
        visible={isProductModalOpen}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setIsProductModalOpen(false)}>
              <Text style={styles.cancelText}>{t('merchantApp.cancel')}</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>{t('merchantApp.addProduct')}</Text>
            <TouchableOpacity onPress={addProduct}>
              <Text style={styles.saveText}>{t('merchantApp.save')}</Text>
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.modalContent}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>{t('merchantApp.productName')}</Text>
              <TextInput
                style={styles.textInput}
                value={newProduct.name}
                onChangeText={(text) => setNewProduct(prev => ({ ...prev, name: text }))}
                placeholder={t('merchantApp.enterProductName')}
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>{t('merchantApp.productDescription')}</Text>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                value={newProduct.description}
                onChangeText={(text) => setNewProduct(prev => ({ ...prev, description: text }))}
                placeholder={t('merchantApp.enterProductDescription')}
                multiline
                numberOfLines={3}
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>{t('merchantApp.productPrice')}</Text>
              <TextInput
                style={styles.textInput}
                value={newProduct.price}
                onChangeText={(text) => setNewProduct(prev => ({ ...prev, price: text }))}
                placeholder={t('merchantApp.enterProductPrice')}
                keyboardType="numeric"
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>{t('merchantApp.preparationTime')}</Text>
              <TextInput
                style={styles.textInput}
                value={newProduct.preparation_time}
                onChangeText={(text) => setNewProduct(prev => ({ ...prev, preparation_time: text }))}
                placeholder={t('merchantApp.enterPreparationTime')}
                keyboardType="numeric"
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
  tabHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  tabTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  addButton: {
    backgroundColor: '#3b82f6',
    borderRadius: 20,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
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
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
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
  businessName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  businessType: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 4,
  },
  businessAddress: {
    fontSize: 14,
    color: '#6b7280',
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
  seeAllText: {
    fontSize: 14,
    color: '#3b82f6',
    fontWeight: '600',
  },
  orderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  orderInfo: {
    flex: 1,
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
  orderDetails: {
    alignItems: 'flex-end',
  },
  orderAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  orderStatus: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 4,
  },
  orderStatusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
  productCard: {
    flexDirection: 'row',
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
  productImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: '#f3f4f6',
  },
  productInfo: {
    flex: 1,
    marginLeft: 12,
  },
  productName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  productDescription: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  productPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#10b981',
    marginTop: 4,
  },
  productTime: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 4,
  },
  productActions: {
    alignItems: 'center',
    justifyContent: 'center',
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
  orderNotes: {
    fontSize: 14,
    color: '#6b7280',
    fontStyle: 'italic',
    marginTop: 8,
  },
  orderItems: {
    marginTop: 8,
  },
  orderItemText: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 2,
  },
  orderTotal: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 8,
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
  acceptButton: {
    backgroundColor: '#10b981',
  },
  prepareButton: {
    backgroundColor: '#3b82f6',
  },
  readyButton: {
    backgroundColor: '#8b5cf6',
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  settingLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  settingValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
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
});

export default MerchantDashboard;
