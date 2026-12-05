import { X } from "lucide-react";

export default function Modal({
  open,
  onClose,
  title,
  children
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
      onMouseDown={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
        onMouseDown={event => event.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold">{title}</h2>

          <button onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}