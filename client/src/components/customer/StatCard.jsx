const StatCard = ({
  title,
  value,
  description,
  icon: Icon,
  color = "brand",
}) => {
  const styles = {
    brand: {
      icon: "bg-brand-500/15 text-brand-600 dark:text-brand-300",
      badge: "bg-brand-500/15 text-brand-600 dark:text-brand-300",
    },
    amber: {
      icon: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
      badge: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
    },
    blue: {
      icon: "bg-blue-500/15 text-blue-600 dark:text-blue-400",
      badge: "bg-blue-500/15 text-blue-600 dark:text-blue-400",
    },
    green: {
      icon: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
      badge: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
    },
  };

  const theme = styles[color] || styles.brand;

  return (
    <div className="group rounded-2xl border border-line bg-surface p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand-500/50 hover:shadow-lg hover:shadow-navy-950/5 dark:hover:shadow-navy-950/40 sm:p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-semibold text-muted">{title}</p>

          <h3 className="mt-3 text-3xl font-extrabold tracking-tight text-ink">
            {value}
          </h3>
        </div>

        <div
          className={`grid h-12 w-12 place-items-center rounded-xl transition-transform duration-300 group-hover:scale-105 ${theme.icon}`}
        >
          {Icon && <Icon size={23} />}
        </div>
      </div>

      {description && (
        <div className="mt-5 flex items-center gap-2">
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-bold ${theme.badge}`}
          >
            {description}
          </span>
        </div>
      )}
    </div>
  );
};

export default StatCard;
