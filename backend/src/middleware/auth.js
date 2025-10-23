const jwt = require('jsonwebtoken');
const supabase = require('../config/database');

const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: 'Access token required' 
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Get user from database
    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', decoded.userId)
      .single();

    if (error || !user) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid token' 
      });
    }

    if (!user.is_active) {
      return res.status(401).json({ 
        success: false, 
        message: 'Account is deactivated' 
      });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid token' 
      });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        success: false, 
        message: 'Token expired' 
      });
    }
    return res.status(500).json({ 
      success: false, 
      message: 'Authentication error' 
    });
  }
};

const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ 
        success: false, 
        message: 'Authentication required' 
      });
    }

    const userRole = req.user.role;
    const allowedRoles = Array.isArray(roles) ? roles : [roles];

    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({ 
        success: false, 
        message: 'Insufficient permissions' 
      });
    }

    next();
  };
};

const requireDriver = async (req, res, next) => {
  try {
    if (req.user.role !== 'driver') {
      return res.status(403).json({ 
        success: false, 
        message: 'Driver access required' 
      });
    }

    // Get driver details
    const { data: driver, error } = await supabase
      .from('drivers')
      .select('*')
      .eq('user_id', req.user.id)
      .single();

    if (error || !driver) {
      return res.status(404).json({ 
        success: false, 
        message: 'Driver profile not found' 
      });
    }

    if (!driver.is_verified) {
      return res.status(403).json({ 
        success: false, 
        message: 'Driver account not verified' 
      });
    }

    req.driver = driver;
    next();
  } catch (error) {
    return res.status(500).json({ 
      success: false, 
      message: 'Driver verification error' 
    });
  }
};

const requirePassenger = async (req, res, next) => {
  try {
    if (req.user.role !== 'passenger') {
      return res.status(403).json({ 
        success: false, 
        message: 'Passenger access required' 
      });
    }

    // Get passenger details
    const { data: passenger, error } = await supabase
      .from('passengers')
      .select('*')
      .eq('user_id', req.user.id)
      .single();

    if (error || !passenger) {
      return res.status(404).json({ 
        success: false, 
        message: 'Passenger profile not found' 
      });
    }

    req.passenger = passenger;
    next();
  } catch (error) {
    return res.status(500).json({ 
      success: false, 
      message: 'Passenger verification error' 
    });
  }
};

const requireAdmin = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ 
        success: false, 
        message: 'Admin access required' 
      });
    }

    next();
  } catch (error) {
    return res.status(500).json({ 
      success: false, 
      message: 'Admin verification error' 
    });
  }
};

module.exports = {
  authenticateToken,
  requireRole,
  requireDriver,
  requirePassenger,
  requireAdmin
};
