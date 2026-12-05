import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { Bell, Check, LoaderCircle } from "lucide-react";
import { NotificationContext } from "../../context/NotificationContext";
import SectionPage from "../../components/SectionPage";

export default function Notifications() {
  const context = useContext(NotificationContext);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const markAllRead = async () => {
    try {
      setSaving(true);
      setError("");
      await context.markAllRead();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Unable to update notifications."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <SectionPage
      title="Notifications"
      subtitle="Stay up to date on your resume analysis and job applications."
    >
      <div className="mt-6 flex justify-end">
        <button
          type="button"
          onClick={markAllRead}
          disabled={saving || !context?.unreadCount}
          className="btn-secondary inline-flex items-center gap-2"
        >
          {saving ? <LoaderCircle size={16} className="animate-spin" /> : <Check size={16} />}
          Mark all as read
        </button>
      </div>

      {(context?.error || error) && (
        <p role="alert" className="mt-4 text-sm text-rose-700">
          {error || context.error}
        </p>
      )}

      {context?.notifications.length ? (
        <div className="mt-4 space-y-3">
          {context.notifications.map((notification) => (
            <Link
              key={notification._id}
              to={notification.link || "/student"}
              className={`surface flex gap-4 p-5 transition hover:border-brand-300 ${
                notification.isRead ? "opacity-75" : "border-brand-200"
              }`}
            >
              <Bell className="mt-1 shrink-0 text-brand-600" size={18} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap justify-between gap-2">
                  <h2 className="font-bold text-slate-900">{notification.title}</h2>
                  <time className="text-xs text-slate-500">
                    {new Date(notification.createdAt).toLocaleDateString()}
                  </time>
                </div>
                <p className="mt-1 text-sm text-slate-600">{notification.message}</p>
              </div>
              {!notification.isRead && (
                <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-brand-600" />
              )}
            </Link>
          ))}
        </div>
      ) : (
        <div className="surface mt-4 p-8 text-center text-sm text-slate-500">
          You’re all caught up. New updates will appear here.
        </div>
      )}
    </SectionPage>
  );
}
