import { useEffect, useState } from "react";
import { FiMail, FiPhone, FiSearch } from "react-icons/fi";
import Loader from "../components/ui/Loader";
import { api } from "../services/api";
import { fieldBase, fieldOk } from "../styles/ui";
import { getInitials } from "../utils/initials";

function Team() {
  const [people, setPeople] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    api
      .get("/team")
      .then((res) => setPeople(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader text="Loading team..." />;

  const query = search.trim().toLowerCase();
  const visible = people.filter((p) =>
    `${p.name} ${p.jobTitle ?? ""} ${p.department ?? ""}`.toLowerCase().includes(query),
  );

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-4">
      <h1 className="text-2xl font-bold text-gray-900">Team directory</h1>
      <label className="relative max-w-md">
        <FiSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="search"
          aria-label="Search the team"
          placeholder="Name, job title or department..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={`${fieldBase} ${fieldOk} pl-9`}
        />
      </label>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {!error && visible.length === 0 && <p className="text-sm text-gray-500">No one matches your search.</p>}
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {visible.map((p) => (
          <li key={p.id} className="rounded-2xl border border-gray-200 bg-base-100 p-5 shadow-sm">
            <div className="flex items-center gap-3">
              {p.avatar?.url ? (
                <img src={p.avatar.url} alt="" className="h-12 w-12 rounded-full object-cover" />
              ) : (
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">
                  {getInitials(p.name)}
                </span>
              )}
              <div className="min-w-0">
                <p className="truncate font-semibold text-gray-900">{p.name}</p>
                <p className="truncate text-xs text-gray-500">{p.jobTitle || p.role}</p>
                <p className="text-xs font-medium text-brand-fg">{p.department}</p>
              </div>
            </div>
            <div className="mt-4 flex flex-col gap-1 text-sm text-gray-600">
              <a href={`mailto:${p.email}`} className="flex items-center gap-2 truncate">
                <FiMail /> {p.email}
              </a>
              {p.phone && (
                <a href={`tel:${p.phone}`} className="flex items-center gap-2">
                  <FiPhone /> {p.phone}
                </a>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Team;
