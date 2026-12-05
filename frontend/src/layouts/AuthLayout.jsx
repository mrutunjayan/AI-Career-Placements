import { Link, Outlet } from "react-router-dom";
import { Sparkles } from "lucide-react";

export default function AuthLayout() {
  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-2">
      <section className="hidden flex-col justify-between bg-gradient-to-br from-indigo-700 via-brand-600 to-violet-700 p-12 text-white lg:flex">
        <Link to="/" className="flex items-center gap-2 text-2xl font-extrabold">
          <Sparkles />
          CareerAI
        </Link>

        <div className="max-w-lg">
          <p className="text-sm font-bold uppercase tracking-[.2em] text-indigo-200">
            Your future starts here
          </p>

          <h1 className="mt-5 font-heading text-5xl font-extrabold leading-tight">
            Turn your potential into your next opportunity.
          </h1>

          <p className="mt-5 text-lg text-indigo-100">
            AI-powered tools to help you prepare, grow, and get hired.
          </p>
        </div>

        <p className="text-sm text-indigo-200">
          © {new Date().getFullYear()} CareerAI
        </p>
      </section>

      <section className="flex items-center justify-center p-5 sm:p-10">
        <div className="w-full max-w-md">
          <Link to="/" className="mb-8 inline-block text-xl font-extrabold lg:hidden">
            Career<span className="text-brand-600">AI</span>
          </Link>
          <Outlet />
        </div>
      </section>
    </div>
  );
}