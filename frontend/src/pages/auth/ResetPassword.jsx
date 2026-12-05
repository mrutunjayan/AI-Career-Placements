import { Link } from "react-router-dom";

export default function ResetPassword() {
  return (
    <div>
      <p className="eyebrow">Account security</p>
      <h1 className="mt-2 text-3xl font-extrabold">Choose a new password</h1>
      <p className="mt-3 text-sm text-slate-500">
        Create a strong password for your account.
      </p>

      <form
        className="mt-7 space-y-4"
        onSubmit={e => {
          e.preventDefault();
          alert("Connect this form to your reset password API.");
        }}
      >
        <input
          className="input"
          type="password"
          placeholder="New password"
          minLength="6"
          required
        />

        <input
          className="input"
          type="password"
          placeholder="Confirm password"
          minLength="6"
          required
        />

        <button className="btn-primary w-full">Reset password</button>
      </form>

      <Link to="/login" className="mt-6 inline-block text-sm font-semibold text-brand-600">
        Back to sign in
      </Link>
    </div>
  );
}