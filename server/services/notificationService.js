const { Notification } = require('../models');
const { paginate } = require('../utils/paginate');
const config = require('../config');

/**
 * Create a notification (fire-and-forget safe — never throws).
 */
const create = async ({ userId, type, message, referenceId, referenceType }) => {
  try {
    if (!userId || !type || !message) return null;
    const notification = await Notification.create({
      userId,
      type,
      message,
      referenceId: referenceId || null,
      referenceType: referenceType || null,
    });
    return notification;
  } catch (err) {
    console.error('[Notification] create failed:', err.message);
    return null;
  }
};

/**
 * List notifications for a user (paginated).
 */
const list = async (userId, { page, limit }) => {
  const filter = { userId };
  const query = Notification.find(filter).sort({ createdAt: -1 });
  const { query: paginatedQuery, page: p, limit: l } = paginate(
    query, page, limit, config.maxPageSize
  );
  const [notifications, total, unreadCount] = await Promise.all([
    paginatedQuery,
    Notification.countDocuments(filter),
    Notification.countDocuments({ userId, isRead: false }),
  ]);
  return { notifications, page: p, limit: l, total, unreadCount };
};

/**
 * Mark a single notification as read.
 */
const markRead = async (notificationId, userId) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: notificationId, userId },
    { isRead: true },
    { new: true }
  );
  return notification;
};

/**
 * Mark all notifications as read for a user.
 */
const markAllRead = async (userId) => {
  const result = await Notification.updateMany(
    { userId, isRead: false },
    { isRead: true }
  );
  return { modifiedCount: result.modifiedCount };
};

/**
 * Get unread count for a user.
 */
const getUnreadCount = async (userId) => {
  const count = await Notification.countDocuments({ userId, isRead: false });
  return count;
};

module.exports = { create, list, markRead, markAllRead, getUnreadCount };
