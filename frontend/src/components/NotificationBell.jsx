import { Bell } from "lucide-react";
import { useContext } from "react";
import { Link } from "react-router-dom";
import { NotificationContext } from "../context/NotificationContext";
import useAuth from "../hooks/useAuth";

export default function NotificationBell() {
  const context = useContext(NotificationContext);
  const { user } = useAuth();

  if (user?.role !== "student") return null;

  return (
    <Link
      to="/student/notifications"
      className="relative rounded-xl p-2.5 text-slate-500 hover:bg-slate-100"
      aria-label="Notifications"
    >
      <Bell size={19} />

      {context?.unreadCount > 0 && (
        <span className="absolute right-1 top-1 min-w-4 rounded-full bg-rose-500 px-1 text-center text-[10px] font-bold leading-4 text-white">
          {context.unreadCount}
        </span>
      )}
    </Link>
  );
}