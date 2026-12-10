import { UserRound, FileText, CalendarDays, Check, X } from "lucide-react";

const VerificationCard = ({ provider, onApprove, onReject, onView }) => {
  return (
    <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm transition-all hover:border-brand-500/50 hover:shadow-md hover:shadow-navy-950/5 dark:hover:shadow-navy-950/40">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-xl bg-brand-500/15 text-brand-600 dark:text-brand-300">
            <UserRound size={23} />
          </div>

          <div>
            <h3 className="font-bold text-ink">{provider.name}</h3>
            <p className="mt-1 text-xs text-muted">{provider.email}</p>
          </div>
        </div>

        <span className="rounded-full bg-amber-500/15 px-3 py-1.5 text-xs font-bold text-amber-600 ring-1 ring-inset ring-amber-500/30 dark:text-amber-400">
          Pending
        </span>
      </div>

      {/* Details List */}
      <div className="my-5 space-y-3 border-y border-line py-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted">Service Category</span>
          <span className="font-semibold text-ink">{provider.category}</span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-muted">CNIC Number</span>
          <span className="font-semibold text-ink">{provider.cnic}</span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-2 text-muted">
            <CalendarDays size={15} />
            Applied On
          </span>
          <span className="font-semibold text-ink">{provider.date}</span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-2 text-muted">
            <FileText size={15} />
            Verification Document
          </span>

          <button
            type="button"
            onClick={() => onView?.(provider)}
            className="font-bold text-brand-500 transition hover:text-brand-400 cursor-pointer"
          >
            View Document
          </button>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => onReject?.(provider)}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2.5 text-sm font-bold text-rose-600 transition hover:bg-rose-500/20 dark:text-rose-400 cursor-pointer"
        >
          <X size={17} />
          Reject
        </button>

        <button
          type="button"
          onClick={() => onApprove?.(provider)}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand-500 px-3 py-2.5 text-sm font-bold text-white shadow-lg shadow-brand-600/20 transition hover:bg-brand-600 cursor-pointer"
        >
          <Check size={17} />
          Approve
        </button>
      </div>
    </div>
  );
};

export default VerificationCard;
