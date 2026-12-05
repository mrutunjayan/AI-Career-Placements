
import Notification from "../models/Notification.js";

// ================= CREATE NOTIFICATION =================
export const createNotification = async ({
  userId,
  title,
  message,
  type = "system",
  link = ""
}, io = null) => {
  try {
    const notification = await Notification.create({
      recipient: userId,
      title,
      message,
      type,
      link,
      isRead: false
    });

    // Send real-time notification if Socket.IO is available
    if (io) {
      io.to(userId.toString()).emit(
        "newNotification",
        notification
      );
    }

    return notification;

  } catch (error) {
    console.error("Notification Error:", error.message);
    throw error;
  }
};


// ================= SEND NOTIFICATION TO MULTIPLE USERS =================
export const createBulkNotifications = async (
  userIds,
  notificationData,
  io = null
) => {
  try {
    const notifications = await Notification.insertMany(
      userIds.map((userId) => ({
        recipient: userId,
        title: notificationData.title,
        message: notificationData.message,
        type: notificationData.type || "system",
        link: notificationData.link || "",
        isRead: false
      }))
    );

    if (io) {
      notifications.forEach((notification) => {
        io.to(notification.recipient.toString()).emit(
          "newNotification",
          notification
        );
      });
    }

    return notifications;

  } catch (error) {
    console.error("Bulk Notification Error:", error.message);
    throw error;
  }
};
