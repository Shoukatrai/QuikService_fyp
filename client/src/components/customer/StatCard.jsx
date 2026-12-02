
const StatCard = ({
  title,
  value,
  description,
  icon: Icon,
  color = "brand",
}) => {
  const styles = {
    brand: {
      icon: "bg-brand-50 text-brand-600",
      badge: "bg-brand-50 text-brand-700",
    },
    amber: {
      icon: "bg-amber-50 text-accent-500",
      badge: "bg-amber-50 text-amber-700",
    },
    blue: {
      icon: "bg-blue-50 text-blue-600",
      badge: "bg-blue-50 text-blue-700",
    },
    green: {
      icon: "bg-emerald-50 text-emerald-600",
      badge: "bg-emerald-50 text-emerald-700",
    },
  };

  const theme = styles[color] || styles.brand;

  return (
    <div className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-lg hover:shadow-ink-900/5 sm:p-6">

      <div className="flex items-start justify-between">

        <div>
          <p className="text-sm font-semibold text-slate-500">
            {title}
          </p>

          <h3 className="mt-3 text-3xl font-extrabold tracking-tight text-ink-900">
            {value}
          </h3>
        </div>

        <div className={`grid h-12 w-12 place-items-center rounded-xl ${theme.icon}`}>
          {Icon && <Icon size={23} />}
        </div>

      </div>

      {description && (
        <div className="mt-5 flex items-center gap-2">
          <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${theme.badge}`}>
            {description}
          </span>
        </div>
      )}

    </div>
  );
};

export default StatCard;
