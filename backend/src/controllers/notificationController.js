import { Notification, User } from '../models/index.js';
import { AppError } from '../utils/AppError.js';
import { getIO } from '../config/socket.js';
import { parsePositiveIntId } from '../utils/formatters.js';

export async function createNotification(req, res, next) {
  try {
    const data = req.validatedBody;
    const targetUser = await User.findByPk(data.userId);
    if (!targetUser) {
      throw new AppError('Target user not found.', 404);
    }

    const notification = await Notification.create({
      userId: data.userId,
      title: data.title,
      message: data.message,
      notificationType: data.notificationType,
    });

    const io = getIO();
    if (io) {
      io.to(`user:${data.userId}`).emit('notification:new', notification.toJSON());
    }

    res.status(201).json({
      success: true,
      message: 'Notification created.',
      notification: notification.toJSON(),
    });
  } catch (error) {
    next(error);
  }
}

export async function getMyNotifications(req, res, next) {
  try {
    const notifications = await Notification.findAll({
      where: { userId: req.user.id },
      order: [['createdDate', 'DESC']],
    });

    const unreadCount = notifications.filter((n) => !n.isRead).length;

    res.json({
      success: true,
      count: notifications.length,
      unreadCount,
      notifications,
    });
  } catch (error) {
    next(error);
  }
}

export async function markNotificationRead(req, res, next) {
  try {
    const id = parsePositiveIntId(req.params.id, 'notification ID');
    const notification = await Notification.findOne({
      where: { id, userId: req.user.id },
    });

    if (!notification) {
      throw new AppError('Notification not found.', 404);
    }

    await notification.update({ isRead: true });

    res.json({
      success: true,
      message: 'Notification marked as read.',
      notification: notification.toJSON(),
    });
  } catch (error) {
    next(error);
  }
}

export async function markAllNotificationsRead(req, res, next) {
  try {
    const [modifiedCount] = await Notification.update(
      { isRead: true },
      { where: { userId: req.user.id, isRead: false } },
    );

    res.json({
      success: true,
      message: 'All notifications marked as read.',
      modifiedCount,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteNotification(req, res, next) {
  try {
    const id = parsePositiveIntId(req.params.id, 'notification ID');
    const deletedCount = await Notification.destroy({
      where: { id, userId: req.user.id },
    });

    if (deletedCount === 0) {
      throw new AppError('Notification not found.', 404);
    }

    res.json({
      success: true,
      message: 'Notification deleted.',
    });
  } catch (error) {
    next(error);
  }
}
