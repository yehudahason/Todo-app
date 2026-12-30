import type { FilterType } from "../types/types";

const filters = ["all", "active", "completed"] as const;

interface Props {
  filter: FilterType;
  remaining: string;
  onFilter: (filter: FilterType) => void;
  onClear: () => void;
}

export default function TodoFilters({ filter, remaining, onFilter, onClear }: Props) {
  return (
    <div className="count text-preset-2-regular">
      <span className="remaining-count">{remaining}</span>
      <div className="filters">
        <div className="filtersm text-preset-2-regular" role="group" aria-label="Filter tasks">
          {filters.map((option) => (
            <button
              key={option}
              type="button"
              className={`text-preset-2-bold ${filter === option ? "active" : ""}`}
              aria-pressed={filter === option}
              onClick={() => onFilter(option)}
            >
              {option[0].toUpperCase() + option.slice(1)}
            </button>
          ))}
        </div>
      </div>
      <button type="button" className="completed-btn text-preset-2-regular" onClick={onClear}>
        Clear Completed
      </button>
    </div>
  );
}
