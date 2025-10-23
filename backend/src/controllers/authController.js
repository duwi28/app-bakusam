const supabase = require('../config/database');
const { 
  hashPassword, 
  comparePassword, 
  generateToken, 
  generateOTP,
  successResponse, 
  errorResponse,
  formatPhoneNumber,
  isValidEmail
} = require('../utils/helpers');

// Register new user
const register = async (req, res) => {
  try {
    const { email, phone, password, full_name, date_of_birth, gender } = req.body;

    // Check if user already exists
    const { data: existingUser } = await supabase
      .from('users')
      .select('email, phone')
      .or(`email.eq.${email},phone.eq.${formatPhoneNumber(phone)}`)
      .single();

    if (existingUser) {
      if (existingUser.email === email) {
        return errorResponse(res, 'Email already registered', 400);
      }
      if (existingUser.phone === formatPhoneNumber(phone)) {
        return errorResponse(res, 'Phone number already registered', 400);
      }
    }

    // Hash password
    const passwordHash = await hashPassword(password);

    // Create user
    const { data: user, error } = await supabase
      .from('users')
      .insert({
        email,
        phone: formatPhoneNumber(phone),
        password_hash: passwordHash,
        full_name,
        date_of_birth,
        gender,
        role: 'passenger' // Default role
      })
      .select()
      .single();

    if (error) {
      return errorResponse(res, 'Failed to create user', 500);
    }

    // Create passenger profile
    await supabase
      .from('passengers')
      .insert({
        user_id: user.id
      });

    // Generate verification code
    const verificationCode = generateOTP();
    
    // Store verification code in Redis (you can implement this)
    // For now, we'll just log it
    console.log(`Verification code for ${phone}: ${verificationCode}`);

    // Send SMS (implement SMS service)
    // await sendSMS(phone, `Your verification code: ${verificationCode}`);

    successResponse(res, {
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        full_name: user.full_name,
        role: user.role,
        is_verified: user.is_verified
      },
      message: 'Registration successful. Please verify your phone number.'
    }, 'User registered successfully', 201);

  } catch (error) {
    console.error('Register error:', error);
    errorResponse(res, 'Registration failed', 500);
  }
};

// Login user
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (error || !user) {
      return errorResponse(res, 'Invalid email or password', 401);
    }

    if (!user.is_active) {
      return errorResponse(res, 'Account is deactivated', 401);
    }

    // Check password
    const isPasswordValid = await comparePassword(password, user.password_hash);
    if (!isPasswordValid) {
      return errorResponse(res, 'Invalid email or password', 401);
    }

    // Generate token
    const token = generateToken(user.id, user.role);

    // Get additional profile data based on role
    let profile = null;
    if (user.role === 'driver') {
      const { data: driver } = await supabase
        .from('drivers')
        .select('*')
        .eq('user_id', user.id)
        .single();
      profile = driver;
    } else if (user.role === 'passenger') {
      const { data: passenger } = await supabase
        .from('passengers')
        .select('*')
        .eq('user_id', user.id)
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
        role: user.role,
        is_verified: user.is_verified,
        profile
      },
      token
    }, 'Login successful');

  } catch (error) {
    console.error('Login error:', error);
    errorResponse(res, 'Login failed', 500);
  }
};

// Verify phone number
const verifyPhone = async (req, res) => {
  try {
    const { phone, verification_code } = req.body;

    // In a real implementation, you would check the verification code from Redis
    // For now, we'll accept any 6-digit code
    if (verification_code.length !== 6 || !/^\d+$/.test(verification_code)) {
      return errorResponse(res, 'Invalid verification code', 400);
    }

    // Update user verification status
    const { error } = await supabase
      .from('users')
      .update({ is_verified: true })
      .eq('phone', formatPhoneNumber(phone));

    if (error) {
      return errorResponse(res, 'Failed to verify phone number', 500);
    }

    successResponse(res, null, 'Phone number verified successfully');

  } catch (error) {
    console.error('Verify phone error:', error);
    errorResponse(res, 'Phone verification failed', 500);
  }
};

// Resend verification code
const resendVerification = async (req, res) => {
  try {
    const { phone } = req.body;

    // Generate new verification code
    const verificationCode = generateOTP();
    
    // Store verification code in Redis
    console.log(`New verification code for ${phone}: ${verificationCode}`);

    // Send SMS
    // await sendSMS(phone, `Your verification code: ${verificationCode}`);

    successResponse(res, null, 'Verification code sent successfully');

  } catch (error) {
    console.error('Resend verification error:', error);
    errorResponse(res, 'Failed to resend verification code', 500);
  }
};

// Forgot password
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    // Find user
    const { data: user } = await supabase
      .from('users')
      .select('id, email, full_name')
      .eq('email', email)
      .single();

    if (!user) {
      return errorResponse(res, 'Email not found', 404);
    }

    // Generate reset token
    const resetToken = generateOTP(8);
    
    // Store reset token (implement Redis storage)
    console.log(`Reset token for ${email}: ${resetToken}`);

    // Send email with reset link
    // await sendEmail(email, 'Password Reset', `Your reset token: ${resetToken}`);

    successResponse(res, null, 'Password reset instructions sent to your email');

  } catch (error) {
    console.error('Forgot password error:', error);
    errorResponse(res, 'Failed to process password reset', 500);
  }
};

// Reset password
const resetPassword = async (req, res) => {
  try {
    const { email, reset_token, new_password } = req.body;

    // Verify reset token (implement Redis verification)
    // For now, we'll accept any 8-character token
    if (!reset_token || reset_token.length !== 8) {
      return errorResponse(res, 'Invalid reset token', 400);
    }

    // Hash new password
    const passwordHash = await hashPassword(new_password);

    // Update password
    const { error } = await supabase
      .from('users')
      .update({ password_hash: passwordHash })
      .eq('email', email);

    if (error) {
      return errorResponse(res, 'Failed to reset password', 500);
    }

    successResponse(res, null, 'Password reset successfully');

  } catch (error) {
    console.error('Reset password error:', error);
    errorResponse(res, 'Password reset failed', 500);
  }
};

// Logout user
const logout = async (req, res) => {
  try {
    // In a real implementation, you would blacklist the token
    // For now, we'll just return success
    successResponse(res, null, 'Logged out successfully');

  } catch (error) {
    console.error('Logout error:', error);
    errorResponse(res, 'Logout failed', 500);
  }
};

// Get user profile
const getProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get user data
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
    const { full_name, date_of_birth, gender, avatar_url } = req.body;

    const updateData = {};
    if (full_name) updateData.full_name = full_name;
    if (date_of_birth) updateData.date_of_birth = date_of_birth;
    if (gender) updateData.gender = gender;
    if (avatar_url) updateData.avatar_url = avatar_url;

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

// Refresh token
const refreshToken = async (req, res) => {
  try {
    const userId = req.user.id;
    const role = req.user.role;

    // Generate new token
    const token = generateToken(userId, role);

    successResponse(res, { token }, 'Token refreshed successfully');

  } catch (error) {
    console.error('Refresh token error:', error);
    errorResponse(res, 'Failed to refresh token', 500);
  }
};

module.exports = {
  register,
  login,
  verifyPhone,
  resendVerification,
  forgotPassword,
  resetPassword,
  logout,
  getProfile,
  updateProfile,
  changePassword,
  refreshToken
};
