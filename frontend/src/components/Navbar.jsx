import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X, Sparkles } from "lucide-react";

import useAuth from "../hooks/useAuth";
import NotificationBell from "./NotificationBell";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();

  const links = [
    ["Features", "/#features"],
    ["How it works", "/#how-it-works"],
    ["Pricing", "/#pricing"]
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur-xl">
      <div className="page-wrap flex min-h-[72px] items-center justify-between">

        <Link to="/" className="flex items-center gap-2 text-xl font-extrabold">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-600 text-white">
            <Sparkles size={20} />
          </span>
          Career<span className="text-brand-600">AI</span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {links.map(([label, path]) => (
            <a
              key={label}
              href={path}
              className="text-sm font-semibold text-slate-600 hover:text-brand-600"
            >
              {label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-4 md:flex">
          {user ? (
            <>
              <NotificationBell />

              <Link to={`/${user.role}`} className="btn-primary">
                Dashboard
              </Link>

              <button
                onClick={logout}
                className="text-sm font-semibold text-slate-500"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-semibold">
                Login
              </Link>

              <Link to="/register" className="btn-primary">
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          className="md:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {open && (
        <div className="border-t bg-white p-5 md:hidden">
          <div className="flex flex-col gap-5">
            {links.map(([label, path]) => (
              <a key={label} href={path} onClick={() => setOpen(false)}>
                {label}
              </a>
            ))}

            {user ? (
              <>
                <Link to={`/${user.role}`} onClick={() => setOpen(false)}>
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    logout();
                  }}
                  className="text-left"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setOpen(false)}>Login</Link>
                <Link
                  to="/register"
                  onClick={() => setOpen(false)}
                  className="btn-primary"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}