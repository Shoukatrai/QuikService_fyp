import { Link } from "react-router-dom";
import { AuthLogo, Icon } from "../../components/auth/AuthParts.jsx";

const Check = ({ highlight = false }) => (
  <span
    className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${
      highlight
        ? "bg-[#8B3DFF]/25 text-[#B98AFF] ring-1 ring-[#8B3DFF]/40"
        : "bg-[#8B3DFF]/15 text-[#B98AFF] ring-1 ring-[#8B3DFF]/30"
    }`}
  >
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

const REASSURE = [
  "Takes under a minute",
  "Email or Google sign-in",
  "Admin-verified providers",
];

export default function GetStarted() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#080D24] text-[#F8FAFF]">
      {/* Background decoration */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#8B3DFF]/20 blur-[130px]" />
        <div className="absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-[#B98AFF]/12 blur-[130px]" />
        <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(#B98AFF_1px,transparent_1px)] [background-size:24px_24px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
      </div>

      {/* Header */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
        <Link to="/" aria-label="QuikService home">
          <AuthLogo light />
        </Link>
        <p className="text-sm text-[#9AA6C9]">
          <span className="hidden sm:inline">Already have an account? </span>
          <Link
            to="/login"
            className="font-bold text-[#B98AFF] transition-colors hover:text-white hover:underline"
          >
            Login
          </Link>
        </p>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6 lg:pt-10">
        {/* Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#8B3DFF]/35 bg-[#111A35] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#B98AFF] shadow-sm shadow-black/30 sm:text-sm">
            Step 1 of 2 · Choose your role
          </span>
          <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-[#F8FAFF] sm:text-4xl lg:text-5xl">
            How would you like to use{" "}
            <span className="bg-gradient-to-r from-[#8B3DFF] via-[#A366FF] to-[#B98AFF] bg-clip-text text-transparent">
              QuikService
            </span>
            ?
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#9AA6C9] sm:text-lg">
            Pick the option that fits you. We’ll set up the right dashboard for
            you.
          </p>
        </div>

        {/* Role cards */}
        <div className="mx-auto mt-10 grid max-w-4xl gap-6 md:grid-cols-2">
          {/* Customer */}
          <Link
            to="/signup"
            className="group flex flex-col rounded-3xl border border-[#1E2A52] bg-[#111A35]/90 p-7 shadow-xl shadow-black/30 transition-all duration-300 hover:-translate-y-1 hover:border-[#8B3DFF]/60 hover:bg-[#152042] hover:shadow-2xl hover:shadow-[#8B3DFF]/15 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#8B3DFF]/30"
          >
            <span className="grid h-14 w-14 place-items-center rounded-2xl border border-[#253366] bg-[#0B122B] text-[#B98AFF] transition-colors group-hover:border-[#8B3DFF]/50 group-hover:bg-[#8B3DFF]/15">
              <Icon className="h-7 w-7">
                <path d="M3 11 12 3l9 8" />
                <path d="M5 10v10h14V10" />
              </Icon>
            </span>
            <h2 className="mt-5 text-2xl font-extrabold text-[#F8FAFF]">
              I need a service
            </h2>
            <p className="mt-1 text-sm text-[#9AA6C9] sm:text-base">
              Find trusted help for your home.
            </p>

            <ul className="mt-6 flex-1 space-y-3">
              {CUSTOMER_POINTS.map((p) => (
                <li
                  key={p}
                  className="flex gap-3 text-sm font-medium text-[#DCE3FA]"
                >
                  <Check />
                  {p}
                </li>
              ))}
            </ul>

            <span className="mt-8 flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#8B3DFF] to-[#A366FF] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#8B3DFF]/35 transition-all group-hover:from-[#7828EB] group-hover:to-[#8B3DFF] sm:text-base">
              Continue as Customer
              <Icon className="h-4 w-4 transition-transform group-hover:translate-x-1">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </Icon>
            </span>
          </Link>

          {/* Provider */}
          <Link
            to="/signup?role=provider"
            className="group relative flex flex-col overflow-hidden rounded-3xl border border-[#8B3DFF]/45 bg-gradient-to-br from-[#162144] via-[#111A35] to-[#0B122B] p-7 text-white shadow-xl shadow-black/40 transition-all duration-300 hover:-translate-y-1 hover:border-[#8B3DFF] hover:shadow-2xl hover:shadow-[#8B3DFF]/25 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#8B3DFF]/30"
          >
            <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#8B3DFF]/30 blur-3xl" />

            <span className="relative grid h-14 w-14 place-items-center rounded-2xl bg-[#8B3DFF]/20 text-[#B98AFF] ring-1 ring-[#8B3DFF]/40">
              <Icon className="h-7 w-7">
                <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4 2.5-2.5Z" />
              </Icon>
            </span>
            <h2 className="relative mt-5 text-2xl font-extrabold text-[#F8FAFF]">
              I’m a service provider
            </h2>
            <p className="relative mt-1 text-sm text-[#9AA6C9] sm:text-base">
              Get jobs and grow your earnings.
            </p>

            <ul className="relative mt-6 flex-1 space-y-3">
              {PROVIDER_POINTS.map((p) => (
                <li
                  key={p}
                  className="flex gap-3 text-sm font-medium text-[#DCE3FA]"
                >
                  <Check highlight />
                  {p}
                </li>
              ))}
            </ul>

            <p className="relative mt-6 rounded-xl border border-[#243266] bg-[#0B122B]/85 px-4 py-3 text-xs leading-relaxed text-[#9AA6C9]">
              You can accept jobs once an admin approves your verification.
            </p>

            <span className="relative mt-4 flex items-center justify-center gap-2 rounded-full border border-[#8B3DFF]/50 bg-[#1A264F] px-5 py-3.5 text-sm font-bold text-white transition-all group-hover:border-[#B98AFF] group-hover:bg-[#8B3DFF] sm:text-base">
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
            <li
              key={r}
              className="flex items-center gap-2 text-sm font-semibold text-[#9AA6C9]"
            >
              <Check />
              {r}
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
