import { Link } from "react-router-dom";
import { AuthLogo, Icon } from "../../components/auth/AuthParts.jsx";

const Check = ({ dark = false }) => (
  <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${dark ? "bg-brand-500/20 text-brand-500" : "bg-brand-100 text-brand-700"}`}>
    <Icon className="h-3 w-3">
      <path d="m5 12 5 5 9-10" />
    </Icon>
  </span>
);

const CUSTOMER_POINTS = [
  "Browse categories and search for a service",
  "Pick a date, time slot and your address",
  "Track every milestone, from Accepted to Completed",
  "Chat with your provider and leave a review",
];

const PROVIDER_POINTS = [
  "Receive new job requests and accept or reject them",
  "Update progress: On the Way, Start Work, Complete",
  "Chat with customers and view your earnings",
  "Submit your CNIC once for admin verification",
];

const REASSURE = ["Takes under a minute", "Email or Google sign-in", "Admin-verified providers"];

export default function GetStarted() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Background decoration */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-brand-100 opacity-80 blur-3xl" />
        <div className="absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-accent-400/20 blur-3xl" />
        <div className="absolute inset-0 opacity-50 [background-image:radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
      </div>

      {/* Header */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
        <Link to="/" aria-label="QuikService home">
          <AuthLogo />
        </Link>
        <p className="text-sm text-slate-600">
          <span className="hidden sm:inline">Already have an account? </span>
          <Link to="/login" className="font-bold text-brand-700 hover:underline">
            Login
          </Link>
        </p>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6 lg:pt-12">
        {/* Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold text-brand-700 shadow-sm ring-1 ring-brand-600/20">
            Step 1 of 2 · Choose your role
          </span>
          <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl lg:text-5xl">
            How would you like to use <span className="bg-gradient-to-r from-brand-600 to-brand-500 bg-clip-text text-transparent">QuikService</span>?
          </h1>
          <p className="mt-4 text-lg text-slate-600">
            Pick the option that fits you. We’ll set up the right dashboard for you.
          </p>
        </div>

        {/* Role cards */}
        <div className="mx-auto mt-12 grid max-w-4xl gap-6 md:grid-cols-2">
          {/* Customer */}
          <Link
            to="/signup"
            className="group flex flex-col rounded-3xl bg-white p-7 shadow-xl shadow-ink-900/5 ring-1 ring-slate-200 transition-all hover:-translate-y-1 hover:shadow-2xl hover:shadow-brand-600/15 hover:ring-brand-600/40 focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-100"
          >
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-600">
              <Icon className="h-7 w-7">
                <path d="M3 11 12 3l9 8" />
                <path d="M5 10v10h14V10" />
              </Icon>
            </span>
            <h2 className="mt-5 text-2xl font-extrabold text-ink-900">I need a service</h2>
            <p className="mt-1 text-slate-600">Find trusted help for your home.</p>

            <ul className="mt-6 flex-1 space-y-3">
              {CUSTOMER_POINTS.map((p) => (
                <li key={p} className="flex gap-3 text-sm font-medium text-slate-700">
                  <Check />
                  {p}
                </li>
              ))}
            </ul>

            <span className="mt-8 flex items-center justify-center gap-2 rounded-xl bg-accent-500 px-5 py-3.5 font-bold text-ink-900 shadow-lg shadow-accent-500/40 transition-colors group-hover:bg-accent-400">
              Continue as Customer
              <Icon className="h-4 w-4 transition-transform group-hover:translate-x-1">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </Icon>
            </span>
          </Link>

          {/* Provider */}
          <Link
            to="/signup?role=provider"
            className="group relative flex flex-col overflow-hidden rounded-3xl bg-ink-900 p-7 text-white shadow-xl shadow-ink-900/20 transition-all hover:-translate-y-1 hover:shadow-2xl hover:shadow-ink-900/40 focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-100"
          >
            <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brand-600/40 blur-3xl" />

            <span className="relative grid h-14 w-14 place-items-center rounded-2xl bg-brand-500/20 text-brand-500 ring-1 ring-brand-500/40">
              <Icon className="h-7 w-7">
                <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4 2.5-2.5Z" />
              </Icon>
            </span>
            <h2 className="relative mt-5 text-2xl font-extrabold">I’m a service provider</h2>
            <p className="relative mt-1 text-slate-300">Get jobs and grow your earnings.</p>

            <ul className="relative mt-6 flex-1 space-y-3">
              {PROVIDER_POINTS.map((p) => (
                <li key={p} className="flex gap-3 text-sm font-medium text-slate-200">
                  <Check dark />
                  {p}
                </li>
              ))}
            </ul>

            <p className="relative mt-6 rounded-xl bg-white/5 px-4 py-3 text-xs leading-relaxed text-slate-300 ring-1 ring-white/10">
              You can accept jobs once an admin approves your verification.
            </p>

            <span className="relative mt-4 flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3.5 font-bold text-ink-900 transition-colors group-hover:bg-brand-50">
              Join as Provider
              <Icon className="h-4 w-4 transition-transform group-hover:translate-x-1">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </Icon>
            </span>
          </Link>
        </div>

        {/* Reassurance row */}
        <ul className="mx-auto mt-10 flex max-w-3xl flex-wrap justify-center gap-x-8 gap-y-3">
          {REASSURE.map((r) => (
            <li key={r} className="flex items-center gap-2 text-sm font-semibold text-slate-600">
              <Check />
              {r}
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}