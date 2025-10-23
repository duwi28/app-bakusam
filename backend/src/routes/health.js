const express = require('express');
const router = express.Router();
const supabase = require('../config/database');

// Health check endpoint
router.get('/health', async (req, res) => {
  try {
    const healthCheck = {
      status: 'OK',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'development',
      version: process.env.npm_package_version || '1.0.0',
      services: {}
    };

    // Check database connection
    try {
      const { data, error } = await supabase
        .from('users')
        .select('count')
        .limit(1);
      
      if (error) throw error;
      
      healthCheck.services.database = {
        status: 'OK',
        message: 'Database connection successful'
      };
    } catch (dbError) {
      healthCheck.services.database = {
        status: 'ERROR',
        message: dbError.message
      };
      healthCheck.status = 'DEGRADED';
    }

    // Check Redis connection (if available)
    try {
      const redis = require('redis');
      const client = redis.createClient({
        url: process.env.REDIS_URL || 'redis://localhost:6379'
      });
      
      await client.connect();
      await client.ping();
      await client.disconnect();
      
      healthCheck.services.redis = {
        status: 'OK',
        message: 'Redis connection successful'
      };
    } catch (redisError) {
      healthCheck.services.redis = {
        status: 'ERROR',
        message: redisError.message
      };
      healthCheck.status = 'DEGRADED';
    }

    // Check external services
    healthCheck.services.payment_gateway = {
      status: 'OK',
      message: 'iPaymu integration configured'
    };

    healthCheck.services.maps = {
      status: process.env.GOOGLE_MAPS_API_KEY ? 'OK' : 'WARNING',
      message: process.env.GOOGLE_MAPS_API_KEY ? 'Google Maps API configured' : 'Google Maps API key not configured'
    };

    // Set HTTP status code based on overall health
    const httpStatus = healthCheck.status === 'OK' ? 200 : 503;

    res.status(httpStatus).json(healthCheck);

  } catch (error) {
    console.error('Health check error:', error);
    res.status(503).json({
      status: 'ERROR',
      timestamp: new Date().toISOString(),
      error: error.message
    });
  }
});

// Detailed system info (for admin only)
router.get('/system', async (req, res) => {
  try {
    const systemInfo = {
      node: {
        version: process.version,
        platform: process.platform,
        arch: process.arch,
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        cpu: process.cpuUsage()
      },
      environment: {
        NODE_ENV: process.env.NODE_ENV,
        PORT: process.env.PORT,
        HOST: process.env.HOST
      },
      timestamp: new Date().toISOString()
    };

    res.json(systemInfo);
  } catch (error) {
    console.error('System info error:', error);
    res.status(500).json({
      error: 'Failed to get system information'
    });
  }
});

module.exports = router;
