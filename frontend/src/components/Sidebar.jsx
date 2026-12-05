import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  UserRound,
  BriefcaseBusiness,
  FileText,
  BrainCircuit,
  GraduationCap,
  Users,
  X,
  MessageCircle
} from "lucide-react";

const menus = {
  student: [
    ["Overview", "/student", LayoutDashboard],
    ["My Profile", "/student/profile", UserRound],
    ["Applications", "/student/applications", BriefcaseBusiness],
    ["Recommended Jobs", "/student/recommended-jobs", BriefcaseBusiness],
    ["Messages", "/student/messages", MessageCircle],
    ["My Skills", "/student/skills", GraduationCap],
    ["Resume Analyzer", "/resume", FileText],
    ["Mock Interviews", "/interview", BrainCircuit],
    ["Skill Roadmap", "/skills", GraduationCap],
    ["Notifications", "/student/notifications", Users],
    ["Career Assistant", "/assistant", MessageCircle]
  ],

  recruiter: [
    ["Overview", "/recruiter", LayoutDashboard],
    ["Post a Job", "/recruiter/post-job", BriefcaseBusiness],
    ["Manage Jobs", "/recruiter/jobs", BriefcaseBusiness],
    ["Applicants", "/recruiter/applicants", Users],
    ["Messages", "/recruiter/messages", MessageCircle]
  ],

  admin: [
    ["Overview", "/admin", LayoutDashboard],
    ["Students", "/admin/students", Users],
    ["Recruiters", "/admin/recruiters", Users],
    ["Jobs", "/admin/jobs", BriefcaseBusiness],
    ["Placement Drives", "/admin/drives", GraduationCap],
    ["Analytics", "/admin/analytics", LayoutDashboard]
  ]
};

export default function Sidebar({
  role = "student",
  open = false,
  onClose = () => {}
}) {
  const links = menus[role] || menus.student;

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          ${open ? "fixed inset-y-0 left-0 z-50 flex" : "hidden"}
          w-72 shrink-0 flex-col border-r border-slate-200
          bg-white p-5 lg:sticky lg:top-[72px] lg:flex
          lg:h-[calc(100vh-72px)]
        `}
      >
        <div className="mb-7 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
              {role} workspace
            </p>
            <h2 className="mt-1 text-lg font-extrabold">Workspace</h2>
          </div>

          <button className="lg:hidden" onClick={onClose}>
            <X />
          </button>
        </div>

        <nav className="flex-1 space-y-1">
          {links.map(([label, path, Icon]) => (
            <NavLink
              key={path}
              to={path}
              end={path === `/${role}`}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${
                  isActive
                    ? "bg-brand-50 text-brand-700"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="rounded-2xl bg-gradient-to-br from-brand-600 to-violet-600 p-4 text-white">
          <p className="font-bold">Keep growing ✨</p>
          <p className="mt-1 text-xs leading-5 text-indigo-100">
            Small steps today create big career opportunities.
          </p>
        </div>
      </aside>
    </>
  );
}