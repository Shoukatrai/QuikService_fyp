
const SellerStatCard = ({
  title,
  value,
  description,
  icon: Icon,
  color = "brand",
}) => {
  const styles = {
    brand: "bg-brand-50 text-brand-600",
    blue: "bg-blue-50 text-blue-600",
    amber: "bg-amber-50 text-amber-600",
    green: "bg-emerald-50 text-emerald-600",
    red: "bg-red-50 text-red-600",
  };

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

        <div className={`grid h-12 w-12 place-items-center rounded-xl ${styles[color] || styles.brand}`}>
          {Icon && <Icon size={23} />}
        </div>

      </div>

      {description && (
        <p className="mt-4 text-xs font-medium text-slate-500">
          {description}
        </p>
      )}

    </div>
  );
};

export default SellerStatCard;
