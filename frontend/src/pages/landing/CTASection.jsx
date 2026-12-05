import { ArrowRight, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import useAuth from "../../hooks/useAuth";

const CTASection = () => {
  const { user } = useAuth();

  return (
    <section className="px-6 py-20">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-gradient-to-r from-indigo-600 via-indigo-600 to-violet-700 px-7 py-16 text-center shadow-2xl shadow-indigo-200 sm:px-16">
        <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full border border-white/10" />
        <div className="absolute -bottom-32 -right-20 h-80 w-80 rounded-full border border-white/10" />

        <div className="relative mx-auto max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-indigo-100">
            <Sparkles size={16} />
            Your future starts here
          </div>

          <h2 className="mt-7 text-3xl font-extrabold leading-tight text-white sm:text-5xl">
            Ready to take the next step in your career?
          </h2>

          <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-indigo-100">
            Create your free CareerAI account and start building the skills,
            confidence, and profile you need for your dream job.
          </p>

          <Link
            to={user ? `/${user.role}` : "/register"}
            className="mt-9 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-4 font-bold text-indigo-700 shadow-lg transition hover:-translate-y-1 hover:bg-indigo-50"
          >
            {user ? "Go to Dashboard" : "Create Free Account"}
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default CTASection;