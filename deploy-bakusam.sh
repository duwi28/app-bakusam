#!/bin/bash

# Deployment Script for Bakusam.art Ojek Online Application
# VPS IP: 31.97.106.84
# Domain: bakusam.art

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
VPS_IP="31.97.106.84"
DOMAIN="bakusam.art"
APP_NAME="bakusam-ojek"
DEPLOY_USER="deploy"
APP_DIR="/var/www/bakusam"
NGINX_SITES="/etc/nginx/sites-available"
NGINX_ENABLED="/etc/nginx/sites-enabled"

# Function to print colored output
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_header() {
    echo -e "${BLUE}[DEPLOY]${NC} $1"
}

# Check if running as root
check_root() {
    if [[ $EUID -eq 0 ]]; then
        print_error "This script should not be run as root for security reasons"
        exit 1
    fi
}

# Install required packages
install_packages() {
    print_header "Installing required packages..."
    
    sudo apt update
    sudo apt install -y curl wget git nginx certbot python3-certbot-nginx ufw fail2ban
    
    # Install Node.js 18
    curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
    sudo apt install -y nodejs
    
    # Install PM2 globally
    sudo npm install -g pm2
    
    # Install Docker
    curl -fsSL https://get.docker.com -o get-docker.sh
    sudo sh get-docker.sh
    sudo usermod -aG docker $USER
    
    # Install Docker Compose
    sudo curl -L "https://github.com/docker/compose/releases/download/v2.20.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
    sudo chmod +x /usr/local/bin/docker-compose
    
    print_status "Packages installed successfully"
}

# Setup firewall
setup_firewall() {
    print_header "Setting up firewall..."
    
    sudo ufw default deny incoming
    sudo ufw default allow outgoing
    sudo ufw allow ssh
    sudo ufw allow 80/tcp
    sudo ufw allow 443/tcp
    sudo ufw --force enable
    
    print_status "Firewall configured successfully"
}

# Create application directory
create_app_directory() {
    print_header "Creating application directory..."
    
    sudo mkdir -p $APP_DIR
    sudo mkdir -p $APP_DIR/uploads/avatars
    sudo mkdir -p $APP_DIR/uploads/drivers
    sudo mkdir -p $APP_DIR/website
    sudo mkdir -p $APP_DIR/logs
    
    sudo chown -R $USER:$USER $APP_DIR
    
    print_status "Application directory created"
}

# Clone and setup application
setup_application() {
    print_header "Setting up application..."
    
    cd $APP_DIR
    
    # Clone repository (replace with your actual repository)
    # git clone https://github.com/your-username/ojek-online-app.git .
    
    # For now, we'll assume the files are already uploaded
    print_warning "Please upload your application files to $APP_DIR"
    
    # Install dependencies
    if [ -f "package.json" ]; then
        npm install
    fi
    
    if [ -f "backend/package.json" ]; then
        cd backend
        npm install
        cd ..
    fi
    
    if [ -f "admin-dashboard/package.json" ]; then
        cd admin-dashboard
        npm install
        cd ..
    fi
    
    print_status "Application setup completed"
}

# Setup environment variables
setup_environment() {
    print_header "Setting up environment variables..."
    
    cd $APP_DIR/backend
    
    # Copy production environment file
    if [ -f "env.production" ]; then
        cp env.production .env
        print_warning "Please update .env file with your actual values:"
        print_warning "- SUPABASE_URL"
        print_warning "- SUPABASE_ANON_KEY"
        print_warning "- SUPABASE_SERVICE_ROLE_KEY"
        print_warning "- JWT_SECRET"
        print_warning "- IPAYMU_API_KEY"
        print_warning "- IPAYMU_VANITY_URL"
        print_warning "- GOOGLE_MAPS_API_KEY"
    else
        print_error "env.production file not found"
        exit 1
    fi
    
    cd $APP_DIR/admin-dashboard
    
    # Copy production environment file
    if [ -f "env.production" ]; then
        cp env.production .env.local
        print_warning "Please update .env.local file with your actual values"
    fi
    
    print_status "Environment variables setup completed"
}

# Setup SSL certificates
setup_ssl() {
    print_header "Setting up SSL certificates..."
    
    # Stop nginx temporarily
    sudo systemctl stop nginx
    
    # Get SSL certificates
    sudo certbot certonly --standalone -d $DOMAIN -d api.$DOMAIN -d admin.$DOMAIN --non-interactive --agree-tos --email admin@$DOMAIN
    
    # Setup auto-renewal
    echo "0 12 * * * /usr/bin/certbot renew --quiet" | sudo crontab -
    
    print_status "SSL certificates setup completed"
}

# Setup Nginx
setup_nginx() {
    print_header "Setting up Nginx..."
    
    # Copy nginx configuration
    sudo cp $APP_DIR/nginx-production.conf $NGINX_SITES/$APP_NAME
    
    # Enable site
    sudo ln -sf $NGINX_SITES/$APP_NAME $NGINX_ENABLED/
    
    # Remove default site
    sudo rm -f $NGINX_ENABLED/default
    
    # Test nginx configuration
    sudo nginx -t
    
    # Start nginx
    sudo systemctl start nginx
    sudo systemctl enable nginx
    
    print_status "Nginx setup completed"
}

# Setup PM2
setup_pm2() {
    print_header "Setting up PM2..."
    
    cd $APP_DIR/backend
    
    # Start application with PM2
    pm2 start ecosystem.config.js --env production
    
    # Save PM2 configuration
    pm2 save
    
    # Setup PM2 startup
    pm2 startup
    sudo env PATH=$PATH:/usr/bin /usr/lib/node_modules/pm2/bin/pm2 startup systemd -u $USER --hp /home/$USER
    
    print_status "PM2 setup completed"
}

# Setup Redis
setup_redis() {
    print_header "Setting up Redis..."
    
    sudo apt install -y redis-server
    
    # Configure Redis
    sudo sed -i 's/supervised no/supervised systemd/' /etc/redis/redis.conf
    
    # Start Redis
    sudo systemctl start redis-server
    sudo systemctl enable redis-server
    
    print_status "Redis setup completed"
}

# Setup monitoring
setup_monitoring() {
    print_header "Setting up monitoring..."
    
    # Install monitoring tools
    sudo apt install -y htop iotop nethogs
    
    # Setup log rotation
    sudo tee /etc/logrotate.d/bakusam > /dev/null <<EOF
$APP_DIR/logs/*.log {
    daily
    missingok
    rotate 7
    compress
    delaycompress
    notifempty
    create 644 $USER $USER
}
EOF
    
    print_status "Monitoring setup completed"
}

# Setup backup
setup_backup() {
    print_header "Setting up backup..."
    
    # Create backup script
    sudo tee /opt/backup-bakusam.sh > /dev/null <<EOF
#!/bin/bash
DATE=\$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/opt/backups"

mkdir -p \$BACKUP_DIR

# Backup uploads
tar -czf \$BACKUP_DIR/uploads_\$DATE.tar.gz $APP_DIR/uploads/

# Backup logs
tar -czf \$BACKUP_DIR/logs_\$DATE.tar.gz $APP_DIR/logs/

# Backup environment files
cp $APP_DIR/backend/.env \$BACKUP_DIR/backend_env_\$DATE
cp $APP_DIR/admin-dashboard/.env.local \$BACKUP_DIR/admin_env_\$DATE

# Clean old backups (keep 7 days)
find \$BACKUP_DIR -name "*.tar.gz" -mtime +7 -delete
find \$BACKUP_DIR -name "*_env_*" -mtime +7 -delete

echo "Backup completed: \$DATE"
EOF
    
    sudo chmod +x /opt/backup-bakusam.sh
    
    # Setup daily backup
    echo "0 2 * * * /opt/backup-bakusam.sh" | sudo crontab -
    
    print_status "Backup setup completed"
}

# Main deployment function
deploy() {
    print_header "Starting deployment for $DOMAIN on $VPS_IP"
    
    check_root
    install_packages
    setup_firewall
    create_app_directory
    setup_application
    setup_environment
    setup_ssl
    setup_nginx
    setup_redis
    setup_pm2
    setup_monitoring
    setup_backup
    
    print_status "Deployment completed successfully!"
    print_status "Your application is now available at:"
    print_status "- Main website: https://$DOMAIN"
    print_status "- API: https://api.$DOMAIN"
    print_status "- Admin dashboard: https://admin.$DOMAIN"
    print_status ""
    print_warning "Don't forget to:"
    print_warning "1. Update environment variables in $APP_DIR/backend/.env"
    print_warning "2. Update environment variables in $APP_DIR/admin-dashboard/.env.local"
    print_warning "3. Setup your Supabase database"
    print_warning "4. Configure iPaymu payment gateway"
    print_warning "5. Setup Google Maps API key"
}

# Show usage
usage() {
    echo "Usage: $0 {deploy|status|logs|restart|update}"
    echo ""
    echo "Commands:"
    echo "  deploy   - Deploy the application"
    echo "  status   - Show application status"
    echo "  logs     - Show application logs"
    echo "  restart  - Restart application"
    echo "  update   - Update application"
}

# Show status
show_status() {
    print_header "Application Status"
    
    echo "PM2 Status:"
    pm2 status
    
    echo ""
    echo "Nginx Status:"
    sudo systemctl status nginx --no-pager
    
    echo ""
    echo "Redis Status:"
    sudo systemctl status redis-server --no-pager
    
    echo ""
    echo "Disk Usage:"
    df -h
    
    echo ""
    echo "Memory Usage:"
    free -h
}

# Show logs
show_logs() {
    print_header "Application Logs"
    pm2 logs
}

# Restart application
restart_app() {
    print_header "Restarting application..."
    pm2 restart all
    sudo systemctl restart nginx
    print_status "Application restarted"
}

# Update application
update_app() {
    print_header "Updating application..."
    
    cd $APP_DIR
    
    # Pull latest changes
    git pull origin main
    
    # Install/update dependencies
    npm install
    
    if [ -f "backend/package.json" ]; then
        cd backend
        npm install
        cd ..
    fi
    
    if [ -f "admin-dashboard/package.json" ]; then
        cd admin-dashboard
        npm install
        npm run build
        cd ..
    fi
    
    # Restart application
    pm2 restart all
    
    print_status "Application updated"
}

# Main function
main() {
    case "$1" in
        "deploy")
            deploy
            ;;
        "status")
            show_status
            ;;
        "logs")
            show_logs
            ;;
        "restart")
            restart_app
            ;;
        "update")
            update_app
            ;;
        *)
            usage
            exit 1
            ;;
    esac
}

# Run main function with all arguments
main "$@"



