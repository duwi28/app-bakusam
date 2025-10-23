# Deployment Guide - Ojek Online Application

## Prerequisites

### Server Requirements
- **OS**: Ubuntu 20.04 LTS or higher
- **RAM**: Minimum 4GB (8GB recommended)
- **Storage**: Minimum 50GB SSD
- **CPU**: 2 cores minimum
- **Network**: Stable internet connection

### Software Requirements
- Docker 20.10+
- Docker Compose 2.0+
- Git
- Node.js 18+ (for development)
- Nginx (for reverse proxy)

---

## 1. Server Setup

### Update System
```bash
sudo apt update && sudo apt upgrade -y
```

### Install Docker
```bash
# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Add user to docker group
sudo usermod -aG docker $USER

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/download/v2.20.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Verify installation
docker --version
docker-compose --version
```

### Install Nginx
```bash
sudo apt install nginx -y
sudo systemctl enable nginx
sudo systemctl start nginx
```

---

## 2. Application Setup

### Clone Repository
```bash
git clone <your-repository-url>
cd ojek-online-app
```

### Environment Configuration

#### Backend Environment
```bash
cp backend/env.example backend/.env
nano backend/.env
```

**Required Environment Variables:**
```env
NODE_ENV=production
PORT=3000
HOST=0.0.0.0

# Database
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# JWT
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d

# Redis
REDIS_URL=redis://redis:6379

# Google Maps
GOOGLE_MAPS_API_KEY=your_google_maps_api_key

# Payment Gateway
MIDTRANS_SERVER_KEY=your_midtrans_server_key
MIDTRANS_CLIENT_KEY=your_midtrans_client_key
MIDTRANS_IS_PRODUCTION=true

# File Upload
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads

# CORS
CORS_ORIGIN=https://yourdomain.com,https://admin.yourdomain.com
SOCKET_CORS_ORIGIN=https://yourdomain.com,https://admin.yourdomain.com
```

#### Admin Dashboard Environment
```bash
cp admin-dashboard/env.example admin-dashboard/.env.local
nano admin-dashboard/.env.local
```

```env
REACT_APP_API_URL=https://api.yourdomain.com/api
REACT_APP_SOCKET_URL=https://api.yourdomain.com
REACT_APP_NAME=Ojek Online Admin
REACT_APP_VERSION=1.0.0
```

#### Mobile Apps Environment
```bash
# Driver App
cp driver-app/env.example driver-app/.env
nano driver-app/.env

# Passenger App
cp passenger-app/env.example passenger-app/.env
nano passenger-app/.env
```

---

## 3. Database Setup

### Supabase Configuration
1. Create a new project at [supabase.com](https://supabase.com)
2. Go to Settings > Database
3. Copy the connection details
4. Run the SQL schema:
   ```sql
   -- Copy and paste the content from docs/database-schema.sql
   ```

### Redis Setup
Redis will be automatically set up with Docker Compose.

---

## 4. SSL Certificate Setup

### Using Let's Encrypt (Recommended)
```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx -y

# Get SSL certificate
sudo certbot --nginx -d yourdomain.com -d api.yourdomain.com -d admin.yourdomain.com

# Auto-renewal
sudo crontab -e
# Add this line:
0 12 * * * /usr/bin/certbot renew --quiet
```

### Manual SSL Certificate
If you have your own SSL certificate:
```bash
sudo mkdir -p /etc/nginx/ssl
sudo cp your-certificate.crt /etc/nginx/ssl/
sudo cp your-private-key.key /etc/nginx/ssl/
```

---

## 5. Nginx Configuration

### Create Nginx Configuration
```bash
sudo nano /etc/nginx/sites-available/ojek-online
```

```nginx
# Upstream servers
upstream backend {
    server localhost:3000;
}

upstream admin {
    server localhost:3001;
}

# Main server block
server {
    listen 80;
    server_name yourdomain.com api.yourdomain.com admin.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

# API Server
server {
    listen 443 ssl http2;
    server_name api.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/api.yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.yourdomain.com/privkey.pem;

    # SSL Configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512:ECDHE-RSA-AES256-GCM-SHA384:DHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;

    # Security headers
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

    # API routes
    location / {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 86400;
    }

    # File uploads
    location /uploads/ {
        alias /var/www/uploads/;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}

# Admin Dashboard
server {
    listen 443 ssl http2;
    server_name admin.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/admin.yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/admin.yourdomain.com/privkey.pem;

    # SSL Configuration (same as above)
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512:ECDHE-RSA-AES256-GCM-SHA384:DHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;

    # Security headers
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

    location / {
        proxy_pass http://admin;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}

# Main Website (optional)
server {
    listen 443 ssl http2;
    server_name yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    root /var/www/html;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }
}
```

### Enable Site
```bash
sudo ln -s /etc/nginx/sites-available/ojek-online /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

---

## 6. Docker Deployment

### Build and Start Services
```bash
# Build images
docker-compose build

# Start services
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f
```

### Create Upload Directories
```bash
sudo mkdir -p /var/www/uploads/avatars
sudo mkdir -p /var/www/uploads/drivers
sudo chown -R www-data:www-data /var/www/uploads
```

---

## 7. Mobile App Deployment

### Driver App (Expo)
```bash
cd driver-app

# Install dependencies
npm install

# Build for production
expo build:android
expo build:ios

# Or use EAS Build
npm install -g @expo/cli
expo login
expo build:android --type app-bundle
expo build:ios --type archive
```

### Passenger App (Expo)
```bash
cd passenger-app

# Install dependencies
npm install

# Build for production
expo build:android
expo build:ios
```

---

## 8. Monitoring and Maintenance

### Health Checks
```bash
# Check API health
curl https://api.yourdomain.com/api/health

# Check admin dashboard
curl https://admin.yourdomain.com

# Check Docker services
docker-compose ps
```

### Log Monitoring
```bash
# View application logs
docker-compose logs -f backend

# View nginx logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log

# View system logs
sudo journalctl -u nginx -f
```

### Backup Strategy
```bash
# Create backup script
sudo nano /opt/backup-ojek.sh
```

```bash
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/opt/backups"

# Create backup directory
mkdir -p $BACKUP_DIR

# Backup uploads
tar -czf $BACKUP_DIR/uploads_$DATE.tar.gz /var/www/uploads/

# Backup environment files
cp -r /path/to/ojek-online-app/backend/.env $BACKUP_DIR/backend_env_$DATE
cp -r /path/to/ojek-online-app/admin-dashboard/.env.local $BACKUP_DIR/admin_env_$DATE

# Clean old backups (keep 7 days)
find $BACKUP_DIR -name "*.tar.gz" -mtime +7 -delete
find $BACKUP_DIR -name "*_env_*" -mtime +7 -delete

echo "Backup completed: $DATE"
```

```bash
sudo chmod +x /opt/backup-ojek.sh

# Add to crontab
sudo crontab -e
# Add this line for daily backup at 2 AM:
0 2 * * * /opt/backup-ojek.sh
```

---

## 9. Performance Optimization

### Nginx Optimization
```nginx
# Add to nginx.conf
worker_processes auto;
worker_connections 1024;

# Enable gzip compression
gzip on;
gzip_vary on;
gzip_min_length 1024;
gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;

# Enable caching
location ~* \.(jpg|jpeg|png|gif|ico|css|js)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}
```

### Docker Optimization
```yaml
# Add to docker-compose.yml
services:
  backend:
    deploy:
      resources:
        limits:
          memory: 1G
        reservations:
          memory: 512M
    restart: unless-stopped
```

---

## 10. Security Hardening

### Firewall Configuration
```bash
# Install UFW
sudo apt install ufw -y

# Configure firewall
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow ssh
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

### Docker Security
```bash
# Run containers as non-root user
# Add to Dockerfile:
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nextjs -u 1001
USER nextjs
```

### Regular Updates
```bash
# Create update script
sudo nano /opt/update-ojek.sh
```

```bash
#!/bin/bash
cd /path/to/ojek-online-app

# Pull latest changes
git pull origin main

# Rebuild and restart services
docker-compose down
docker-compose build
docker-compose up -d

# Update system packages
sudo apt update && sudo apt upgrade -y

echo "Update completed: $(date)"
```

---

## 11. Troubleshooting

### Common Issues

#### Port Already in Use
```bash
# Check what's using the port
sudo netstat -tulpn | grep :3000

# Kill the process
sudo kill -9 <PID>
```

#### Docker Permission Issues
```bash
# Fix Docker permissions
sudo chown -R $USER:$USER /var/run/docker.sock
```

#### SSL Certificate Issues
```bash
# Renew certificate
sudo certbot renew --dry-run

# Check certificate status
sudo certbot certificates
```

#### Database Connection Issues
```bash
# Check Supabase connection
curl -H "apikey: YOUR_ANON_KEY" https://your-project.supabase.co/rest/v1/
```

### Log Analysis
```bash
# Check application errors
docker-compose logs backend | grep ERROR

# Check nginx errors
sudo grep -i error /var/log/nginx/error.log

# Check system resources
htop
df -h
free -h
```

---

## 12. Scaling

### Horizontal Scaling
```yaml
# docker-compose.yml
services:
  backend:
    deploy:
      replicas: 3
    environment:
      - REDIS_URL=redis://redis:6379
```

### Load Balancer
```nginx
upstream backend {
    server backend1:3000;
    server backend2:3000;
    server backend3:3000;
}
```

### Database Scaling
- Use Supabase Pro plan for better performance
- Implement database connection pooling
- Add read replicas for reporting

---

## 13. Maintenance Schedule

### Daily
- Check service status
- Monitor logs for errors
- Check disk space

### Weekly
- Review performance metrics
- Update dependencies
- Backup verification

### Monthly
- Security updates
- Performance optimization
- Capacity planning

---

## Support

For deployment issues:
1. Check logs first
2. Verify environment variables
3. Test API endpoints
4. Check database connectivity
5. Review firewall settings

Contact: support@ojekonline.com



