const express = require('express');
const router = express.Router();
const supabase = require('../config/database');
const { authenticateToken, authorizeRole } = require('../middleware/auth');
const { successResponse, errorResponse } = require('../utils/helpers');

// Get all products with filters
const getAllProducts = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      category, 
      seller_id, 
      status, 
      search, 
      min_price, 
      max_price,
      sort_by = 'created_at',
      sort_order = 'desc'
    } = req.query;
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
        sellers!inner(
          store_name,
          status
        ),
        categories!inner(
          name,
          slug
        )
      `)
      .range(offset, offset + limit - 1)
      .order(sort_by, { ascending: sort_order === 'asc' });

    // Apply filters
    if (category) {
      query = query.eq('categories.slug', category);
    }

    if (seller_id) {
      query = query.eq('seller_id', seller_id);
    }

    if (status) {
      query = query.eq('is_active', status === 'active');
    }

    if (search) {
      query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%`);
    }

    if (min_price) {
      query = query.gte('price', min_price);
    }

    if (max_price) {
      query = query.lte('price', max_price);
    }

    const { data: products, error, count } = await query;

    if (error) {
      console.error('Error fetching products:', error);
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
    console.error('getAllProducts error:', error);
    errorResponse(res, 'Internal server error', 500);
  }
};

// Get product by ID
const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    const { data: product, error } = await supabase
      .from('products')
      .select(`
        *,
        sellers!inner(
          store_name,
          store_description,
          rating,
          total_orders,
          users!inner(
            full_name,
            phone
          )
        ),
        categories!inner(
          name,
          slug,
          description
        )
      `)
      .eq('id', id)
      .single();

    if (error) {
      console.error('Error fetching product:', error);
      return errorResponse(res, 'Product not found', 404);
    }

    // Get product variants
    const { data: variants } = await supabase
      .from('product_variants')
      .select('*')
      .eq('product_id', id)
      .eq('is_active', true);

    // Get product reviews
    const { data: reviews } = await supabase
      .from('reviews')
      .select(`
        id,
        rating,
        title,
        comment,
        images,
        is_verified,
        helpful_count,
        created_at,
        customers!inner(
          users!inner(full_name, avatar_url)
        )
      `)
      .eq('product_id', id)
      .eq('is_public', true)
      .order('created_at', { ascending: false })
      .limit(10);

    // Increment view count
    await supabase
      .from('products')
      .update({ view_count: product.view_count + 1 })
      .eq('id', id);

    successResponse(res, 'Product details fetched successfully', {
      product,
      variants,
      reviews
    });
  } catch (error) {
    console.error('getProductById error:', error);
    errorResponse(res, 'Internal server error', 500);
  }
};

// Create new product
const createProduct = async (req, res) => {
  try {
    const {
      seller_id,
      category_id,
      name,
      description,
      short_description,
      sku,
      price,
      compare_price,
      cost_price,
      stock_quantity,
      weight,
      dimensions,
      images,
      tags,
      is_featured,
      requires_shipping,
      track_inventory
    } = req.body;

    // Generate slug from name
    const slug = name.toLowerCase()
      .replace(/[^a-z0-9 -]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim('-');

    const { data: product, error } = await supabase
      .from('products')
      .insert({
        seller_id,
        category_id,
        name,
        slug,
        description,
        short_description,
        sku,
        price,
        compare_price,
        cost_price,
        stock_quantity,
        weight,
        dimensions,
        images,
        tags,
        is_featured,
        requires_shipping,
        track_inventory
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating product:', error);
      return errorResponse(res, 'Failed to create product', 500);
    }

    successResponse(res, 'Product created successfully', product);
  } catch (error) {
    console.error('createProduct error:', error);
    errorResponse(res, 'Internal server error', 500);
  }
};

// Update product
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // If name is being updated, regenerate slug
    if (updateData.name) {
      updateData.slug = updateData.name.toLowerCase()
        .replace(/[^a-z0-9 -]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim('-');
    }

    const { data: product, error } = await supabase
      .from('products')
      .update({
        ...updateData,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error updating product:', error);
      return errorResponse(res, 'Failed to update product', 500);
    }

    successResponse(res, 'Product updated successfully', product);
  } catch (error) {
    console.error('updateProduct error:', error);
    errorResponse(res, 'Internal server error', 500);
  }
};

// Delete product
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting product:', error);
      return errorResponse(res, 'Failed to delete product', 500);
    }

    successResponse(res, 'Product deleted successfully');
  } catch (error) {
    console.error('deleteProduct error:', error);
    errorResponse(res, 'Internal server error', 500);
  }
};

// Get product statistics
const getProductStatistics = async (req, res) => {
  try {
    const { data: totalProducts, error: totalError } = await supabase
      .from('products')
      .select('id', { count: 'exact' });

    const { data: activeProducts, error: activeError } = await supabase
      .from('products')
      .select('id', { count: 'exact' })
      .eq('is_active', true);

    const { data: featuredProducts, error: featuredError } = await supabase
      .from('products')
      .select('id', { count: 'exact' })
      .eq('is_featured', true);

    const { data: lowStockProducts, error: lowStockError } = await supabase
      .from('products')
      .select('id', { count: 'exact' })
      .eq('is_active', true)
      .lte('stock_quantity', 5);

    // Get category distribution
    const { data: categoryStats } = await supabase
      .from('products')
      .select(`
        categories!inner(name),
        id
      `)
      .eq('is_active', true);

    const categoryDistribution = {};
    categoryStats.forEach(item => {
      const categoryName = item.categories.name;
      categoryDistribution[categoryName] = (categoryDistribution[categoryName] || 0) + 1;
    });

    const categoryStatsFormatted = Object.keys(categoryDistribution).map(category => ({
      category,
      productCount: categoryDistribution[category]
    }));

    if (totalError || activeError || featuredError || lowStockError) {
      console.error('Error fetching product statistics:', totalError || activeError || featuredError || lowStockError);
      return errorResponse(res, 'Failed to fetch statistics', 500);
    }

    const stats = {
      totalProducts: totalProducts.length,
      activeProducts: activeProducts.length,
      featuredProducts: featuredProducts.length,
      lowStockProducts: lowStockProducts.length,
      categoryDistribution: categoryStatsFormatted
    };

    successResponse(res, 'Product statistics fetched successfully', stats);
  } catch (error) {
    console.error('getProductStatistics error:', error);
    errorResponse(res, 'Internal server error', 500);
  }
};

// Get categories
const getCategories = async (req, res) => {
  try {
    const { data: categories, error } = await supabase
      .from('categories')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true });

    if (error) {
      console.error('Error fetching categories:', error);
      return errorResponse(res, 'Failed to fetch categories', 500);
    }

    successResponse(res, 'Categories fetched successfully', categories);
  } catch (error) {
    console.error('getCategories error:', error);
    errorResponse(res, 'Internal server error', 500);
  }
};

// Routes
router.get('/', authenticateToken, getAllProducts);
router.get('/statistics', authenticateToken, authorizeRole(['admin']), getProductStatistics);
router.get('/categories', getCategories);
router.get('/:id', getProductById);
router.post('/', authenticateToken, authorizeRole(['seller', 'admin']), createProduct);
router.put('/:id', authenticateToken, authorizeRole(['seller', 'admin']), updateProduct);
router.delete('/:id', authenticateToken, authorizeRole(['seller', 'admin']), deleteProduct);

module.exports = router;
