import { CalendarDays, Clock3, MapPin, ArrowRight } from "lucide-react";

import { Link } from "react-router-dom";

const ActiveJobCard = ({ job }) => {
  const statusStyles = {
    Accepted:
      "bg-blue-500/15 text-blue-600 ring-1 ring-inset ring-blue-500/30 dark:text-blue-400",
    "On the Way":
      "bg-violet-500/15 text-violet-600 ring-1 ring-inset ring-violet-500/30 dark:text-violet-400",
    "In Progress":
      "bg-brand-500/15 text-brand-600 ring-1 ring-inset ring-brand-500/30 dark:text-brand-300",
  };

  return (
    <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm transition-all hover:border-brand-500/50 hover:shadow-md hover:shadow-navy-950/5 dark:hover:shadow-navy-950/40">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="font-bold text-ink">{job.service}</h3>

          <p className="mt-1 text-xs text-muted">#{job.id}</p>
        </div>

        <span
          className={`rounded-full px-3 py-1.5 text-xs font-bold ${
            statusStyles[job.status] ||
            "bg-surface-alt text-muted ring-1 ring-inset ring-line"
          }`}
        >
          {job.status}
        </span>
      </div>

      <div className="mt-5 space-y-3 border-t border-line pt-4">
        <p className="flex items-center gap-2 text-sm text-muted">
          <CalendarDays size={16} className="shrink-0 text-brand-500" />
          <span className="text-ink/90">{job.date}</span>
        </p>

        <p className="flex items-center gap-2 text-sm text-muted">
          <Clock3 size={16} className="shrink-0 text-brand-500" />
          <span className="text-ink/90">{job.time}</span>
        </p>

        <p className="flex items-center gap-2 text-sm text-muted">
          <MapPin size={16} className="shrink-0 text-brand-500" />
          <span className="text-ink/90">{job.location}</span>
        </p>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
        <div>
          <p className="text-xs text-muted">Job Amount</p>

          <p className="mt-1 font-extrabold text-ink">
            Rs. {job.amount.toLocaleString("en-PK")}
          </p>
        </div>

        <Link
          to={`/seller/jobs/${job.id}`}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-500/15 px-4 py-2.5 text-xs font-bold text-brand-600 transition hover:bg-brand-500/25 dark:text-brand-300"
        >
          Manage Job
          <ArrowRight size={15} />
        </Link>
      </div>
    </div>
  );
};

export default ActiveJobCard;
