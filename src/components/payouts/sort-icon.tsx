export type SortField = "views" | "earned";
export type SortDirection = "asc" | "desc";

export interface SortIconProps {
  field: SortField;
  activeField: SortField;
  direction: SortDirection;
}

export function SortIcon({ field, activeField, direction }: SortIconProps) {
  const isActive = activeField === field;
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`inline ml-1 transition-transform ${
        isActive ? "text-text-primary" : "text-text-muted"
      } ${isActive && direction === "asc" ? "rotate-180" : ""}`}
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}
