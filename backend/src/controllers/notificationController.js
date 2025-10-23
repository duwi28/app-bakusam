const supabase = require('../config/database');
const { 
  successResponse, 
  errorResponse,
  paginate,
  paginationMeta
} = require('../utils/helpers');

// Get notifications
const getNotifications = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 20, type, is_read } = req.query;
    const { offset, limit: queryLimit } = paginate(page, limit);

    let query = supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .range(offset, offset + queryLimit - 1);

    if (type) {
      query = query.eq('type', type);
    }

    if (is_read !== undefined) {
      query = query.eq('is_read', is_read === 'true');
    }

    const { data: notifications, error } = await query;

    if (error) {
      return errorResponse(res, 'Failed to get notifications', 500);
    }

    // Get total count
    let countQuery = supabase
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId);

    if (type) {
      countQuery = countQuery.eq('type', type);
    }

    if (is_read !== undefined) {
      countQuery = countQuery.eq('is_read', is_read === 'true');
    }

    const { count } = await countQuery;

    successResponse(res, {
      notifications,
      pagination: paginationMeta(count, page, limit)
    }, 'Notifications retrieved successfully');

  } catch (error) {
    console.error('Get notifications error:', error);
    errorResponse(res, 'Failed to get notifications', 500);
  }
};

// Get unread count
const getUnreadCount = async (req, res) => {
  try {
    const userId = req.user.id;

    const { count, error } = await supabase
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('is_read', false);

    if (error) {
      return errorResponse(res, 'Failed to get unread count', 500);
    }

    successResponse(res, {
      unread_count: count || 0
    }, 'Unread count retrieved successfully');

  } catch (error) {
    console.error('Get unread count error:', error);
    errorResponse(res, 'Failed to get unread count', 500);
  }
};

// Mark notification as read
const markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const { data: notification, error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) {
      return errorResponse(res, 'Notification not found', 404);
    }

    successResponse(res, { notification }, 'Notification marked as read');

  } catch (error) {
    console.error('Mark as read error:', error);
    errorResponse(res, 'Failed to mark notification as read', 500);
  }
};

// Mark all notifications as read
const markAllAsRead = async (req, res) => {
  try {
    const userId = req.user.id;

    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', userId)
      .eq('is_read', false);

    if (error) {
      return errorResponse(res, 'Failed to mark all notifications as read', 500);
    }

    successResponse(res, null, 'All notifications marked as read');

  } catch (error) {
    console.error('Mark all as read error:', error);
    errorResponse(res, 'Failed to mark all notifications as read', 500);
  }
};

// Delete notification
const deleteNotification = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const { error } = await supabase
      .from('notifications')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);

    if (error) {
      return errorResponse(res, 'Failed to delete notification', 500);
    }

    successResponse(res, null, 'Notification deleted successfully');

  } catch (error) {
    console.error('Delete notification error:', error);
    errorResponse(res, 'Failed to delete notification', 500);
  }
};

module.exports = {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification
};
