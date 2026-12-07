
import {
  CalendarDays,
  Clock3,
  MapPin,
  ArrowRight,
} from "lucide-react";

import { Link } from "react-router-dom";

const ActiveJobCard = ({ job }) => {
  const statusStyles = {
    Accepted: "bg-blue-50 text-blue-700",
    "On the Way": "bg-violet-50 text-violet-700",
    "In Progress": "bg-brand-50 text-brand-700",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-brand-200 hover:shadow-md">

      <div className="flex items-center justify-between gap-3">

        <div>
          <h3 className="font-bold text-ink-900">
            {job.service}
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            #{job.id}
          </p>
        </div>

        <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${statusStyles[job.status] || "bg-slate-100 text-slate-600"}`}>
          {job.status}
        </span>

      </div>

      <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">

        <p className="flex items-center gap-2 text-sm text-slate-600">
          <CalendarDays size={16} className="text-brand-600" />
          {job.date}
        </p>

        <p className="flex items-center gap-2 text-sm text-slate-600">
          <Clock3 size={16} className="text-brand-600" />
          {job.time}
        </p>

        <p className="flex items-center gap-2 text-sm text-slate-600">
          <MapPin size={16} className="text-brand-600" />
          {job.location}
        </p>

      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">

        <div>
          <p className="text-xs text-slate-500">
            Job Amount
          </p>

          <p className="mt-1 font-extrabold text-ink-900">
            Rs. {job.amount.toLocaleString("en-PK")}
          </p>
        </div>

        <Link
          to={`/seller/jobs/${job.id}`}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-50 px-4 py-2.5 text-xs font-bold text-brand-700 transition hover:bg-brand-100"
        >
          Manage Job
          <ArrowRight size={15} />
        </Link>

      </div>

    </div>
  );
};

export default ActiveJobCard;
