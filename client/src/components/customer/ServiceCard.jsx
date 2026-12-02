
import { Link } from "react-router-dom";
import {
  Star,
  MapPin,
  Heart,
  ArrowUpRight,
} from "lucide-react";

const ServiceCard = ({ service, onFavorite, isFavorite }) => {
  return (
    <div className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
      <div className="relative h-52 overflow-hidden">
        <img
          src={service.image}
          alt={service.title}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
        />

        {service.featured && (
          <span className="absolute left-4 top-4 rounded-full bg-accent-400 px-3 py-1 text-xs font-bold text-ink-900">
            Featured
          </span>
        )}

        <button
          onClick={() => onFavorite(service.id)}
          className="absolute right-4 top-4 rounded-full bg-white p-2.5 text-slate-600 shadow-md transition hover:text-red-500"
          aria-label="Add to favorites"
        >
          <Heart
            size={19}
            fill={isFavorite ? "currentColor" : "none"}
            className={isFavorite ? "text-red-500" : ""}
          />
        </button>
      </div>

      <div className="p-5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
            {service.category}
          </span>

          <div className="flex items-center gap-1 text-sm font-bold text-ink-900">
            <Star size={15} className="fill-accent-400 text-accent-400" />
            {service.rating}
            <span className="font-normal text-slate-400">
              ({service.reviews})
            </span>
          </div>
        </div>

        <h3 className="mb-1 text-lg font-bold text-ink-900">
          {service.title}
        </h3>

        <p className="text-sm text-slate-500">
          {service.provider}
        </p>

        <div className="my-4 flex items-center gap-1 text-sm text-slate-500">
          <MapPin size={15} />
          {service.location}
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 pt-4">
          <div>
            <p className="text-xs text-slate-400">Starting from</p>
            <p className="text-xl font-extrabold text-brand-700">
              Rs. {service.price.toLocaleString("en-PK")}
            </p>
          </div>

          <Link
            to={`/customer/services/${service.id}`}
            className="flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-brand-700"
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
