# Setup Guide untuk Bakusam.art Ojek Online Application

## 🚀 Informasi Deployment

- **Domain**: bakusam.art
- **VPS IP**: 31.97.106.84
- **Port Backend**: 4000 (dengan PM2)
- **Admin Dashboard**: admin.bakusam.art
- **API**: api.bakusam.art
- **Payment Gateway**: iPaymu

## 📋 Langkah-langkah Setup

### 1. Persiapan VPS

```bash
# Login ke VPS
ssh root@31.97.106.84

# Update system
apt update && apt upgrade -y

# Install dependencies
apt install -y curl wget git nginx certbot python3-certbot-nginx ufw fail2ban
```

### 2. Install Node.js dan PM2

```bash
# Install Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs

# Install PM2 globally
npm install -g pm2

# Verify installation
node --version
npm --version
pm2 --version
```

### 3. Setup Domain dan DNS

Pastikan DNS record sudah dikonfigurasi:

```
A    bakusam.art         31.97.106.84
A    api.bakusam.art     31.97.106.84
A    admin.bakusam.art   31.97.106.84
```

### 4. Upload Aplikasi ke VPS

```bash
# Buat direktori aplikasi
mkdir -p /var/www/bakusam
cd /var/www/bakusam

# Upload file aplikasi (gunakan SCP atau Git)
# scp -r /path/to/ojek-online-app/* root@31.97.106.84:/var/www/bakusam/

# Atau clone dari repository
# git clone https://github.com/your-username/ojek-online-app.git .
```

### 5. Install Dependencies

```bash
cd /var/www/bakusam

# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..

# Install admin dashboard dependencies
cd admin-dashboard
npm install
npm run build
cd ..
```

### 6. Setup Environment Variables

#### Backend Environment (.env)
```bash
cd /var/www/bakusam/backend
cp env.production .env
nano .env
```

**Update nilai-nilai berikut:**
```env
NODE_ENV=production
PORT=4000
HOST=0.0.0.0

# Database
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# JWT
JWT_SECRET=your_super_secret_jwt_key_here_production

# Redis
REDIS_URL=redis://localhost:6379

# Google Maps
GOOGLE_MAPS_API_KEY=your_google_maps_api_key

# iPaymu Payment Gateway
IPAYMU_API_KEY=your_ipaymu_api_key
IPAYMU_VANITY_URL=your_ipaymu_vanity_url
IPAYMU_IS_PRODUCTION=true

# CORS
CORS_ORIGIN=https://bakusam.art,https://admin.bakusam.art,https://api.bakusam.art
SOCKET_CORS_ORIGIN=https://bakusam.art,https://admin.bakusam.art,https://api.bakusam.art
```

#### Admin Dashboard Environment (.env.local)
```bash
cd /var/www/bakusam/admin-dashboard
cp env.production .env.local
nano .env.local
```

```env
REACT_APP_API_URL=https://api.bakusam.art/api
REACT_APP_SOCKET_URL=https://api.bakusam.art
REACT_APP_NAME=Bakusam Ojek Online Admin
REACT_APP_VERSION=1.0.0
```

### 7. Setup Database (Supabase)

1. Buat project di [supabase.com](https://supabase.com)
2. Copy connection details ke environment variables
3. Import database schema:

```sql
-- Jalankan SQL dari file docs/database-schema.sql di Supabase SQL Editor
```

### 8. Setup SSL Certificates

```bash
# Stop nginx sementara
systemctl stop nginx

# Get SSL certificates
certbot certonly --standalone -d bakusam.art -d api.bakusam.art -d admin.bakusam.art --non-interactive --agree-tos --email admin@bakusam.art

# Setup auto-renewal
echo "0 12 * * * /usr/bin/certbot renew --quiet" | crontab -
```

### 9. Setup Nginx

```bash
# Copy nginx configuration
cp /var/www/bakusam/nginx-production.conf /etc/nginx/sites-available/bakusam

# Enable site
ln -sf /etc/nginx/sites-available/bakusam /etc/nginx/sites-enabled/

# Remove default site
rm -f /etc/nginx/sites-enabled/default

# Test nginx configuration
nginx -t

# Start nginx
systemctl start nginx
systemctl enable nginx
```

### 10. Setup Redis

```bash
# Install Redis
apt install -y redis-server

# Configure Redis
sed -i 's/supervised no/supervised systemd/' /etc/redis/redis.conf

# Start Redis
systemctl start redis-server
systemctl enable redis-server
```

### 11. Setup PM2

```bash
cd /var/www/bakusam/backend

# Start application dengan PM2
pm2 start ecosystem.config.js --env production

# Save PM2 configuration
pm2 save

# Setup PM2 startup
pm2 startup
# Jalankan command yang diberikan oleh PM2

# Check status
pm2 status
pm2 logs
```

### 12. Setup Firewall

```bash
# Configure firewall
ufw default deny incoming
ufw default allow outgoing
ufw allow ssh
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable
```

### 13. Setup Monitoring dan Backup

```bash
# Install monitoring tools
apt install -y htop iotop nethogs

# Create backup script
cat > /opt/backup-bakusam.sh << 'EOF'
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/opt/backups"

mkdir -p $BACKUP_DIR

# Backup uploads
tar -czf $BACKUP_DIR/uploads_$DATE.tar.gz /var/www/bakusam/uploads/

# Backup logs
tar -czf $BACKUP_DIR/logs_$DATE.tar.gz /var/www/bakusam/logs/

# Backup environment files
cp /var/www/bakusam/backend/.env $BACKUP_DIR/backend_env_$DATE
cp /var/www/bakusam/admin-dashboard/.env.local $BACKUP_DIR/admin_env_$DATE

# Clean old backups (keep 7 days)
find $BACKUP_DIR -name "*.tar.gz" -mtime +7 -delete
find $BACKUP_DIR -name "*_env_*" -mtime +7 -delete

echo "Backup completed: $DATE"
EOF

chmod +x /opt/backup-bakusam.sh

# Setup daily backup
echo "0 2 * * * /opt/backup-bakusam.sh" | crontab -
```

## 🔧 Konfigurasi iPaymu

### 1. Daftar di iPaymu
1. Kunjungi [ipaymu.com](https://ipaymu.com)
2. Daftar akun merchant
3. Verifikasi akun
4. Dapatkan API Key dan Vanity URL

### 2. Setup Webhook
- **Webhook URL**: `https://api.bakusam.art/api/payments/webhooks/ipaymu`
- **Events**: Payment Status Update

### 3. Test Payment
```bash
# Test payment endpoint
curl -X POST https://api.bakusam.art/api/payments/create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "order_id": "test-order-123",
    "amount": 15000,
    "payment_method": "gopay"
  }'
```

## 📱 Setup Mobile Apps

### Driver App
```bash
cd /var/www/bakusam/driver-app
cp env.production .env
nano .env
```

```env
EXPO_PUBLIC_API_URL=https://api.bakusam.art/api
EXPO_PUBLIC_SOCKET_URL=https://api.bakusam.art
EXPO_PUBLIC_APP_NAME=Bakusam Driver
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
```

### Passenger App
```bash
cd /var/www/bakusam/passenger-app
cp env.production .env
nano .env
```

```env
EXPO_PUBLIC_API_URL=https://api.bakusam.art/api
EXPO_PUBLIC_SOCKET_URL=https://api.bakusam.art
EXPO_PUBLIC_APP_NAME=Bakusam Passenger
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
```

## 🚀 Deployment Commands

### Start Application
```bash
cd /var/www/bakusam/backend
pm2 start ecosystem.config.js --env production
```

### Stop Application
```bash
pm2 stop ecosystem.config.js
```

### Restart Application
```bash
pm2 restart ecosystem.config.js --env production
```

### View Logs
```bash
pm2 logs
pm2 logs --lines 100
```

### Monitor Application
```bash
pm2 monit
```

### Update Application
```bash
cd /var/www/bakusam
git pull origin main
cd backend && npm install
cd ../admin-dashboard && npm install && npm run build
pm2 restart all
```

## 🔍 Troubleshooting

### Check Application Status
```bash
# PM2 status
pm2 status

# Nginx status
systemctl status nginx

# Redis status
systemctl status redis-server

# Check logs
pm2 logs
tail -f /var/log/nginx/error.log
```

### Common Issues

1. **Port 4000 tidak bisa diakses**
   ```bash
   # Check if port is open
   netstat -tulpn | grep :4000
   
   # Check firewall
   ufw status
   ```

2. **SSL Certificate Issues**
   ```bash
   # Renew certificate
   certbot renew --dry-run
   
   # Check certificate
   openssl s_client -connect bakusam.art:443
   ```

3. **Database Connection Issues**
   ```bash
   # Test Supabase connection
   curl -H "apikey: YOUR_ANON_KEY" https://your-project.supabase.co/rest/v1/
   ```

## 📊 Monitoring

### Health Check Endpoints
- **API Health**: `https://api.bakusam.art/api/health`
- **Admin Dashboard**: `https://admin.bakusam.art`

### Performance Monitoring
```bash
# System resources
htop
df -h
free -h

# Application metrics
pm2 monit
```

## 🔐 Security Checklist

- [ ] SSL certificates installed and auto-renewal configured
- [ ] Firewall configured (only ports 22, 80, 443 open)
- [ ] Strong JWT secret configured
- [ ] Database credentials secured
- [ ] Payment gateway credentials secured
- [ ] Regular backups configured
- [ ] Log rotation configured
- [ ] Fail2ban configured for SSH protection

## 📞 Support

Jika mengalami masalah:
1. Check logs: `pm2 logs`
2. Check status: `pm2 status`
3. Check nginx: `systemctl status nginx`
4. Check SSL: `certbot certificates`

**Contact**: admin@bakusam.art



