import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { FiInbox, FiPlus, FiSearch } from "react-icons/fi";
import AnnouncementCard from "../components/announcements/AnnouncementCard";
import AnnouncementDetails from "../components/announcements/AnnouncementDetails";
import CreateAnnouncementModal from "../components/announcements/CreateAnnouncementModal";
import Loader from "../components/ui/Loader";
import { api } from "../services/api";
import { btnPrimary, fieldBase, fieldOk, pillActive, pillBase, pillIdle } from "../styles/ui";
import { formatLongDate, formatShortDate } from "../utils/dateText";
import { getInitials } from "../utils/initials";

const toItem = (a) => {
  const author = a.author?.name ?? "Unknown";
  const day = a.createdAt.slice(0, 10);
  return {
    id: a.id,
    title: a.title,
    content: a.content,
    isImportant: a.isImportant,
    audience: a.department === "All" ? "All employees" : a.department,
    author,
    initials: getInitials(author),
    date: formatShortDate(day),
    fullDate: formatLongDate(day),
  };
};

// Which announcements this user already opened (saved in this browser)
const loadRead = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? [];
  } catch {
    return [];
  }
};

const showError = (err) => Swal.fire("Error", err.message, "error");

const Announcements = ({ currentUser }) => {
  const readKey = `read-announcements-${currentUser.id}`;
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState(null);
  const [readIds, setReadIds] = useState(() => loadRead(readKey));
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [editing, setEditing] = useState(null); // null, "new" or an item

  const canManage = currentUser.role !== "Employee";

  const load = () =>
    api
      .get("/announcements?limit=100")
      .then((res) => setItems(res.data.map(toItem)))
      .catch(showError)
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const query = search.trim().toLowerCase();
  const isUnread = (item) => !readIds.includes(item.id);
  const unreadCount = items.filter(isUnread).length;

  const visible = items.filter(
    (item) =>
      (filter === "All" ||
        (filter === "Important" && item.isImportant) ||
        (filter === "Unread" && isUnread(item))) &&
      `${item.title} ${item.content}`.toLowerCase().includes(query),
  );
  const selected = items.find((item) => item.id === selectedId);

  const select = (item) => {
    setSelectedId(item.id);
    if (!isUnread(item)) return;
    const next = [...readIds, item.id];
    setReadIds(next);
    try {
      localStorage.setItem(readKey, JSON.stringify(next));
    } catch {
      // storage is optional
    }
  };

  const save = async (body) => {
    try {
      if (editing === "new") await api.post("/announcements", body);
      else await api.patch(`/announcements/${editing.id}`, body);
      setEditing(null);
      await load();
    } catch (err) {
      showError(err);
    }
  };

  const remove = async (item) => {
    const result = await Swal.fire({
      title: "Delete announcement?",
      text: `"${item.title}" will be permanently removed.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      confirmButtonText: "Delete",
    });
    if (!result.isConfirmed) return;
    try {
      await api.delete(`/announcements/${item.id}`);
      setSelectedId(null);
      await load();
    } catch (err) {
      showError(err);
    }
  };

  if (loading) return <Loader text="Loading announcements..." />;

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Announcements</h1>
          <p className="text-sm text-gray-500">
            {unreadCount ? `${unreadCount} unread` : "You’re all caught up"}
          </p>
        </div>
        {canManage && (
          <button type="button" onClick={() => setEditing("new")} className={`${btnPrimary} px-4 py-2.5`}>
            <FiPlus /> New announcement
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <label className="relative min-w-52 flex-1">
          <FiSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            aria-label="Search announcements"
            placeholder="Search announcements..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`${fieldBase} ${fieldOk} pl-9`}
          />
        </label>
        {["All", "Unread", "Important"].map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={filter === name}
            onClick={() => setFilter(name)}
            className={`${pillBase} ${filter === name ? pillActive : pillIdle}`}
          >
            {name}
          </button>
        ))}
      </div>

      {visible.length === 0 && !selected ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-base-100 py-20 text-center">
          <FiInbox className="mx-auto mb-2 h-8 w-8 text-gray-400" />
          <p className="text-sm text-gray-500">
            {items.length ? "No announcements match your search." : "No announcements yet."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
          <ul className={`flex flex-col gap-3 lg:col-span-5 ${selected ? "hidden lg:flex" : ""}`}>
            {visible.map((item) => (
              <li key={item.id}>
                <AnnouncementCard
                  announcement={item}
                  isSelected={item.id === selectedId}
                  isUnread={isUnread(item)}
                  onSelect={select}
                />
              </li>
            ))}
          </ul>
          <div className={`lg:col-span-7 ${selected ? "" : "hidden lg:block"}`}>
            <AnnouncementDetails
              announcement={selected}
              canManage={canManage}
              onBack={() => setSelectedId(null)}
              onEdit={setEditing}
              onDelete={remove}
            />
          </div>
        </div>
      )}

      {editing && (
        <CreateAnnouncementModal
          initialData={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSave={save}
        />
      )}
    </div>
  );
};

export default Announcements;
