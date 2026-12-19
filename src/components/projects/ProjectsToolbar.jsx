import { FiSearch, FiPlus } from "react-icons/fi";
import { btnPrimary, pillActive, pillBase, pillIdle } from "../../styles/ui";

const filters = ["All", "Active", "On Hold", "Completed"];

const ProjectsToolbar = ({
  search,
  onSearchChange,
  activeFilter,
  onFilterChange,
  onCreateClick,
  canManage = true,
}) => {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative w-full sm:w-72">
        <FiSearch
          size={16}
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
        />
        <input
          type="text"
          aria-label="Search projects"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search projects…"
          className="block h-9 w-full rounded-lg border border-gray-300 bg-base-100 pl-9 pr-3 text-sm text-gray-900 transition-colors placeholder:text-gray-500 hover:border-gray-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand-border"
        />
      </div>

      {filters.map((filter) => (
        <button
          key={filter}
          type="button"
          aria-pressed={activeFilter === filter}
          onClick={() => onFilterChange(filter)}
          className={`${pillBase} h-9 ${activeFilter === filter ? pillActive : pillIdle}`}
        >
          {filter}
        </button>
      ))}

      {canManage && (
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={onCreateClick}
          className={`${btnPrimary} ml-auto h-9 px-4`}
        >
          <FiPlus size={16} strokeWidth={3} />
          Create Project
        </button>
      )}
    </div>
  );
};

export default ProjectsToolbar;
