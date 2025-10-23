const supabase = require('../config/database');
const multer = require('multer');
const path = require('path');
const { 
  hashPassword, 
  comparePassword,
  successResponse, 
  errorResponse
} = require('../utils/helpers');

// Configure multer for avatar uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/avatars/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'avatar-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  }
});

// Get user profile
const getProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) {
      return errorResponse(res, 'User not found', 404);
    }

    // Get additional profile data based on role
    let profile = null;
    if (user.role === 'driver') {
      const { data: driver } = await supabase
        .from('drivers')
        .select('*')
        .eq('user_id', userId)
        .single();
      profile = driver;
    } else if (user.role === 'passenger') {
      const { data: passenger } = await supabase
        .from('passengers')
        .select('*')
        .eq('user_id', userId)
        .single();
      profile = passenger;
    }

    successResponse(res, {
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        full_name: user.full_name,
        avatar_url: user.avatar_url,
        date_of_birth: user.date_of_birth,
        gender: user.gender,
        role: user.role,
        is_verified: user.is_verified,
        is_active: user.is_active,
        created_at: user.created_at
      },
      profile
    }, 'Profile retrieved successfully');

  } catch (error) {
    console.error('Get profile error:', error);
    errorResponse(res, 'Failed to get profile', 500);
  }
};

// Update user profile
const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { full_name, date_of_birth, gender } = req.body;

    const updateData = {};
    if (full_name) updateData.full_name = full_name;
    if (date_of_birth) updateData.date_of_birth = date_of_birth;
    if (gender) updateData.gender = gender;

    const { data: user, error } = await supabase
      .from('users')
      .update(updateData)
      .eq('id', userId)
      .select()
      .single();

    if (error) {
      return errorResponse(res, 'Failed to update profile', 500);
    }

    successResponse(res, {
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        full_name: user.full_name,
        avatar_url: user.avatar_url,
        date_of_birth: user.date_of_birth,
        gender: user.gender,
        role: user.role,
        is_verified: user.is_verified
      }
    }, 'Profile updated successfully');

  } catch (error) {
    console.error('Update profile error:', error);
    errorResponse(res, 'Failed to update profile', 500);
  }
};

// Upload avatar
const uploadAvatar = async (req, res) => {
  try {
    const userId = req.user.id;

    upload.single('avatar')(req, res, async (err) => {
      if (err) {
        return errorResponse(res, 'File upload error: ' + err.message, 400);
      }

      if (!req.file) {
        return errorResponse(res, 'No file uploaded', 400);
      }

      const avatarUrl = `/uploads/avatars/${req.file.filename}`;

      const { data: user, error } = await supabase
        .from('users')
        .update({ avatar_url: avatarUrl })
        .eq('id', userId)
        .select()
        .single();

      if (error) {
        return errorResponse(res, 'Failed to update avatar', 500);
      }

      successResponse(res, {
        user: {
          id: user.id,
          avatar_url: user.avatar_url
        }
      }, 'Avatar uploaded successfully');
    });

  } catch (error) {
    console.error('Upload avatar error:', error);
    errorResponse(res, 'Failed to upload avatar', 500);
  }
};

// Change password
const changePassword = async (req, res) => {
  try {
    const userId = req.user.id;
    const { current_password, new_password } = req.body;

    // Get current password hash
    const { data: user } = await supabase
      .from('users')
      .select('password_hash')
      .eq('id', userId)
      .single();

    // Verify current password
    const isCurrentPasswordValid = await comparePassword(current_password, user.password_hash);
    if (!isCurrentPasswordValid) {
      return errorResponse(res, 'Current password is incorrect', 400);
    }

    // Hash new password
    const newPasswordHash = await hashPassword(new_password);

    // Update password
    const { error } = await supabase
      .from('users')
      .update({ password_hash: newPasswordHash })
      .eq('id', userId);

    if (error) {
      return errorResponse(res, 'Failed to change password', 500);
    }

    successResponse(res, null, 'Password changed successfully');

  } catch (error) {
    console.error('Change password error:', error);
    errorResponse(res, 'Failed to change password', 500);
  }
};

// Get user notifications
const getNotifications = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    const { data: notifications, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      return errorResponse(res, 'Failed to get notifications', 500);
    }

    // Get total count
    const { count } = await supabase
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId);

    successResponse(res, {
      notifications,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),
        totalItems: count,
        itemsPerPage: parseInt(limit)
      }
    }, 'Notifications retrieved successfully');

  } catch (error) {
    console.error('Get notifications error:', error);
    errorResponse(res, 'Failed to get notifications', 500);
  }
};

module.exports = {
  getProfile,
  updateProfile,
  uploadAvatar,
  changePassword,
  getNotifications
};
