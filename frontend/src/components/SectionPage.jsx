import { Search, Plus, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

export default function SectionPage({
  title,
  subtitle,
  action,
  actionTo,
  onAction,
  stats = [],
  items = [],
  children
}) {
  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">CareerAI workspace</p>

          <h1 className="mt-2 font-heading text-3xl font-extrabold text-slate-900">
            {title}
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            {subtitle}
          </p>
        </div>

        {action && (actionTo ? (
          <Link to={actionTo} className="btn-primary">
            <Plus size={17} />
            {action}
          </Link>
        ) : onAction ? (
          <button type="button" className="btn-primary" onClick={onAction}>
            <Plus size={17} />
            {action}
          </button>
        ) : null)}
      </div>

      {stats.length > 0 && (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map(([label, value, note]) => (
            <div key={label} className="surface p-5">
              <p className="text-sm text-slate-500">{label}</p>

              <p className="mt-3 text-3xl font-extrabold text-slate-900">
                {value}
              </p>

              <p className="mt-2 text-xs font-semibold text-emerald-600">
                {note}
              </p>
            </div>
          ))}
        </div>
      )}

      {children}

      {items.length > 0 && (
        <div className="surface mt-7 overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-bold">Recent activity</h2>

            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-3 text-slate-400"
              />

              <input
                className="input py-2 pl-9 sm:w-64"
                placeholder="Search..."
              />
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {items.map((item, index) => (
              <div key={index} className="flex items-center gap-4 p-5">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-sm font-bold text-brand-700">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">
                    {item}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    Updated recently
                  </p>
                </div>

                <ArrowUpRight size={17} className="text-slate-400" />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}