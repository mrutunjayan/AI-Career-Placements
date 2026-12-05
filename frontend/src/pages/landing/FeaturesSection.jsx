import {
  FileSearch,
  BriefcaseBusiness,
  BrainCircuit,
  Target,
  GraduationCap,
  BarChart3,
} from "lucide-react";

const features = [
  {
    icon: FileSearch,
    title: "AI Resume Analyzer",
    description:
      "Analyze your resume, identify missing keywords, and get actionable suggestions to improve your profile.",
    color: "bg-indigo-50 text-indigo-600",
  },
  {
    icon: BriefcaseBusiness,
    title: "Smart Job Matching",
    description:
      "Discover relevant job opportunities based on your skills, experience, interests, and career goals.",
    color: "bg-violet-50 text-violet-600",
  },
  {
    icon: BrainCircuit,
    title: "AI Mock Interviews",
    description:
      "Practice technical and HR interviews with AI-generated questions and personalized feedback.",
    color: "bg-blue-50 text-blue-600",
  },
  {
    icon: Target,
    title: "Skill Gap Analysis",
    description:
      "Understand which skills you need to improve and focus on the areas that matter for your target role.",
    color: "bg-rose-50 text-rose-600",
  },
  {
    icon: GraduationCap,
    title: "Learning Roadmaps",
    description:
      "Follow structured learning paths to build in-demand skills and become job-ready step by step.",
    color: "bg-amber-50 text-amber-600",
  },
  {
    icon: BarChart3,
    title: "Placement Tracking",
    description:
      "Track applications, interview progress, and career preparation from one organized dashboard.",
    color: "bg-emerald-50 text-emerald-600",
  },
];

const FeaturesSection = () => {
  return (
    <section id="features" className="bg-white px-6 py-24">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-bold uppercase tracking-widest text-indigo-600">
            Powerful features
          </span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
            Everything you need to build your career
          </h2>
          <p className="mt-5 text-lg leading-8 text-slate-600">
            One intelligent platform to help you prepare, apply, practice, and
            move closer to your dream job.
          </p>
        </div>

        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <div
                key={feature.title}
                className="group rounded-2xl border border-slate-100 bg-white p-8 shadow-sm transition duration-300 hover:-translate-y-2 hover:border-indigo-100 hover:shadow-xl hover:shadow-indigo-100/50"
              >
                <div
                  className={`inline-flex rounded-2xl p-4 ${feature.color}`}
                >
                  <Icon size={27} />
                </div>

                <h3 className="mt-6 text-xl font-bold text-slate-900">
                  {feature.title}
                </h3>

                <p className="mt-3 leading-7 text-slate-600">
                  {feature.description}
                </p>

                <div className="mt-6 text-sm font-semibold text-indigo-600 transition group-hover:translate-x-1">
                  Explore feature →
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;