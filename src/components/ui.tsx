import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";

export function Card({
  children,
  className = "",
  hero,
  glass = true,
  delay,
}: {
  children: ReactNode;
  className?: string;
  hero?: boolean;
  glass?: boolean;
  delay?: number;
}) {
  return (
    <article
      className={`card ${glass ? "card--glass" : ""} ${hero ? "card--hero" : ""} ${className}`}
      style={delay !== undefined ? { ["--stagger" as string]: `${delay}ms` } : undefined}
    >
      {children}
    </article>
  );
}

export function Button({
  variant = "primary",
  className = "",
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
}) {
  return (
    <button type="button" className={`btn btn--${variant} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function Field({
  label,
  children,
  htmlFor,
}: {
  label: string;
  children: ReactNode;
  htmlFor?: string;
}) {
  return (
    <div className="field">
      <label className="field__label" htmlFor={htmlFor}>
        {label}
      </label>
      {children}
    </div>
  );
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input className="input" {...props} />;
}

export function Select({
  id,
  value,
  onChange,
  options,
}: {
  id?: string;
  value?: string;
  onChange?: (v: string) => void;
  options: string[] | { value: string; label: string }[];
}) {
  return (
    <select
      id={id}
      className="input"
      value={value}
      onChange={(e) => onChange?.(e.target.value)}
    >
      {options.map((o) =>
        typeof o === "string" ? (
          <option key={o} value={o}>
            {o}
          </option>
        ) : (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        )
      )}
    </select>
  );
}

export function Pill({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "good" | "bad";
}) {
  return <span className={`pill pill--${tone}`}>{children}</span>;
}

export function Metric({
  label,
  value,
  hint,
  tone,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  tone?: "good" | "bad";
}) {
  return (
    <div className="metric">
      <p className="metric__label">{label}</p>
      <p className={`metric__value${tone ? ` metric__value--${tone}` : ""}`}>{value}</p>
      {hint ? <p className="metric__hint">{hint}</p> : null}
    </div>
  );
}

export function DataTable({
  headers,
  rows,
  empty,
}: {
  headers: string[];
  rows: ReactNode[][];
  empty: string;
}) {
  if (!rows.length) {
    return <p className="empty">{empty}</p>;
  }
  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            {headers.map((h) => (
              <th key={h} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((cells, i) => (
            <tr key={i}>
              {cells.map((cell, j) => (
                <td key={j}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function PageHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <header className="page-header">
      <h1 className="page-header__title">{title}</h1>
      <p className="page-header__sub">{subtitle}</p>
    </header>
  );
}

export function SectionTitle({
  children,
  icon,
}: {
  children: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <h2 className="section-title">
      {icon ? <span className="section-title__icon">{icon}</span> : null}
      <span>{children}</span>
    </h2>
  );
}

export function FormGrid({ children, onSubmit }: { children: ReactNode; onSubmit?: () => void }) {
  return (
    <form
      className="form-grid"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit?.();
      }}
    >
      {children}
    </form>
  );
}