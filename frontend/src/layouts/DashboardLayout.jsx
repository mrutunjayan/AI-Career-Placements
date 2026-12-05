import { Outlet } from "react-router-dom";
import { useState } from "react";
import { Menu } from "lucide-react";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

export default function DashboardLayout({ role }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Navbar />

      <div className="flex min-h-[calc(100vh-72px)]">
        <Sidebar
          role={role}
          open={open}
          onClose={() => setOpen(false)}
        />

        <main className="min-w-0 flex-1 bg-slate-50">
          <div className="page-wrap py-6 sm:py-9">
            <button
              onClick={() => setOpen(true)}
              className="mb-5 inline-flex items-center gap-2 rounded-lg border bg-white px-3 py-2 text-sm lg:hidden"
            >
              <Menu size={17} />
              Menu
            </button>

            <Outlet />
          </div>
        </main>
      </div>
    </>
  );
}