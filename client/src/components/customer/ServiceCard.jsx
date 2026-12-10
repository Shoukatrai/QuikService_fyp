import { Link } from "react-router-dom";
import {
  Star,
  MapPin,
  Heart,
  ArrowUpRight,
} from "lucide-react";

const ServiceCard = ({ service, onFavorite, isFavorite }) => {
  return (
    <div className="group overflow-hidden rounded-2xl border border-line bg-surface shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand-500/50 hover:shadow-xl hover:shadow-navy-950/10 dark:hover:shadow-navy-950/50">
      <div className="relative h-52 overflow-hidden bg-surface-alt">
        <img
          src={service.image}
          alt={service.title}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
        />

        {service.featured && (
          <span className="absolute left-4 top-4 rounded-full bg-brand-500 px-3 py-1 text-xs font-bold text-white shadow-md shadow-brand-600/30">
            Featured
          </span>
        )}

        <button
          type="button"
          onClick={() => onFavorite(service.id)}
          className="absolute right-4 top-4 rounded-full border border-line/60 bg-surface/90 p-2.5 text-muted shadow-md backdrop-blur-md transition hover:border-rose-500/40 hover:text-rose-500 cursor-pointer"
          aria-label="Add to favorites"
        >
          <Heart
            size={19}
            fill={isFavorite ? "currentColor" : "none"}
            className={isFavorite ? "text-rose-500" : ""}
          />
        </button>
      </div>

      <div className="p-5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="rounded-full bg-brand-500/15 px-3 py-1 text-xs font-semibold text-brand-600 dark:text-brand-300">
            {service.category}
          </span>

          <div className="flex items-center gap-1 text-sm font-bold text-ink">
            <Star size={15} className="fill-amber-400 text-amber-500" />
            {service.rating}
            <span className="font-normal text-muted">
              ({service.reviews})
            </span>
          </div>
        </div>

        <h3 className="mb-1 text-lg font-bold text-ink">
          {service.title}
        </h3>

        <p className="text-sm text-muted">
          {service.provider}
        </p>

        <div className="my-4 flex items-center gap-1.5 text-sm text-muted">
          <MapPin size={15} className="text-brand-500" />
          {service.location}
        </div>

        <div className="flex items-center justify-between border-t border-line pt-4">
          <div>
            <p className="text-xs text-muted">Starting from</p>
            <p className="text-xl font-extrabold text-brand-600 dark:text-brand-400">
              Rs. {service.price.toLocaleString("en-PK")}
            </p>
          </div>

          <Link
            to={`/customer/services/${service.id}`}
            className="flex items-center gap-2 rounded-xl bg-brand-500 px-4 py-2.5 text-sm font-bold text-white shadow-sm shadow-brand-600/20 transition hover:bg-brand-600"
          >
            View Details
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ServiceCard;
