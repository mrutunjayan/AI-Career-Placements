import { Link } from "react-router-dom";
import { MailCheck } from "lucide-react";

export default function VerifyEmail() {
  return (
    <div className="text-center">
      <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-brand-50 text-brand-600">
        <MailCheck size={32} />
      </div>

      <h1 className="mt-6 text-3xl font-extrabold">Verify your email</h1>

      <p className="mt-3 text-sm leading-6 text-slate-500">
        Check your inbox for a verification link to activate your CareerAI account.
      </p>

      <button
        className="btn-primary mt-7 w-full"
        onClick={() => alert("Connect this button to your resend verification API.")}
      >
        Resend verification email
      </button>

      <Link to="/login" className="mt-6 inline-block text-sm font-semibold text-brand-600">
        Back to login
      </Link>
    </div>
  );
}