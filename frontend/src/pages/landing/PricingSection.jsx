import { Check, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

const plans = [
  {
    name: "Free",
    description: "Get started with essential career tools.",
    price: "₹0",
    period: "forever",
    popular: false,
    features: [
      "Create your career profile",
      "Basic resume analysis",
      "Browse job opportunities",
      "Track job applications",
      "Basic career dashboard",
    ],
  },
  {
    name: "Pro",
    description: "Unlock more tools for serious preparation.",
    price: "Coming soon",
    period: "",
    popular: true,
    features: [
      "Advanced AI resume analysis",
      "AI mock interview practice",
      "Personalized skill gap analysis",
      "Smart job recommendations",
      "Personalized learning roadmaps",
      "Detailed career insights",
    ],
  },
];

const PricingSection = () => {
  return (
    <section id="pricing" className="bg-slate-50 px-6 py-24">
      <div className="mx-auto max-w-5xl">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-bold uppercase tracking-widest text-indigo-600">
            Simple pricing
          </span>
          <h2 className="mt-4 text-3xl font-extrabold text-slate-950 sm:text-4xl">
            Choose your career growth plan
          </h2>
          <p className="mt-5 text-lg text-slate-600">
            Start for free. Explore more tools as your career goals grow.
          </p>
        </div>

        <div className="mt-14 grid gap-7 md:grid-cols-2">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative rounded-3xl border bg-white p-8 shadow-sm ${
                plan.popular
                  ? "border-indigo-500 shadow-xl shadow-indigo-100"
                  : "border-slate-200"
              }`}
            >
              {plan.popular && (
                <span className="absolute -top-3 right-7 rounded-full bg-indigo-600 px-4 py-1.5 text-xs font-bold text-white">
                  <Sparkles className="mr-1 inline" size={13} />
                  Coming soon
                </span>
              )}

              <h3 className="text-2xl font-bold text-slate-900">
                {plan.name}
              </h3>

              <p className="mt-2 text-slate-600">{plan.description}</p>

              <div className="mt-7 flex items-end gap-2">
                <span className="text-4xl font-extrabold text-slate-950">
                  {plan.price}
                </span>
                {plan.period && (
                  <span className="pb-1 text-slate-500">
                    / {plan.period}
                  </span>
                )}
              </div>

              <Link
                to="/register"
                className={`mt-8 block rounded-xl px-5 py-3.5 text-center font-semibold transition ${
                  plan.popular
                    ? "bg-indigo-600 text-white hover:bg-indigo-700"
                    : "border border-slate-200 bg-white text-slate-800 hover:border-indigo-300 hover:text-indigo-600"
                }`}
              >
                Get Started
              </Link>

              <div className="mt-8 border-t border-slate-100 pt-7">
                <p className="font-semibold text-slate-900">
                  What's included
                </p>

                <ul className="mt-5 space-y-4">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-3 text-sm text-slate-600"
                    >
                      <Check
                        size={18}
                        className="mt-0.5 shrink-0 text-emerald-500"
                      />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PricingSection;