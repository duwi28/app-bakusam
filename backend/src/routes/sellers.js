const express = require('express');
const router = express.Router();
const supabase = require('../config/database');
const { authenticateToken, authorizeRole } = require('../middleware/auth');
const { successResponse, errorResponse } = require('../utils/helpers');

// Get all sellers with pagination and filters
const getAllSellers = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, category, search } = req.query;
    const offset = (page - 1) * limit;

    let query = supabase
      .from('sellers')
      .select(`
        id,
        store_name,
        store_description,
        store_logo,
        status,
        verification_status,
        rating,
        total_orders,
        total_revenue,
        created_at,
        users!inner(
          full_name,
          email,
          phone,
          avatar_url
        )
      `)
      .range(offset, offset + limit - 1)
      .order('created_at', { ascending: false });

    // Apply filters
    if (status) {
      query = query.eq('status', status);
    }

    if (search) {
      query = query.or(`store_name.ilike.%${search}%,users.full_name.ilike.%${search}%`);
    }

    const { data: sellers, error, count } = await query;

    if (error) {
      console.error('Error fetching sellers:', error);
      return errorResponse(res, 'Failed to fetch sellers', 500);
    }

    // Get seller categories
    const sellerIds = sellers.map(seller => seller.id);
    const { data: sellerCategories } = await supabase
      .from('products')
      .select('seller_id, categories!inner(name)')
      .in('seller_id', sellerIds)
      .eq('is_active', true);

    // Group categories by seller
    const categoriesBySeller = {};
    sellerCategories.forEach(item => {
      if (!categoriesBySeller[item.seller_id]) {
        categoriesBySeller[item.seller_id] = new Set();
      }
      categoriesBySeller[item.seller_id].add(item.categories.name);
    });

    // Add categories to sellers
    const sellersWithCategories = sellers.map(seller => ({
      ...seller,
      categories: Array.from(categoriesBySeller[seller.id] || [])
    }));

    successResponse(res, 'Sellers fetched successfully', {
      sellers: sellersWithCategories,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count,
        pages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    console.error('getAllSellers error:', error);
    errorResponse(res, 'Internal server error', 500);
  }
};

// Get seller by ID
const getSellerById = async (req, res) => {
  try {
    const { id } = req.params;

    const { data: seller, error } = await supabase
      .from('sellers')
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
      console.error('Error fetching seller:', error);
      return errorResponse(res, 'Seller not found', 404);
    }

    // Get seller's products
    const { data: products } = await supabase
      .from('products')
      .select(`
        id,
        name,
        price,
        stock_quantity,
        is_active,
        rating,
        review_count,
        categories!inner(name)
      `)
      .eq('seller_id', id)
      .eq('is_active', true)
      .limit(10);

    // Get seller's recent orders
    const { data: recentOrders } = await supabase
      .from('orders')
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
      .eq('seller_id', id)
      .order('created_at', { ascending: false })
      .limit(5);

    // Get seller's reviews
    const { data: reviews } = await supabase
      .from('reviews')
      .select(`
        id,
        rating,
        comment,
        created_at,
        customers!inner(
          users!inner(full_name)
        )
      `)
      .eq('seller_id', id)
      .eq('is_public', true)
      .order('created_at', { ascending: false })
      .limit(5);

    successResponse(res, 'Seller details fetched successfully', {
      seller,
      products,
      recentOrders,
      reviews
    });
  } catch (error) {
    console.error('getSellerById error:', error);
    errorResponse(res, 'Internal server error', 500);
  }
};

// Update seller status
const updateSellerStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, verification_status, reason } = req.body;

    const { data, error } = await supabase
      .from('sellers')
      .update({
        status,
        verification_status,
        updated_at: new Date().toISOString()
      })
      .eq('id', id);

    if (error) {
      console.error('Error updating seller status:', error);
      return errorResponse(res, 'Failed to update seller status', 500);
    }

    // Send notification to seller
    const { data: seller } = await supabase
      .from('sellers')
      .select('users!inner(email, full_name)')
      .eq('id', id)
      .single();

    // TODO: Send email notification to seller
    console.log(`Seller ${seller.users.full_name} status updated to ${status}`);

    successResponse(res, 'Seller status updated successfully', { id, status, verification_status });
  } catch (error) {
    console.error('updateSellerStatus error:', error);
    errorResponse(res, 'Internal server error', 500);
  }
};

// Get seller statistics
const getSellerStatistics = async (req, res) => {
  try {
    const { data: totalSellers, error: totalError } = await supabase
      .from('sellers')
      .select('id', { count: 'exact' });

    const { data: activeSellers, error: activeError } = await supabase
      .from('sellers')
      .select('id', { count: 'exact' })
      .eq('status', 'approved');

    const { data: pendingSellers, error: pendingError } = await supabase
      .from('sellers')
      .select('id', { count: 'exact' })
      .eq('status', 'pending');

    const { data: suspendedSellers, error: suspendedError } = await supabase
      .from('sellers')
      .select('id', { count: 'exact' })
      .eq('status', 'suspended');

    // Get category distribution
    const { data: categoryStats } = await supabase
      .from('products')
      .select(`
        categories!inner(name),
        seller_id
      `)
      .eq('is_active', true);

    const categoryDistribution = {};
    categoryStats.forEach(item => {
      const categoryName = item.categories.name;
      if (!categoryDistribution[categoryName]) {
        categoryDistribution[categoryName] = new Set();
      }
      categoryDistribution[categoryName].add(item.seller_id);
    });

    const categoryStatsFormatted = Object.keys(categoryDistribution).map(category => ({
      category,
      sellerCount: categoryDistribution[category].size
    }));

    if (totalError || activeError || pendingError || suspendedError) {
      console.error('Error fetching seller statistics:', totalError || activeError || pendingError || suspendedError);
      return errorResponse(res, 'Failed to fetch statistics', 500);
    }

    const stats = {
      totalSellers: totalSellers.length,
      activeSellers: activeSellers.length,
      pendingSellers: pendingSellers.length,
      suspendedSellers: suspendedSellers.length,
      categoryDistribution: categoryStatsFormatted
    };

    successResponse(res, 'Seller statistics fetched successfully', stats);
  } catch (error) {
    console.error('getSellerStatistics error:', error);
    errorResponse(res, 'Internal server error', 500);
  }
};

// Get seller products
const getSellerProducts = async (req, res) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 10, category, status, search } = req.query;
    const offset = (page - 1) * limit;

    let query = supabase
      .from('products')
      .select(`
        id,
        name,
        slug,
        price,
        compare_price,
        stock_quantity,
        images,
        is_active,
        is_featured,
        rating,
        review_count,
        view_count,
        created_at,
        categories!inner(name, slug)
      `)
      .eq('seller_id', id)
      .range(offset, offset + limit - 1)
      .order('created_at', { ascending: false });

    if (category) {
      query = query.eq('categories.slug', category);
    }

    if (status) {
      query = query.eq('is_active', status === 'active');
    }

    if (search) {
      query = query.ilike('name', `%${search}%`);
    }

    const { data: products, error, count } = await query;

    if (error) {
      console.error('Error fetching seller products:', error);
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
    console.error('getSellerProducts error:', error);
    errorResponse(res, 'Internal server error', 500);
  }
};

// Get seller orders
const getSellerOrders = async (req, res) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 10, status, date_from, date_to } = req.query;
    const offset = (page - 1) * limit;

    let query = supabase
      .from('orders')
      .select(`
        id,
        order_number,
        status,
        payment_status,
        total_amount,
        created_at,
        customers!inner(
          users!inner(full_name, phone)
        )
      `)
      .eq('seller_id', id)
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
      console.error('Error fetching seller orders:', error);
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
    console.error('getSellerOrders error:', error);
    errorResponse(res, 'Internal server error', 500);
  }
};

// Routes
router.get('/', authenticateToken, authorizeRole(['admin']), getAllSellers);
router.get('/statistics', authenticateToken, authorizeRole(['admin']), getSellerStatistics);
router.get('/:id', authenticateToken, authorizeRole(['admin']), getSellerById);
router.put('/:id/status', authenticateToken, authorizeRole(['admin']), updateSellerStatus);
router.get('/:id/products', authenticateToken, authorizeRole(['admin']), getSellerProducts);
router.get('/:id/orders', authenticateToken, authorizeRole(['admin']), getSellerOrders);

module.exports = router;
