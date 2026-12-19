import { Box, Database, ShoppingCart, Users } from "lucide-react";

const icons = {
  box: Box,
  database: Database,
  cart: ShoppingCart,
  users: Users,
};

export default function StatCard({
  icon,
  label,
  value,
  change,
}: {
  icon: keyof typeof icons;
  label: string;
  value: string;
  change: string;
  tone: "purple" | "green" | "blue" | "orange";
}) {
  const Icon = icons[icon];

  return (
    <article className="card flex min-w-0 items-center gap-4 rounded-2xl p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[var(--accent-light)] text-[var(--accent)]">
        <Icon size={23} strokeWidth={1.9} />
      </div>

      <div className="min-w-0">
        <p className="text-sm font-medium text-[var(--muted)]">{label}</p>

        <p className="mt-1 truncate text-2xl font-bold tracking-tight text-[var(--text)]">
          {value}
        </p>

        {change && (
          <p className="mt-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            {change}
          </p>
        )}
      </div>
    </article>
  );
}
