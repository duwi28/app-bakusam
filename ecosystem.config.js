module.exports = {
  apps: [
    // Backend API
    {
      name: 'bakusam-backend',
      script: 'src/server.js',
      instances: 'max',
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'development',
        PORT: 4000
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 4000
      },
      log_file: './logs/backend-combined.log',
      out_file: './logs/backend-out.log',
      error_file: './logs/backend-error.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      watch: false,
      ignore_watch: ['node_modules', 'logs', 'uploads'],
      max_memory_restart: '1G',
      min_uptime: '10s',
      max_restarts: 10,
      health_check_grace_period: 3000,
      env_file: '.env',
      kill_timeout: 5000,
      listen_timeout: 3000,
      source_map_support: true,
      instance_var: 'INSTANCE_ID',
      pmx: true,
      automation: false,
      merge_logs: true,
      time: true
    },

    // Admin Dashboard
    {
      name: 'bakusam-admin',
      script: 'npm',
      args: 'start',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'development',
        PORT: 4001,
        REACT_APP_API_URL: 'http://localhost:4000/api',
        REACT_APP_SOCKET_URL: 'http://localhost:4000'
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 4001,
        REACT_APP_API_URL: 'http://localhost:4000/api',
        REACT_APP_SOCKET_URL: 'http://localhost:4000'
      },
      log_file: './logs/admin-combined.log',
      out_file: './logs/admin-out.log',
      error_file: './logs/admin-error.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      watch: false,
      ignore_watch: ['node_modules', 'logs', 'build'],
      max_memory_restart: '512M',
      min_uptime: '10s',
      max_restarts: 5,
      health_check_grace_period: 3000,
      kill_timeout: 5000,
      listen_timeout: 3000,
      source_map_support: true,
      instance_var: 'INSTANCE_ID',
      pmx: true,
      automation: false,
      merge_logs: true,
      time: true
    },

    // Driver App (Development Server)
    {
      name: 'bakusam-driver-dev',
      script: 'npm',
      args: 'start',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'development',
        EXPO_DEVTOOLS_LISTEN_ADDRESS: '0.0.0.0',
        REACT_NATIVE_PACKAGER_HOSTNAME: '0.0.0.0'
      },
      log_file: './logs/driver-dev-combined.log',
      out_file: './logs/driver-dev-out.log',
      error_file: './logs/driver-dev-error.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      watch: false,
      ignore_watch: ['node_modules', 'logs', '.expo'],
      max_memory_restart: '512M',
      min_uptime: '10s',
      max_restarts: 5,
      health_check_grace_period: 3000,
      kill_timeout: 5000,
      listen_timeout: 3000,
      source_map_support: true,
      instance_var: 'INSTANCE_ID',
      pmx: true,
      automation: false,
      merge_logs: true,
      time: true
    },

    // Customer App (Development Server)
    {
      name: 'bakusam-customer-dev',
      script: 'npm',
      args: 'start',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'development',
        EXPO_DEVTOOLS_LISTEN_ADDRESS: '0.0.0.0',
        REACT_NATIVE_PACKAGER_HOSTNAME: '0.0.0.0'
      },
      log_file: './logs/customer-dev-combined.log',
      out_file: './logs/customer-dev-out.log',
      error_file: './logs/customer-dev-error.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      watch: false,
      ignore_watch: ['node_modules', 'logs', '.expo'],
      max_memory_restart: '512M',
      min_uptime: '10s',
      max_restarts: 5,
      health_check_grace_period: 3000,
      kill_timeout: 5000,
      listen_timeout: 3000,
      source_map_support: true,
      instance_var: 'INSTANCE_ID',
      pmx: true,
      automation: false,
      merge_logs: true,
      time: true
    },

    // Merchant App (Development Server)
    {
      name: 'bakusam-merchant-dev',
      script: 'npm',
      args: 'start',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'development',
        EXPO_DEVTOOLS_LISTEN_ADDRESS: '0.0.0.0',
        REACT_NATIVE_PACKAGER_HOSTNAME: '0.0.0.0'
      },
      log_file: './logs/merchant-dev-combined.log',
      out_file: './logs/merchant-dev-out.log',
      error_file: './logs/merchant-dev-error.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      watch: false,
      ignore_watch: ['node_modules', 'logs', '.expo'],
      max_memory_restart: '512M',
      min_uptime: '10s',
      max_restarts: 5,
      health_check_grace_period: 3000,
      kill_timeout: 5000,
      listen_timeout: 3000,
      source_map_support: true,
      instance_var: 'INSTANCE_ID',
      pmx: true,
      automation: false,
      merge_logs: true,
      time: true
    }
  ],

  // Deployment configuration
  deploy: {
    production: {
      user: 'deploy',
      host: 'bakusam.art',
      ref: 'origin/main',
      repo: 'git@github.com:bakusam/bakusam-app.git',
      path: '/var/www/bakusam-app',
      'pre-deploy-local': '',
      'post-deploy': 'npm install && pm2 reload ecosystem.config.js --env production',
      'pre-setup': ''
    },
    staging: {
      user: 'deploy',
      host: 'staging.bakusam.art',
      ref: 'origin/develop',
      repo: 'git@github.com:bakusam/bakusam-app.git',
      path: '/var/www/bakusam-app-staging',
      'post-deploy': 'npm install && pm2 reload ecosystem.config.js --env staging',
      env: {
        NODE_ENV: 'staging',
        PORT: 4000
      }
    }
  }
};
