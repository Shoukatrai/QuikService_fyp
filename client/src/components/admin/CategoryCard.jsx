import React from "react";
import {
  Layers,
  Wrench,
  Zap,
  Sparkles,
  Hammer,
  Paintbrush,
  Truck,
  CheckCircle2,
  XCircle,
  Tag,
} from "lucide-react";
import axios from "axios";
import { toast } from "react-toastify";
import Cookies from "js-cookie";

const ICONS = {
  layers: Layers,
  wrench: Wrench,
  zap: Zap,
  sparkles: Sparkles,
  hammer: Hammer,
  paintbrush: Paintbrush,
  truck: Truck,
};

const CategoryCard = ({ category, setRefresh, refresh }) => {
  const Icon = ICONS[category.icon] || Layers;
  const API_URL = import.meta.env.VITE_API_BASE_URL;

  const changeStatus = async (id, status) => {
    try {
      const token = Cookies.get("token");
      const isActive = status ? false : true;
      const response = await axios.patch(
        `${API_URL}/categories/${id}`,
        { isActive },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      toast.success(response.data?.message || "Status changed successfully");
      setRefresh(!refresh);
    } catch (error) {
      console.log(error.message);
      toast.error(
        error.response?.data?.message || "Failed to update category status"
      );
    }
  };

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-5 shadow-sm transition-all hover:border-brand-500/50 hover:shadow-md hover:shadow-navy-950/5 dark:hover:shadow-navy-950/40">
      <div>
        <div className="flex items-start justify-between gap-3">
          {/* Category Icon */}
          <div className="grid h-12 w-12 place-items-center rounded-xl bg-brand-500/15 text-brand-600 dark:text-brand-300">
            <Icon size={24} />
          </div>

          {/* Active / Disabled Badge */}
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
              category.isActive
                ? "bg-emerald-500/15 text-emerald-600 ring-1 ring-emerald-500/30 dark:text-emerald-400"
                : "bg-surface-alt text-muted ring-1 ring-line"
            }`}
          >
            {category.isActive ? (
              <>
                <CheckCircle2 size={13} />
                Active
              </>
            ) : (
              <>
                <XCircle size={13} />
                Disabled
              </>
            )}
          </span>
        </div>

        {/* Main Category Pill */}
        <div className="mt-4 inline-flex items-center gap-1 rounded-full bg-brand-500/15 px-2.5 py-1 text-xs font-bold text-brand-600 dark:text-brand-300">
          <Tag size={11} />
          Main Category
        </div>

        {/* Title & Description */}
        <h3 className="mt-2 text-lg font-bold text-ink">{category.name}</h3>

        <p className="mt-1.5 text-sm leading-relaxed text-muted">
          {category.description || "No description provided."}
        </p>
      </div>

      {/* Footer Action */}
      <div className="mt-5 flex items-center justify-end border-t border-line pt-4">
        <button
          type="button"
          onClick={() => changeStatus(category._id, category.isActive)}
          className={`inline-flex items-center justify-center rounded-xl px-3.5 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer ${
            category.isActive
              ? "bg-rose-500/15 text-rose-600 ring-1 ring-rose-500/30 hover:bg-rose-500/25 dark:text-rose-400"
              : "bg-emerald-500/15 text-emerald-600 ring-1 ring-emerald-500/30 hover:bg-emerald-500/25 dark:text-emerald-400"
          }`}
        >
          {category.isActive ? "Deactivate" : "Activate"}
        </button>
      </div>
    </div>
  );
};

export default CategoryCard;
