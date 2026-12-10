const AdminStatCard = ({
  title,
  value,
  description,
  icon: Icon,
  color = "brand",
}) => {
  const styles = {
    brand: "bg-brand-500/15 text-brand-600 dark:text-brand-300",
    blue: "bg-blue-500/15 text-blue-600 dark:text-blue-400",
    amber: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
    red: "bg-rose-500/15 text-rose-600 dark:text-rose-400",
    green: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  };

  return (
    <div className="group rounded-2xl border border-line bg-surface p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand-500/50 hover:shadow-lg hover:shadow-navy-950/5 dark:hover:shadow-navy-950/40 sm:p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-semibold text-muted">
            {title}
          </p>

          <h3 className="mt-3 text-3xl font-extrabold tracking-tight text-ink">
            {value}
          </h3>
        </div>

        <div
          className={`grid h-12 w-12 place-items-center rounded-xl transition-transform duration-300 group-hover:scale-105 ${
            styles[color] || styles.brand
          }`}
        >
          {Icon && <Icon size={23} />}
        </div>
      </div>

      {description && (
        <p className="mt-4 text-xs font-medium text-muted">
          {description}
        </p>
      )}
    </div>
  );
};

export default AdminStatCard;
