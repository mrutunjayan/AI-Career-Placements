import { Star, Quote } from "lucide-react";

const testimonials = [
  {
    name: "Priya Sharma",
    role: "Computer Science Student",
    initials: "PS",
    color: "bg-violet-100 text-violet-700",
    review:
      "The resume analyzer helped me understand what was missing from my resume. The suggestions made my profile much stronger.",
  },
  {
    name: "Rahul Verma",
    role: "Aspiring Software Developer",
    initials: "RV",
    color: "bg-blue-100 text-blue-700",
    review:
      "Practicing with AI mock interviews helped me become more confident. I really like the personalized feedback.",
  },
  {
    name: "Ananya Das",
    role: "Final Year Student",
    initials: "AD",
    color: "bg-emerald-100 text-emerald-700",
    review:
      "I can track my job applications and identify the skills I need to improve. Everything is organized in one place.",
  },
];

const Testimonials = () => {
  return (
    <section id="testimonials" className="bg-white px-6 py-24">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-bold uppercase tracking-widest text-indigo-600">
            Student stories
          </span>
          <h2 className="mt-4 text-3xl font-extrabold text-slate-950 sm:text-4xl">
            Built to support your next big step
          </h2>
          <p className="mt-5 text-lg text-slate-600">
            See how students can use CareerAI to prepare for their careers.
          </p>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {testimonials.map((item) => (
            <article
              key={item.name}
              className="rounded-2xl border border-slate-100 bg-white p-8 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <Quote size={30} className="text-indigo-200" />

              <div className="mt-5 flex gap-1 text-amber-400">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} size={16} fill="currentColor" />
                ))}
              </div>

              <p className="mt-5 min-h-28 leading-7 text-slate-600">
                “{item.review}”
              </p>

              <div className="mt-7 flex items-center gap-3 border-t border-slate-100 pt-6">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-full font-bold ${item.color}`}
                >
                  {item.initials}
                </div>

                <div>
                  <h3 className="font-bold text-slate-900">{item.name}</h3>
                  <p className="mt-1 text-sm text-slate-500">{item.role}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;