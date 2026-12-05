import { UserPlus, Upload, Sparkles, Rocket } from "lucide-react";

const steps = [
  {
    number: "01",
    icon: UserPlus,
    title: "Create your account",
    description:
      "Sign up and create your career profile with your education, skills, and interests.",
  },
  {
    number: "02",
    icon: Upload,
    title: "Upload your resume",
    description:
      "Upload your resume and let CareerAI analyze your strengths and improvement areas.",
  },
  {
    number: "03",
    icon: Sparkles,
    title: "Get AI recommendations",
    description:
      "Receive personalized job matches, skill suggestions, and interview preparation.",
  },
  {
    number: "04",
    icon: Rocket,
    title: "Apply and grow",
    description:
      "Apply for relevant opportunities, track your progress, and move toward your goals.",
  },
];

const HowItWorks = () => {
  return (
    <section
      id="how-it-works"
      className="bg-slate-50 px-6 py-24"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-bold uppercase tracking-widest text-indigo-600">
            Simple process
          </span>
          <h2 className="mt-4 text-3xl font-extrabold text-slate-950 sm:text-4xl">
            Start your career journey in four steps
          </h2>
          <p className="mt-5 text-lg text-slate-600">
            A simple and structured way to turn your career goals into action.
          </p>
        </div>

        <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => {
            const Icon = step.icon;

            return (
              <div
                key={step.number}
                className="relative rounded-2xl border border-slate-100 bg-white p-7 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="rounded-2xl bg-indigo-50 p-4 text-indigo-600">
                    <Icon size={26} />
                  </div>
                  <span className="text-3xl font-extrabold text-slate-100">
                    {step.number}
                  </span>
                </div>

                <h3 className="mt-7 text-xl font-bold text-slate-900">
                  {step.title}
                </h3>

                <p className="mt-3 leading-7 text-slate-600">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;