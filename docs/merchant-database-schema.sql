-- Merchant Database Schema untuk Bakusam
-- Untuk pemilik warung/toko yang ingin menggunakan layanan delivery

-- Merchants table (pemilik warung/toko)
CREATE TABLE merchants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    business_name VARCHAR(255) NOT NULL,
    business_type VARCHAR(100) NOT NULL, -- 'warung', 'toko', 'restoran', 'cafe', 'minimarket'
    business_description TEXT,
    business_logo TEXT,
    business_address TEXT NOT NULL,
    business_latitude DECIMAL(10, 8),
    business_longitude DECIMAL(11, 8),
    business_phone VARCHAR(20) NOT NULL,
    business_email VARCHAR(255),
    business_license VARCHAR(255), -- SIUP, NIB, dll
    tax_id VARCHAR(255),
    bank_account VARCHAR(255),
    bank_name VARCHAR(100),
    account_holder_name VARCHAR(255),
    operating_hours JSONB, -- {monday: {open: "08:00", close: "22:00"}, ...}
    delivery_radius INTEGER DEFAULT 5, -- km
    delivery_fee DECIMAL(10, 2) DEFAULT 0.00,
    minimum_order DECIMAL(10, 2) DEFAULT 0.00,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'suspended')),
    verification_status VARCHAR(20) DEFAULT 'unverified' CHECK (verification_status IN ('unverified', 'verified', 'rejected')),
    is_active BOOLEAN DEFAULT TRUE,
    rating DECIMAL(3, 2) DEFAULT 0.00,
    total_orders INTEGER DEFAULT 0,
    total_revenue DECIMAL(15, 2) DEFAULT 0.00,
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Merchant categories
CREATE TABLE merchant_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    icon VARCHAR(100),
    image_url TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Merchant products/services
CREATE TABLE merchant_products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    merchant_id UUID REFERENCES merchants(id) ON DELETE CASCADE,
    category_id UUID REFERENCES merchant_categories(id) ON DELETE SET NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    image_url TEXT,
    is_available BOOLEAN DEFAULT TRUE,
    preparation_time INTEGER DEFAULT 15, -- minutes
    is_popular BOOLEAN DEFAULT FALSE,
    rating DECIMAL(3, 2) DEFAULT 0.00,
    order_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Delivery orders from merchants
CREATE TABLE merchant_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_number VARCHAR(50) UNIQUE NOT NULL,
    merchant_id UUID REFERENCES merchants(id) ON DELETE CASCADE,
    customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
    driver_id UUID REFERENCES drivers(id) ON DELETE SET NULL,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'preparing', 'ready', 'picked_up', 'delivered', 'cancelled')),
    payment_status VARCHAR(20) DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')),
    payment_method VARCHAR(50),
    subtotal DECIMAL(10, 2) NOT NULL,
    delivery_fee DECIMAL(10, 2) DEFAULT 0.00,
    service_fee DECIMAL(10, 2) DEFAULT 0.00,
    total_amount DECIMAL(10, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'IDR',
    customer_notes TEXT,
    merchant_notes TEXT,
    delivery_address JSONB NOT NULL,
    estimated_delivery_time INTEGER, -- minutes
    actual_delivery_time INTEGER, -- minutes
    pickup_time TIMESTAMP,
    delivery_time TIMESTAMP,
    cancelled_at TIMESTAMP,
    cancellation_reason TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Order items
CREATE TABLE merchant_order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES merchant_orders(id) ON DELETE CASCADE,
    product_id UUID REFERENCES merchant_products(id) ON DELETE SET NULL,
    product_name VARCHAR(255) NOT NULL,
    quantity INTEGER NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    total_price DECIMAL(10, 2) NOT NULL,
    special_instructions TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Merchant payments
CREATE TABLE merchant_payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES merchant_orders(id) ON DELETE CASCADE,
    merchant_id UUID REFERENCES merchants(id) ON DELETE CASCADE,
    amount DECIMAL(10, 2) NOT NULL,
    commission_rate DECIMAL(5, 2) DEFAULT 10.00, -- percentage
    commission_amount DECIMAL(10, 2) NOT NULL,
    net_amount DECIMAL(10, 2) NOT NULL, -- amount - commission
    payment_method VARCHAR(50),
    payment_status VARCHAR(20) DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed')),
    paid_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Merchant reviews
CREATE TABLE merchant_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES merchant_orders(id) ON DELETE CASCADE,
    merchant_id UUID REFERENCES merchants(id) ON DELETE CASCADE,
    customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    food_quality INTEGER CHECK (food_quality >= 1 AND food_quality <= 5),
    service_quality INTEGER CHECK (service_quality >= 1 AND service_quality <= 5),
    delivery_speed INTEGER CHECK (delivery_speed >= 1 AND delivery_speed <= 5),
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Merchant notifications
CREATE TABLE merchant_notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    merchant_id UUID REFERENCES merchants(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL, -- 'new_order', 'order_cancelled', 'payment_received', 'review_received'
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    data JSONB, -- additional data
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Merchant settings
CREATE TABLE merchant_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    merchant_id UUID REFERENCES merchants(id) ON DELETE CASCADE,
    auto_accept_orders BOOLEAN DEFAULT FALSE,
    max_preparation_time INTEGER DEFAULT 30, -- minutes
    delivery_radius INTEGER DEFAULT 5, -- km
    minimum_order_amount DECIMAL(10, 2) DEFAULT 0.00,
    delivery_fee DECIMAL(10, 2) DEFAULT 0.00,
    is_accepting_orders BOOLEAN DEFAULT TRUE,
    notification_settings JSONB, -- {email: true, sms: true, push: true}
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default merchant categories
INSERT INTO merchant_categories (name, slug, description, icon, sort_order) VALUES
('Warung Makan', 'warung-makan', 'Warung makan tradisional dan modern', 'fas fa-utensils', 1),
('Toko Kelontong', 'toko-kelontong', 'Toko kelontong dan kebutuhan sehari-hari', 'fas fa-store', 2),
('Minimarket', 'minimarket', 'Minimarket dan convenience store', 'fas fa-shopping-cart', 3),
('Restoran', 'restoran', 'Restoran dan rumah makan', 'fas fa-hotel', 4),
('Cafe', 'cafe', 'Cafe dan kedai kopi', 'fas fa-coffee', 5),
('Toko Obat', 'toko-obat', 'Apotek dan toko obat', 'fas fa-pills', 6),
('Toko Elektronik', 'toko-elektronik', 'Toko elektronik dan gadget', 'fas fa-laptop', 7),
('Toko Fashion', 'toko-fashion', 'Toko pakaian dan fashion', 'fas fa-tshirt', 8);

-- Create indexes for better performance
CREATE INDEX idx_merchants_user_id ON merchants(user_id);
CREATE INDEX idx_merchants_status ON merchants(status);
CREATE INDEX idx_merchants_is_active ON merchants(is_active);
CREATE INDEX idx_merchant_products_merchant_id ON merchant_products(merchant_id);
CREATE INDEX idx_merchant_products_is_available ON merchant_products(is_available);
CREATE INDEX idx_merchant_orders_merchant_id ON merchant_orders(merchant_id);
CREATE INDEX idx_merchant_orders_customer_id ON merchant_orders(customer_id);
CREATE INDEX idx_merchant_orders_driver_id ON merchant_orders(driver_id);
CREATE INDEX idx_merchant_orders_status ON merchant_orders(status);
CREATE INDEX idx_merchant_order_items_order_id ON merchant_order_items(order_id);
CREATE INDEX idx_merchant_payments_merchant_id ON merchant_payments(merchant_id);
CREATE INDEX idx_merchant_reviews_merchant_id ON merchant_reviews(merchant_id);
CREATE INDEX idx_merchant_notifications_merchant_id ON merchant_notifications(merchant_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at triggers
CREATE TRIGGER update_merchants_updated_at BEFORE UPDATE ON merchants FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_merchant_categories_updated_at BEFORE UPDATE ON merchant_categories FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_merchant_products_updated_at BEFORE UPDATE ON merchant_products FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_merchant_orders_updated_at BEFORE UPDATE ON merchant_orders FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_merchant_payments_updated_at BEFORE UPDATE ON merchant_payments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_merchant_reviews_updated_at BEFORE UPDATE ON merchant_reviews FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_merchant_settings_updated_at BEFORE UPDATE ON merchant_settings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
