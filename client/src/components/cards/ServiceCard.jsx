import React from "react";
import {
  Layers,
  Wrench,
  Zap,
  Sparkles,
  Hammer,
  Paintbrush,
  Truck,
  Clock,
  Star,
  ArrowUpRight,
  Pencil,
  Trash2,
} from "lucide-react";

const ICON_MAP = {
  wrench: Wrench,
  zap: Zap,
  sparkles: Sparkles,
  hammer: Hammer,
  paintbrush: Paintbrush,
  truck: Truck,
  layers: Layers,
};

const formatPrice = (price) => {
  const num = Number(price);
  if (Number.isNaN(num)) return price;
  return `PKR ${num.toLocaleString("en-US")}`;
};

const formatRating = (rating) => {
  const num = Number(rating);
  if (Number.isNaN(num) || num <= 0) return null;
  return num.toFixed(1);
};

const ServiceCard = ({
  service,
  onBook,
  onEdit,
  onDelete,
  showProviderActions = false,
}) => {
  const {
    _id,
    title = "Untitled Service",
    category = "General",
    price = 0,
    duration = "1–2 hrs",
    description = "",
    image = "",
    icon = "layers",
    rating = 0,
    numReviews = 0,
    isActive = true,
  } = service || {};

  const IconComponent = ICON_MAP[icon] || Layers;
  const formattedRating = formatRating(rating);
  const reviewCount = Number(numReviews) || 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-500/50 hover:shadow-md hover:shadow-navy-950/5 dark:hover:shadow-navy-950/40">
      {/* Image Header */}
      <div className="relative h-44 w-full overflow-hidden bg-surface-alt">
        {image ? (
          <img
            src={image}
            alt={title}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-brand-500/10 text-brand-500 dark:text-brand-300">
            <IconComponent size={40} />
          </div>
        )}

        {/* Top Badges */}
        <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line/60 bg-surface/90 px-3 py-1 text-xs font-bold text-ink shadow-sm backdrop-blur-md">
            <IconComponent size={13} className="text-brand-500" />
            {category}
          </span>

          <span
            className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide shadow-sm backdrop-blur-md ${
              isActive
                ? "bg-emerald-500/20 text-emerald-700 ring-1 ring-emerald-500/40 dark:bg-navy-950/80 dark:text-emerald-400"
                : "bg-surface/90 text-muted ring-1 ring-line"
            }`}
          >
            {isActive ? "Active" : "Inactive"}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="line-clamp-1 text-base font-extrabold text-ink">
            {title}
          </h3>
          <span className="shrink-0 text-base font-extrabold text-brand-600 dark:text-brand-400">
            {formatPrice(price)}
          </span>
        </div>

        {/* Duration & Rating */}
        <div className="mt-1.5 flex items-center justify-between gap-2 text-xs font-medium text-muted">
          <span className="inline-flex items-center gap-1.5">
            <Clock size={13} className="text-muted" />
            <span>{duration}</span>
          </span>

          {formattedRating ? (
            <span
              aria-label={`Rated ${formattedRating} out of 5 from ${reviewCount} reviews`}
              className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-bold text-amber-600 ring-1 ring-amber-500/30 dark:text-amber-400"
            >
              <Star size={12} className="fill-amber-400 text-amber-500" />
              <span>{formattedRating}</span>
              <span className="font-medium opacity-80">
                ({reviewCount})
              </span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-surface-alt px-2.5 py-0.5 text-[11px] font-semibold text-muted ring-1 ring-line">
              <Star size={11} className="text-muted" />
              <span>New</span>
            </span>
          )}
        </div>

        <p className="mt-3 line-clamp-2 flex-1 text-sm leading-relaxed text-muted">
          {description ||
            "Reliable service tailored to your home or office needs."}
        </p>

        {/* Footer Actions */}
        <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-4">
          {showProviderActions ? (
            <div className="flex w-full items-center justify-end gap-2">
              {onEdit && (
                <button
                  type="button"
                  onClick={() => onEdit(service)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface-alt px-3 py-2 text-xs font-semibold text-ink transition hover:border-brand-500 hover:text-brand-500 cursor-pointer"
                >
                  <Pencil size={13} />
                  Edit
                </button>
              )}

              {onDelete && (
                <button
                  type="button"
                  onClick={() => onDelete(_id)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-500/20 dark:text-rose-400 cursor-pointer"
                >
                  <Trash2 size={13} />
                  Delete
                </button>
              )}
            </div>
          ) : (
            <button
              type="button"
              disabled={!isActive}
              onClick={() => onBook?.(service)}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-brand-500 px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-brand-600/20 transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-surface-alt disabled:text-muted disabled:shadow-none cursor-pointer"
            >
              <span>{isActive ? "Book Service" : "Currently Unavailable"}</span>
              {isActive && <ArrowUpRight size={15} />}
            </button>
          )}
        </div>
      </div>
    </article>
  );
};

export default ServiceCard;
