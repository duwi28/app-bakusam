const express = require('express');
const router = express.Router();
const supabase = require('../config/database');
const { authenticateToken, authorizeRole } = require('../middleware/auth');
const { successResponse, errorResponse } = require('../utils/helpers');

// Get all merchants with pagination and filters
const getAllMerchants = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, category, search, location } = req.query;
    const offset = (page - 1) * limit;

    let query = supabase
      .from('merchants')
      .select(`
        id,
        business_name,
        business_type,
        business_description,
        business_logo,
        business_address,
        business_latitude,
        business_longitude,
        business_phone,
        delivery_radius,
        delivery_fee,
        minimum_order,
        status,
        verification_status,
        is_active,
        rating,
        total_orders,
        total_revenue,
        joined_at,
        users!inner(
          full_name,
          email,
          phone,
          avatar_url
        )
      `)
      .range(offset, offset + limit - 1)
      .order('joined_at', { ascending: false });

    // Apply filters
    if (status) {
      query = query.eq('status', status);
    }

    if (category) {
      query = query.eq('business_type', category);
    }

    if (search) {
      query = query.or(`business_name.ilike.%${search}%,business_description.ilike.%${search}%`);
    }

    if (location) {
      // For location-based search, you would implement geospatial queries
      // This is a simplified version
      query = query.ilike('business_address', `%${location}%`);
    }

    const { data: merchants, error, count } = await query;

    if (error) {
      console.error('Error fetching merchants:', error);
      return errorResponse(res, 'Failed to fetch merchants', 500);
    }

    // Get merchant categories
    const merchantIds = merchants.map(merchant => merchant.id);
    const { data: merchantCategories } = await supabase
      .from('merchant_products')
      .select('merchant_id, merchant_categories!inner(name)')
      .in('merchant_id', merchantIds)
      .eq('is_available', true);

    // Group categories by merchant
    const categoriesByMerchant = {};
    merchantCategories.forEach(item => {
      if (!categoriesByMerchant[item.merchant_id]) {
        categoriesByMerchant[item.merchant_id] = new Set();
      }
      categoriesByMerchant[item.merchant_id].add(item.merchant_categories.name);
    });

    // Add categories to merchants
    const merchantsWithCategories = merchants.map(merchant => ({
      ...merchant,
      categories: Array.from(categoriesByMerchant[merchant.id] || [])
    }));

    successResponse(res, 'Merchants fetched successfully', {
      merchants: merchantsWithCategories,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count,
        pages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    console.error('getAllMerchants error:', error);
    errorResponse(res, 'Internal server error', 500);
  }
};

// Get merchant by ID
const getMerchantById = async (req, res) => {
  try {
    const { id } = req.params;

    const { data: merchant, error } = await supabase
      .from('merchants')
      .select(`
        *,
        users!inner(
          full_name,
          email,
          phone,
          avatar_url,
          is_verified
        )
      `)
      .eq('id', id)
      .single();

    if (error) {
      console.error('Error fetching merchant:', error);
      return errorResponse(res, 'Merchant not found', 404);
    }

    // Get merchant's products
    const { data: products } = await supabase
      .from('merchant_products')
      .select(`
        id,
        name,
        description,
        price,
        image_url,
        is_available,
        preparation_time,
        is_popular,
        rating,
        order_count
      `)
      .eq('merchant_id', id)
      .eq('is_available', true)
      .limit(20);

    // Get merchant's recent orders
    const { data: recentOrders } = await supabase
      .from('merchant_orders')
      .select(`
        id,
        order_number,
        status,
        total_amount,
        created_at,
        customers!inner(
          users!inner(full_name)
        )
      `)
      .eq('merchant_id', id)
      .order('created_at', { ascending: false })
      .limit(10);

    // Get merchant's reviews
    const { data: reviews } = await supabase
      .from('merchant_reviews')
      .select(`
        id,
        rating,
        comment,
        food_quality,
        service_quality,
        delivery_speed,
        created_at,
        customers!inner(
          users!inner(full_name)
        )
      `)
      .eq('merchant_id', id)
      .order('created_at', { ascending: false })
      .limit(10);

    // Get merchant settings
    const { data: settings } = await supabase
      .from('merchant_settings')
      .select('*')
      .eq('merchant_id', id)
      .single();

    successResponse(res, 'Merchant details fetched successfully', {
      merchant,
      products,
      recentOrders,
      reviews,
      settings
    });
  } catch (error) {
    console.error('getMerchantById error:', error);
    errorResponse(res, 'Internal server error', 500);
  }
};

// Update merchant status
const updateMerchantStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, verification_status, reason } = req.body;

    const { data, error } = await supabase
      .from('merchants')
      .update({
        status,
        verification_status,
        updated_at: new Date().toISOString()
      })
      .eq('id', id);

    if (error) {
      console.error('Error updating merchant status:', error);
      return errorResponse(res, 'Failed to update merchant status', 500);
    }

    // Send notification to merchant
    const { data: merchant } = await supabase
      .from('merchants')
      .select('users!inner(email, full_name)')
      .eq('id', id)
      .single();

    // TODO: Send email notification to merchant
    console.log(`Merchant ${merchant.users.full_name} status updated to ${status}`);

    successResponse(res, 'Merchant status updated successfully', { id, status, verification_status });
  } catch (error) {
    console.error('updateMerchantStatus error:', error);
    errorResponse(res, 'Internal server error', 500);
  }
};

// Get merchant statistics
const getMerchantStatistics = async (req, res) => {
  try {
    const { data: totalMerchants, error: totalError } = await supabase
      .from('merchants')
      .select('id', { count: 'exact' });

    const { data: activeMerchants, error: activeError } = await supabase
      .from('merchants')
      .select('id', { count: 'exact' })
      .eq('status', 'approved')
      .eq('is_active', true);

    const { data: pendingMerchants, error: pendingError } = await supabase
      .from('merchants')
      .select('id', { count: 'exact' })
      .eq('status', 'pending');

    const { data: suspendedMerchants, error: suspendedError } = await supabase
      .from('merchants')
      .select('id', { count: 'exact' })
      .eq('status', 'suspended');

    // Get business type distribution
    const { data: businessTypeStats } = await supabase
      .from('merchants')
      .select('business_type')
      .eq('status', 'approved');

    const businessTypeDistribution = {};
    businessTypeStats.forEach(item => {
      businessTypeDistribution[item.business_type] = (businessTypeDistribution[item.business_type] || 0) + 1;
    });

    const businessTypeStatsFormatted = Object.keys(businessTypeDistribution).map(type => ({
      type,
      count: businessTypeDistribution[type]
    }));

    if (totalError || activeError || pendingError || suspendedError) {
      console.error('Error fetching merchant statistics:', totalError || activeError || pendingError || suspendedError);
      return errorResponse(res, 'Failed to fetch statistics', 500);
    }

    const stats = {
      totalMerchants: totalMerchants.length,
      activeMerchants: activeMerchants.length,
      pendingMerchants: pendingMerchants.length,
      suspendedMerchants: suspendedMerchants.length,
      businessTypeDistribution: businessTypeStatsFormatted
    };

    successResponse(res, 'Merchant statistics fetched successfully', stats);
  } catch (error) {
    console.error('getMerchantStatistics error:', error);
    errorResponse(res, 'Internal server error', 500);
  }
};

// Get merchant orders
const getMerchantOrders = async (req, res) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 10, status, date_from, date_to } = req.query;
    const offset = (page - 1) * limit;

    let query = supabase
      .from('merchant_orders')
      .select(`
        id,
        order_number,
        status,
        payment_status,
        total_amount,
        delivery_fee,
        created_at,
        customers!inner(
          users!inner(full_name, phone)
        ),
        drivers!inner(
          users!inner(full_name, phone)
        )
      `)
      .eq('merchant_id', id)
      .range(offset, offset + limit - 1)
      .order('created_at', { ascending: false });

    if (status) {
      query = query.eq('status', status);
    }

    if (date_from) {
      query = query.gte('created_at', date_from);
    }

    if (date_to) {
      query = query.lte('created_at', date_to);
    }

    const { data: orders, error, count } = await query;

    if (error) {
      console.error('Error fetching merchant orders:', error);
      return errorResponse(res, 'Failed to fetch orders', 500);
    }

    successResponse(res, 'Orders fetched successfully', {
      orders,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count,
        pages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    console.error('getMerchantOrders error:', error);
    errorResponse(res, 'Internal server error', 500);
  }
};

// Get merchant products
const getMerchantProducts = async (req, res) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 10, available, popular } = req.query;
    const offset = (page - 1) * limit;

    let query = supabase
      .from('merchant_products')
      .select(`
        id,
        name,
        description,
        price,
        image_url,
        is_available,
        preparation_time,
        is_popular,
        rating,
        order_count,
        created_at
      `)
      .eq('merchant_id', id)
      .range(offset, offset + limit - 1)
      .order('created_at', { ascending: false });

    if (available !== undefined) {
      query = query.eq('is_available', available === 'true');
    }

    if (popular === 'true') {
      query = query.eq('is_popular', true);
    }

    const { data: products, error, count } = await query;

    if (error) {
      console.error('Error fetching merchant products:', error);
      return errorResponse(res, 'Failed to fetch products', 500);
    }

    successResponse(res, 'Products fetched successfully', {
      products,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count,
        pages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    console.error('getMerchantProducts error:', error);
    errorResponse(res, 'Internal server error', 500);
  }
};

// Create new merchant
const createMerchant = async (req, res) => {
  try {
    const {
      user_id,
      business_name,
      business_type,
      business_description,
      business_address,
      business_latitude,
      business_longitude,
      business_phone,
      business_email,
      delivery_radius,
      delivery_fee,
      minimum_order,
      operating_hours
    } = req.body;

    const { data: merchant, error } = await supabase
      .from('merchants')
      .insert({
        user_id,
        business_name,
        business_type,
        business_description,
        business_address,
        business_latitude,
        business_longitude,
        business_phone,
        business_email,
        delivery_radius,
        delivery_fee,
        minimum_order,
        operating_hours
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating merchant:', error);
      return errorResponse(res, 'Failed to create merchant', 500);
    }

    // Create default merchant settings
    await supabase
      .from('merchant_settings')
      .insert({
        merchant_id: merchant.id,
        auto_accept_orders: false,
        max_preparation_time: 30,
        delivery_radius: delivery_radius || 5,
        minimum_order_amount: minimum_order || 0,
        delivery_fee: delivery_fee || 0,
        is_accepting_orders: true
      });

    successResponse(res, 'Merchant created successfully', merchant);
  } catch (error) {
    console.error('createMerchant error:', error);
    errorResponse(res, 'Internal server error', 500);
  }
};

// Update merchant
const updateMerchant = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const { data: merchant, error } = await supabase
      .from('merchants')
      .update({
        ...updateData,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error updating merchant:', error);
      return errorResponse(res, 'Failed to update merchant', 500);
    }

    successResponse(res, 'Merchant updated successfully', merchant);
  } catch (error) {
    console.error('updateMerchant error:', error);
    errorResponse(res, 'Internal server error', 500);
  }
};

// Routes
router.get('/', authenticateToken, authorizeRole(['admin']), getAllMerchants);
router.get('/statistics', authenticateToken, authorizeRole(['admin']), getMerchantStatistics);
router.get('/:id', authenticateToken, authorizeRole(['admin']), getMerchantById);
router.put('/:id/status', authenticateToken, authorizeRole(['admin']), updateMerchantStatus);
router.get('/:id/orders', authenticateToken, authorizeRole(['admin']), getMerchantOrders);
router.get('/:id/products', authenticateToken, authorizeRole(['admin']), getMerchantProducts);
router.post('/', authenticateToken, authorizeRole(['merchant', 'admin']), createMerchant);
router.put('/:id', authenticateToken, authorizeRole(['merchant', 'admin']), updateMerchant);

module.exports = router;
