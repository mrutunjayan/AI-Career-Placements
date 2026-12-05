
import { Link } from "react-router-dom";
import { BriefcaseBusiness } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="page-wrap py-12">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">

          {/* Brand */}
          <div>
            <Link to="/" className="mb-4 flex items-center gap-2">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white">
                <BriefcaseBusiness size={22} />
              </span>

              <span className="text-xl font-extrabold text-slate-900">
                Career<span className="text-brand-600">AI</span>
              </span>
            </Link>

            <p className="max-w-xs text-sm leading-6 text-slate-500">
              Empowering students to build their careers with AI-powered
              resume analysis, interview preparation and job recommendations.
            </p>

            {/* Social Links */}
            <div className="mt-5 flex gap-4 text-sm font-semibold">
              <a href="https://github.com" target="_blank" rel="noreferrer"
                className="text-slate-500 hover:text-brand-600">
                GitHub
              </a>

              <a href="https://linkedin.com" target="_blank" rel="noreferrer"
                className="text-slate-500 hover:text-brand-600">
                LinkedIn
              </a>

              <a href="https://twitter.com" target="_blank" rel="noreferrer"
                className="text-slate-500 hover:text-brand-600">
                Twitter
              </a>
            </div>
          </div>

          {/* Platform */}
          <div>
            <h3 className="mb-4 font-bold text-slate-900">Platform</h3>

            <ul className="space-y-3 text-sm text-slate-500">
              <li><Link to="/jobs" className="hover:text-brand-600">Find Jobs</Link></li>
              <li><Link to="/resume" className="hover:text-brand-600">Resume Analyzer</Link></li>
              <li><Link to="/interview" className="hover:text-brand-600">AI Mock Interview</Link></li>
              <li><Link to="/skills" className="hover:text-brand-600">Skill Roadmap</Link></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="mb-4 font-bold text-slate-900">Company</h3>

            <ul className="space-y-3 text-sm text-slate-500">
              <li><Link to="/" className="hover:text-brand-600">About Us</Link></li>
              <li><Link to="/" className="hover:text-brand-600">Features</Link></li>
              <li><Link to="/" className="hover:text-brand-600">Contact</Link></li>
            </ul>
          </div>

          {/* Get Started */}
          <div>
            <h3 className="mb-4 font-bold text-slate-900">Get Started</h3>

            <p className="mb-4 text-sm leading-6 text-slate-500">
              Start building your professional future with CareerAI.
            </p>

            <Link to="/register" className="btn-primary">
              Create Free Account
            </Link>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-10 flex flex-col justify-between gap-3 border-t border-slate-100 pt-6 text-sm text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} CareerAI. All rights reserved.</p>
          <p>Built to empower your career journey.</p>
        </div>
      </div>
    </footer>
  );
}
