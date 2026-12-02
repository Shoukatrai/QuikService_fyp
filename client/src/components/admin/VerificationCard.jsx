
import {
  UserRound,
  FileText,
  CalendarDays,
  Eye,
  Check,
  X,
} from "lucide-react";

const VerificationCard = ({
  provider,
  onApprove,
  onReject,
  onView,
}) => {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-brand-200 hover:shadow-md">

      <div className="flex items-start justify-between gap-3">

        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-xl bg-brand-50 text-brand-600">
            <UserRound size={23} />
          </div>

          <div>
            <h3 className="font-bold text-ink-900">
              {provider.name}
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              {provider.email}
            </p>
          </div>
        </div>

        <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700 ring-1 ring-inset ring-amber-600/20">
          Pending
        </span>

      </div>

      <div className="my-5 space-y-3 border-y border-slate-100 py-4">

        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-500">Service Category</span>
          <span className="font-semibold text-ink-900">
            {provider.category}
          </span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-500">CNIC Number</span>
          <span className="font-semibold text-ink-900">
            {provider.cnic}
          </span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-2 text-slate-500">
            <CalendarDays size={15} />
            Applied On
          </span>
          <span className="font-semibold text-ink-900">
            {provider.date}
          </span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-2 text-slate-500">
            <FileText size={15} />
            Verification Document
          </span>

          <button
            onClick={() => onView?.(provider)}
            className="font-bold text-brand-700 hover:text-brand-500"
          >
            View Document
          </button>
        </div>

      </div>

      <div className="flex gap-3">

        <button
          onClick={() => onReject?.(provider)}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-200 px-3 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-50"
        >
          <X size={17} />
          Reject
        </button>

        <button
          onClick={() => onApprove?.(provider)}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand-600 px-3 py-2.5 text-sm font-bold text-white shadow-lg shadow-brand-600/20 transition hover:bg-brand-700"
        >
          <Check size={17} />
          Approve
        </button>

      </div>
    </div>
  );
};

export default VerificationCard;
