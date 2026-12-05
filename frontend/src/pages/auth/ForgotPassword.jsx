import { Link } from "react-router-dom";

export default function ForgotPassword() {
  return (
    <div>
      <p className="eyebrow">Account security</p>
      <h1 className="mt-2 text-3xl font-extrabold">Forgot password?</h1>
      <p className="mt-3 text-sm text-slate-500">
        Enter your email to receive password reset instructions.
      </p>

      <form
        className="mt-7 space-y-4"
        onSubmit={e => {
          e.preventDefault();
          alert("Connect this form to your password reset API.");
        }}
      >
        <input
          className="input"
          type="email"
          placeholder="Email address"
          required
        />

        <button className="btn-primary w-full">Send reset link</button>
      </form>

      <Link to="/login" className="mt-6 inline-block text-sm font-semibold text-brand-600">
        Back to sign in
      </Link>
    </div>
  );
}