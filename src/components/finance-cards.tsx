import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export type StatAccent = "green" | "blue" | "amber" | "rose" | "violet" | "slate";

export function IconBadge({
  icon: Icon,
  accent = "slate",
  size = "md",
}: {
  icon: LucideIcon;
  accent?: StatAccent;
  size?: "md" | "lg";
}) {
  return (
    <span
      className={`icon-badge icon-badge--${accent} icon-badge--${size}`}
      aria-hidden="true"
    >
      <Icon strokeWidth={1.75} size={size === "lg" ? 22 : 18} />
    </span>
  );
}

export function FinanceStatCard({
  icon,
  label,
  value,
  hint,
  tone,
  accent = "slate",
  delay,
}: {
  icon: LucideIcon;
  label: string;
  value: ReactNode;
  hint?: string;
  tone?: "good" | "bad";
  accent?: StatAccent;
  delay?: number;
}) {
  return (
    <article
      className="card card--glass card--stat"
      style={delay !== undefined ? { ["--stagger" as string]: `${delay}ms` } : undefined}
    >
      <div className="stat-card__top">
        <IconBadge icon={icon} accent={accent} />
        <p className="stat-card__label">{label}</p>
      </div>
      <p className={`stat-card__value${tone ? ` stat-card__value--${tone}` : ""}`}>{value}</p>
      {hint ? <p className="stat-card__hint">{hint}</p> : null}
    </article>
  );
}

export function BalanceHeroCard({
  icon,
  label,
  amount,
  caption,
  children,
  delay,
}: {
  icon: LucideIcon;
  label: string;
  amount: ReactNode;
  caption: string;
  children?: ReactNode;
  delay?: number;
}) {
  return (
    <article
      className="card card--glass card--hero card--balance"
      style={delay !== undefined ? { ["--stagger" as string]: `${delay}ms` } : undefined}
    >
      <div className="balance-card__glow" aria-hidden="true" />
      <div className="balance-card__head">
        <IconBadge icon={icon} accent="green" size="lg" />
        <p className="balance-card__label">{label}</p>
      </div>
      <p className="balance-card__amount">{amount}</p>
      <p className="balance-card__caption">{caption}</p>
      {children ? <div className="balance-card__detail glass-inset">{children}</div> : null}
    </article>
  );
}

export function PanelCard({
  icon,
  title,
  children,
  className = "",
}: {
  icon: LucideIcon;
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <article className={`card card--glass card--panel ${className}`}>
      <header className="panel-card__head">
        <IconBadge icon={icon} accent="slate" />
        <h2 className="panel-card__title">{title}</h2>
      </header>
      {children}
    </article>
  );
}