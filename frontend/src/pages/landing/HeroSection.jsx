import { Link } from "react-router-dom";
import {
  ArrowRight,
  Play,
  Sparkles,
  CheckCircle2,
  TrendingUp,
  FileText,
  BriefcaseBusiness,
  BrainCircuit,
} from "lucide-react";
import useAuth from "../../hooks/useAuth";

const HeroSection = () => {
  const { user } = useAuth();

  return (
    <section className="relative isolate overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-violet-50">
      <div className="absolute -left-32 top-20 -z-10 h-72 w-72 rounded-full bg-indigo-200/40 blur-3xl" />
      <div className="absolute -right-32 bottom-0 -z-10 h-96 w-96 rounded-full bg-violet-200/40 blur-3xl" />

      <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 py-20 lg:grid-cols-2 lg:px-8 lg:py-28">
        {/* Left content */}
        <div>
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white/80 px-4 py-2 text-sm font-semibold text-indigo-700 shadow-sm">
            <Sparkles size={16} />
            AI-powered career platform
            <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs">
              New
            </span>
          </div>

          <h1 className="max-w-2xl text-4xl font-extrabold leading-tight tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
            Your career journey,
            <span className="block bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              powered by AI.
            </span>
          </h1>

          <p className="mt-7 max-w-xl text-lg leading-8 text-slate-600">
            Build a stronger resume, discover the right opportunities, improve
            your skills, and prepare for interviews with your personal AI
            career assistant.
          </p>

          <div className="mt-9 flex flex-col gap-4 sm:flex-row">
            <Link
              to={user ? `/${user.role}` : "/register"}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-7 py-4 font-semibold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-1 hover:bg-indigo-700"
            >
              {user ? "Go to Dashboard" : "Get Started Free"}
              <ArrowRight size={18} />
            </Link>

            <a
              href="#how-it-works"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-7 py-4 font-semibold text-slate-700 transition hover:border-indigo-200 hover:text-indigo-600"
            >
              <Play size={17} />
              How it works
            </a>
          </div>

          <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-600">
            <span className="flex items-center gap-2">
              <CheckCircle2 size={17} className="text-emerald-500" />
              Free to get started
            </span>
            <span className="flex items-center gap-2">
              <CheckCircle2 size={17} className="text-emerald-500" />
              AI-powered insights
            </span>
          </div>
        </div>

        {/* Right dashboard preview */}
        <div className="relative mx-auto w-full max-w-xl">
          <div className="absolute -inset-5 rounded-[2rem] bg-gradient-to-br from-indigo-200/60 to-violet-200/60 blur-2xl" />

          <div className="relative rounded-3xl border border-white bg-white p-5 shadow-2xl shadow-indigo-200/50 sm:p-7">
            <div className="flex items-center justify-between border-b border-slate-100 pb-5">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  CareerAI Dashboard
                </p>
                <h3 className="mt-1 text-xl font-bold text-slate-900">
                  Welcome back, Alex!
                </h3>
              </div>
              <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                <BrainCircuit size={25} />
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4">
              <div className="rounded-2xl bg-indigo-50 p-4">
                <div className="flex items-center justify-between">
                  <FileText className="text-indigo-600" size={21} />
                  <span className="text-xs font-semibold text-emerald-600">
                    +12%
                  </span>
                </div>
                <p className="mt-4 text-2xl font-bold text-slate-900">86%</p>
                <p className="mt-1 text-xs text-slate-500">Resume score</p>
              </div>

              <div className="rounded-2xl bg-violet-50 p-4">
                <BriefcaseBusiness className="text-violet-600" size={21} />
                <p className="mt-4 text-2xl font-bold text-slate-900">24</p>
                <p className="mt-1 text-xs text-slate-500">Matched jobs</p>
              </div>
            </div>

            <div className="mt-5 rounded-2xl border border-slate-100 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Career readiness
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Your overall preparation score
                  </p>
                </div>
                <span className="text-xl font-bold text-indigo-600">78%</span>
              </div>

              <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full w-[78%] rounded-full bg-gradient-to-r from-indigo-500 to-violet-500" />
              </div>

              <div className="mt-4 flex items-center gap-2 text-xs text-emerald-600">
                <TrendingUp size={15} />
                You're making great progress!
              </div>
            </div>

            <div className="mt-5 rounded-2xl bg-slate-50 p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-900">
                  Recommended for you
                </p>
                <span className="text-xs font-medium text-indigo-600">
                  View all
                </span>
              </div>

              <div className="mt-4 flex items-center gap-3">
                <div className="rounded-xl bg-white p-3 shadow-sm">
                  <BriefcaseBusiness size={20} className="text-indigo-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-800">
                    Junior Full Stack Developer
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Technology Company · Remote
                  </p>
                </div>
                <span className="rounded-lg bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700">
                  95% match
                </span>
              </div>
            </div>
          </div>

          <div className="absolute -left-7 top-24 hidden items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-xl sm:flex">
            <div className="rounded-xl bg-emerald-50 p-2 text-emerald-600">
              <CheckCircle2 size={22} />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">
                Resume analyzed!
              </p>
              <p className="text-xs text-slate-500">Your score improved</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;