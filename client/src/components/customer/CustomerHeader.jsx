
import { Link } from "react-router-dom";
import {
  Search,
  Bell,
  Menu,
  ChevronDown,
  UserRound,
} from "lucide-react";

const CustomerHeader = ({ onMenuClick }) => {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/80 backdrop-blur-xl">
      <div className="flex h-[76px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">

        {/* Left Section */}
        <div className="flex flex-1 items-center gap-3">

          <button
            onClick={onMenuClick}
            className="grid h-10 w-10 place-items-center rounded-xl bg-slate-100 text-ink-900 transition hover:bg-brand-100 hover:text-brand-700 lg:hidden"
            aria-label="Open sidebar"
          >
            <Menu size={21} />
          </button>

          {/* Search */}
          <div className="relative hidden w-full max-w-md sm:block">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              placeholder="Search services..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-ink-900 outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-50"
            />
          </div>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-3 sm:gap-5">

          {/* Notifications */}
          <button
            className="relative grid h-10 w-10 place-items-center rounded-xl border border-slate-200 text-slate-600 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
            aria-label="Notifications"
          >
            <Bell size={20} />

            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-accent-500 ring-2 ring-white" />
          </button>

          <div className="hidden h-9 w-px bg-slate-200 sm:block" />

          {/* Profile */}
          <button className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-slate-50 sm:gap-3">

            <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-sm font-bold text-white shadow-lg shadow-brand-600/20">
              SR
            </div>

            <div className="hidden text-left sm:block">
              <p className="text-sm font-bold text-ink-900">
                Shoukat Rai
              </p>
              <p className="text-xs text-slate-500">
                Customer
              </p>
            </div>

            <ChevronDown
              size={16}
              className="hidden text-slate-400 sm:block"
            />
          </button>

        </div>
      </div>
    </header>
  );
};

export default CustomerHeader;
