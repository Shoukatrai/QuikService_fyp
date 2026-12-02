import { useState } from "react";
import { Link } from "react-router-dom";
import { Field, PasswordField, GoogleButton, OrDivider, SubmitButton, Icon } from "../../components/auth/AuthParts.jsx";
import AuthLayout from "../../components/auth/AuthLayout.jsx";

const EMAIL_RE = /^\S+@\S+\.\S+$/;

const ROLES = [
  {
    value: "customer",
    title: "I need a service",
    desc: "Book plumbers, electricians & more",
    icon: (
      <>
        <path d="M3 11 12 3l9 8" />
        <path d="M5 10v10h14V10" />
      </>
    ),
  },
  {
    value: "provider",
    title: "I’m a provider",
    desc: "Get jobs and grow your earnings",
    icon: (
      <>
        <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4 2.5-2.5Z" />
      </>
    ),
  },
];

function strength(pw) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return s; // 0..4
}
const STRENGTH_LABEL = ["Too weak", "Weak", "Fair", "Good", "Strong"];
const STRENGTH_COLOR = ["bg-slate-200", "bg-red-500", "bg-amber-500", "bg-brand-500", "bg-brand-600"];

export default function Signup() {
  // /signup?role=provider se provider pehle se select ho jata hai
  const initialRole = new URLSearchParams(window.location.search).get("role") === "provider" ? "provider" : "customer";

  const [form, setForm] = useState({ role: initialRole, name: "", email: "", password: "", confirm: "", terms: false });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const set = (key) => (e) =>
    setForm({ ...form, [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  const score = strength(form.password);

  const validate = () => {
    const err = {};
    if (form.name.trim().length < 3) err.name = "Enter your full name.";
    if (!EMAIL_RE.test(form.email.trim())) err.email = "Enter a valid email address.";
    if (form.password.length < 8) err.password = "Use at least 8 characters.";
    if (form.confirm !== form.password) err.confirm = "Passwords do not match.";
    if (!form.terms) err.terms = "Please accept the terms to continue.";
    return err;
  };

  const onSubmit = (e) => {
    e.preventDefault();
    const err = validate();
    setErrors(err);
    if (Object.keys(err).length) return;

    setLoading(true);
    // TODO: POST /api/auth/register { name, email, password, role }
    // provider ho to success ke baad CNIC verification page par bhejo
    console.log("signup", { name: form.name, email: form.email, role: form.role });
    setTimeout(() => setLoading(false), 800);
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join QuikService in less than a minute."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-bold text-brand-700 hover:underline">
            Login
          </Link>
        </>
      }
    >
      {/* Role selector */}
      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-ink-900">I want to join as</legend>
        <div className="grid grid-cols-2 gap-3">
          {ROLES.map((r) => {
            const selected = form.role === r.value;
            return (
              <label
                key={r.value}
                className={`relative cursor-pointer rounded-2xl border-2 p-4 transition-all ${
                  selected
                    ? "border-brand-600 bg-brand-50 shadow-md shadow-brand-600/10"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <input
                  type="radio"
                  name="role"
                  value={r.value}
                  checked={selected}
                  onChange={set("role")}
                  className="sr-only"
                />
                <span className={`grid h-10 w-10 place-items-center rounded-xl ${selected ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-600"}`}>
                  <Icon>{r.icon}</Icon>
                </span>
                <p className="mt-3 text-sm font-bold text-ink-900">{r.title}</p>
                <p className="mt-0.5 text-xs leading-snug text-slate-500">{r.desc}</p>
                {selected && (
                  <span className="absolute right-3 top-3 grid h-5 w-5 place-items-center rounded-full bg-brand-600 text-white">
                    <Icon className="h-3 w-3">
                      <path d="m5 12 5 5 9-10" />
                    </Icon>
                  </span>
                )}
              </label>
            );
          })}
        </div>
        {form.role === "provider" && (
          <p className="mt-3 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800 ring-1 ring-amber-200">
            After signing up you’ll submit your CNIC and a verification document. You can accept jobs once an admin approves you.
          </p>
        )}
      </fieldset>

      <OrDivider />
      <GoogleButton label="Sign up with Google" />
      <OrDivider />

      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <Field
          label="Full name"
          id="name"
          autoComplete="name"
          placeholder="Ali Raza"
          value={form.name}
          onChange={set("name")}
          error={errors.name}
          icon={
            <Icon>
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21a8 8 0 0 1 16 0" />
            </Icon>
          }
        />

        <Field
          label="Email"
          id="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={set("email")}
          error={errors.email}
          icon={
            <Icon>
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="m3 7 9 6 9-6" />
            </Icon>
          }
        />

        <div>
          <PasswordField
            label="Password"
            id="password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            value={form.password}
            onChange={set("password")}
            error={errors.password}
          />
          {form.password && (
            <div className="mt-2">
              <div className="flex gap-1.5">
                {[1, 2, 3, 4].map((n) => (
                  <span key={n} className={`h-1.5 flex-1 rounded-full transition-colors ${score >= n ? STRENGTH_COLOR[score] : "bg-slate-200"}`} />
                ))}
              </div>
              <p className="mt-1 text-xs font-medium text-slate-500">
                Strength: {STRENGTH_LABEL[score]} · use capitals, numbers and symbols
              </p>
            </div>
          )}
        </div>

        <PasswordField
          label="Confirm password"
          id="confirm"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          value={form.confirm}
          onChange={set("confirm")}
          error={errors.confirm}
        />

        <div>
          <label className="flex cursor-pointer items-start gap-2.5 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={form.terms}
              onChange={set("terms")}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 accent-brand-600"
            />
            <span>
              I agree to the <a href="#" className="font-semibold text-brand-700 hover:underline">Terms of Service</a> and{" "}
              <a href="#" className="font-semibold text-brand-700 hover:underline">Privacy Policy</a>.
            </span>
          </label>
          {errors.terms && <p className="mt-1.5 text-sm font-medium text-red-600">{errors.terms}</p>}
        </div>

        <SubmitButton loading={loading}>{loading ? "Creating account..." : "Create account"}</SubmitButton>
      </form>
    </AuthLayout>
  );
}