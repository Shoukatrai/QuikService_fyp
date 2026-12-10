import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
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
} from "lucide-react";
import SectionHeading from "./SectionHeading.jsx";

const API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const ICON_MAP = {
  wrench: Wrench,
  zap: Zap,
  sparkles: Sparkles,
  hammer: Hammer,
  paintbrush: Paintbrush,
  truck: Truck,
  layers: Layers,
};

const getServiceIcon = (iconKey = "", categoryName = "") => {
  const key = iconKey.trim().toLowerCase();
  if (key && ICON_MAP[key]) return ICON_MAP[key];

  const name = categoryName.toLowerCase();
  if (name.includes("plumb")) return Wrench;
  if (name.includes("elect")) return Zap;
  if (name.includes("clean")) return Sparkles;
  if (name.includes("carpent") || name.includes("repair")) return Hammer;
  if (name.includes("paint")) return Paintbrush;
  if (name.includes("mov") || name.includes("deliver")) return Truck;

  return Layers;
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

function ServiceCard({ srv }) {
  const [imgError, setImgError] = useState(false);

  const IconComponent = getServiceIcon(srv.icon, srv.category);
  const serviceId = srv._id || srv.id || srv.title;
  const formattedRating = formatRating(srv.rating);
  const reviewCount = Number(srv.numReviews) || 0;
  const showImage = Boolean(srv.image) && !imgError;

  return (
    <Link
      to={`/get-started?service=${encodeURIComponent(serviceId)}`}
      className="group relative flex flex-col overflow-hidden rounded-3xl border border-line bg-surface/90 shadow-xl shadow-navy-950/10 transition-all duration-300 hover:-translate-y-1 hover:border-brand-500/60 hover:bg-surface-alt hover:shadow-2xl hover:shadow-brand-500/15 dark:shadow-navy-950/50"
    >
      {/* Service Image or Icon Fallback */}
      <div className="relative h-44 w-full overflow-hidden bg-surface-alt">
        {showImage ? (
          <img
            src={srv.image}
            alt={srv.title}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-brand-500 dark:text-brand-300">
            <IconComponent size={42} />
          </div>
        )}

        {/* Category Pill */}
        {srv.category && (
          <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full border border-line bg-surface/90 px-3 py-1 text-xs font-bold text-ink backdrop-blur-sm">
            <IconComponent
              size={13}
              className="text-brand-500 dark:text-brand-300"
            />
            {srv.category}
          </span>
        )}
      </div>

      {/* Card Content */}
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-3">
          <h3 className="line-clamp-1 text-xl font-bold text-ink">
            {srv.title}
          </h3>

          <span className="shrink-0 text-base font-extrabold text-brand-500 dark:text-brand-300">
            {formatPrice(srv.price)}
          </span>
        </div>

        {/* Duration & Rating */}
        <div className="mt-2 flex items-center justify-between gap-2 text-xs font-medium text-muted">
          {srv.duration ? (
            <span className="inline-flex items-center gap-1.5">
              <Clock size={13} />
              <span>{srv.duration}</span>
            </span>
          ) : (
            <span />
          )}

          {formattedRating ? (
            <span
              aria-label={`Rated ${formattedRating} out of 5 from ${reviewCount} reviews`}
              className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-bold text-amber-600 dark:text-amber-300"
            >
              <Star size={12} className="fill-amber-400 text-amber-400" />
              <span>{formattedRating}</span>
              <span className="opacity-80">({reviewCount})</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full border border-line bg-surface-alt px-2.5 py-0.5 text-[11px] font-semibold text-muted">
              <Star size={11} />
              <span>New</span>
            </span>
          )}
        </div>

        {/* Description */}
        <p className="mt-3 line-clamp-2 flex-1 text-sm leading-relaxed text-muted sm:text-base">
          {srv.description ||
            `Verified ${String(srv.title || "service").toLowerCase()} at your doorstep.`}
        </p>

        {/* Book Now */}
        <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-brand-500 transition-colors group-hover:text-brand-600 dark:text-brand-300 dark:group-hover:text-white">
          Book now
          <svg
            viewBox="0 0 24 24"
            className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </span>
      </div>
    </Link>
  );
}

export default function Services() {
  const [services, setServices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    const fetchServices = async () => {
      try {
        setIsLoading(true);
        const response = await axios.get(`${API_URL}/services/all`, {
          signal: controller.signal,
        });

        const rawList =
          response.data?.services ||
          response.data?.data ||
          (Array.isArray(response.data) ? response.data : []);

        const activeServices = (Array.isArray(rawList) ? rawList : []).filter(
          (srv) => srv.isActive !== false,
        );

        setServices(activeServices);
      } catch (error) {
        if (axios.isCancel(error) || error.name === "CanceledError") return;
        console.error("Fetch services error:", error);
        setServices([]);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchServices();
    return () => controller.abort();
  }, []);

  return (
    <section
      id="services"
      className="relative isolate scroll-mt-24 overflow-hidden bg-page py-12 text-ink transition-colors sm:py-16"
    >
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-10 h-80 w-80 -translate-x-1/2 rounded-full bg-brand-500/15 blur-[130px]" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Services"
          title="Whatever your home needs"
          subtitle="Choose a service and book a verified professional in a few taps."
        />

        {isLoading ? (
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, idx) => (
              <div
                key={idx}
                className="overflow-hidden rounded-3xl border border-line bg-surface/60"
              >
                <div className="h-44 w-full animate-pulse bg-surface-alt" />
                <div className="space-y-3 p-6">
                  <div className="h-5 w-2/3 animate-pulse rounded bg-surface-alt" />
                  <div className="h-4 w-full animate-pulse rounded bg-surface-alt" />
                  <div className="h-4 w-3/4 animate-pulse rounded bg-surface-alt" />
                </div>
              </div>
            ))}
          </div>
        ) : services.length === 0 ? (
          <div className="mt-14 rounded-3xl border border-dashed border-line bg-surface/60 p-10 text-center">
            <p className="text-base font-semibold text-ink">
              No active services available right now.
            </p>
            <p className="mt-1 text-sm text-muted">
              Please check back shortly or get started to explore available
              professionals.
            </p>
          </div>
        ) : (
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((srv) => (
              <ServiceCard key={srv._id || srv.id || srv.title} srv={srv} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
