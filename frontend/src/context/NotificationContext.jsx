import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState
} from "react";
import api from "../services/api";
import useAuth from "../hooks/useAuth";
import { io } from "socket.io-client";

const socketUrl = import.meta.env.VITE_SOCKET_URL ||
  (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/api\/?$/, "");

export const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;

    let active = true;
    const loadNotifications = () => api.get("/notifications")
      .then(({ data }) => {
        if (active) {
          setNotifications(data.notifications || []);
          setError("");
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message || "Unable to load notifications.");
      });

    const socket = io(socketUrl, { withCredentials: true });
    socket.on("job:new", loadNotifications);
    loadNotifications();
    return () => {
      active = false;
      socket.disconnect();
    };
  }, [user]);

  const markAllRead = useCallback(async () => {
    await api.patch("/notifications/read");
    setNotifications((old) =>
      old.map((item) => ({ ...item, isRead: true }))
    );
  }, []);

  const value = useMemo(() => ({
    notifications: user ? notifications : [],
    error: user ? error : "",
    unreadCount: user ? notifications.filter((item) => !item.isRead).length : 0,
    markAllRead
  }), [user, notifications, error, markAllRead]);

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}
