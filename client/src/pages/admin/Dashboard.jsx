
import {
  Users,
  BriefcaseBusiness,
  ShieldAlert,
  Flag,
  ArrowRight,
  Activity,
  Layers,
  Plus,
  CheckCircle2,
} from "lucide-react";

import { Link } from "react-router-dom";

import AdminLayout from "../../components/admin/AdminLayout";
import AdminStatCard from "../../components/admin/AdminStatCard";
import VerificationCard from "../../components/admin/VerificationCard";
import FlaggedReviewCard from "../../components/admin/FlaggedReviewCard";

// Demo data: Replace with API response
const stats = [
  {
    title: "Total Users",
    value: "1,240",
    description: "Registered platform users",
    icon: Users,
    color: "brand",
  },
  {
    title: "Service Providers",
    value: "86",
    description: "Registered providers",
    icon: BriefcaseBusiness,
    color: "blue",
  },
  {
    title: "Pending Verification",
    value: "12",
    description: "Applications awaiting review",
    icon: ShieldAlert,
    color: "amber",
  },
  {
    title: "Flagged Reviews",
    value: "08",
    description: "Require human moderation",
    icon: Flag,
    color: "red",
  },
];

const providers = [
  {
    id: "PV-101",
    name: "Ahmed Khan",
    email: "ahmed@example.com",
    category: "Plumbing",
    cnic: "*****-*******-*",
    date: "Dec 01, 2026",
  },
  {
    id: "PV-102",
    name: "Usman Ali",
    email: "usman@example.com",
    category: "Electrical",
    cnic: "*****-*******-*",
    date: "Dec 02, 2026",
  },
];

const reviews = [
  {
    id: "RV-101",
    provider: "Ahmed Khan",
    bookingId: "QS-1024",
    rating: 1,
    comment:
      "The service experience was very disappointing and needs investigation.",
    aiReason:
      "Potential suspicious claim detected. Manual review is recommended.",
    date: "Dec 01, 2026",
  },
  {
    id: "RV-102",
    provider: "Usman Ali",
    bookingId: "QS-1022",
    rating: 2,
    comment:
      "The customer reported inappropriate language during the service.",
    aiReason:
      "Potential abusive language detected. Human moderation required.",
    date: "Dec 02, 2026",
  },
];

const AdminDashboard = () => {

  // Demo handlers: Connect these to admin APIs
  const handleApprove = (provider) => {
    alert(`Demo: ${provider.name} approval requested.`);
  };

  const handleReject = (provider) => {
    alert(`Demo: ${provider.name} rejection requested.`);
  };

  const handleViewDocument = (provider) => {
    alert(`Open verification document for ${provider.name}`);
  };

  const handleInspectReview = (review) => {
    alert(`Inspect review: ${review.id}`);
  };

  const handleResolveReview = (review) => {
    alert(`Demo: Review ${review.id} sent for moderation resolution.`);
  };

  return (
    <AdminLayout>

      <div className="space-y-8">

        {/* Welcome Section */}
        <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-brand-600">
              <Activity size={16} />
              ADMINISTRATION PANEL
            </p>

            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">
              Admin Overview
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Monitor your marketplace and manage platform activities.
            </p>
          </div>

          <Link
            to="/admin/categories"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent-500 px-5 py-3 text-sm font-bold text-ink-900 shadow-lg shadow-accent-500/25 transition-all hover:-translate-y-0.5 hover:bg-accent-400"
          >
            <Plus size={18} />
            Manage Categories
          </Link>

        </section>

        {/* Welcome Banner */}
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-500 via-brand-600 to-brand-700 p-6 shadow-xl shadow-brand-600/15 sm:p-8">

          <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full border-[30px] border-white/10" />
          <div className="absolute -bottom-24 right-36 h-52 w-52 rounded-full bg-white/5" />

          <div className="relative z-10 max-w-xl">

            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-white/20">
              <ShieldAlert size={14} />
              Platform Control Center
            </span>

            <h2 className="mt-4 text-2xl font-extrabold leading-tight text-white sm:text-3xl">
              Manage Your Marketplace
              <br />
              With Confidence.
            </h2>

            <p className="mt-3 max-w-md text-sm leading-relaxed text-brand-50">
              Review provider applications, moderate suspicious
              feedback and keep your service marketplace organized.
            </p>

            <Link
              to="/admin/verification"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-brand-700 shadow-lg transition hover:-translate-y-0.5 hover:bg-brand-50"
            >
              Review Applications
              <ArrowRight size={17} />
            </Link>

          </div>
        </section>

        {/* Statistics */}
        <section>

          <div className="mb-5">
            <h2 className="text-lg font-bold text-ink-900">
              Platform Overview
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Important marketplace statistics.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

            {stats.map((stat) => (
              <AdminStatCard
                key={stat.title}
                {...stat}
              />
            ))}

          </div>
        </section>

        {/* Provider Verification */}
        <section>

          <div className="mb-5 flex items-center justify-between gap-3">

            <div>
              <h2 className="text-lg font-bold text-ink-900">
                Provider Verification
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Review new provider applications.
              </p>
            </div>

            <Link
              to="/admin/verification"
              className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-brand-700 hover:text-brand-500"
            >
              View All
              <ArrowRight size={16} />
            </Link>

          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">

            {providers.map((provider) => (
              <VerificationCard
                key={provider.id}
                provider={provider}
                onApprove={handleApprove}
                onReject={handleReject}
                onView={handleViewDocument}
              />
            ))}

          </div>

        </section>

        {/* AI Flagged Reviews */}
        <section>

          <div className="mb-5 flex items-center justify-between gap-3">

            <div>
              <h2 className="text-lg font-bold text-ink-900">
                AI Flagged Reviews
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Reviews requiring administrator inspection.
              </p>
            </div>

            <Link
              to="/admin/reviews"
              className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-brand-700 hover:text-brand-500"
            >
              View All
              <ArrowRight size={16} />
            </Link>

          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">

            {reviews.map((review) => (
              <FlaggedReviewCard
                key={review.id}
                review={review}
                onReview={handleInspectReview}
                onResolve={handleResolveReview}
              />
            ))}

          </div>

        </section>

        {/* Category Management */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

            <div className="flex items-center gap-4">

              <div className="grid h-12 w-12 place-items-center rounded-xl bg-brand-50 text-brand-600">
                <Layers size={24} />
              </div>

              <div>
                <h2 className="font-bold text-ink-900">
                  Service Categories
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Create, update and manage marketplace categories.
                </p>
              </div>

            </div>

            <Link
              to="/admin/categories"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-brand-600/20 transition hover:bg-brand-700"
            >
              <Layers size={17} />
              Manage Categories
              <ArrowRight size={16} />
            </Link>

          </div>

        </section>

      </div>

    </AdminLayout>
  );
};

export default AdminDashboard;
