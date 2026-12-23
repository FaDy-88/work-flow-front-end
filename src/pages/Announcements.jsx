import Loader from "../components/ui/Loader";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { api } from "../services/api";
import { formatLongDate, formatShortDate } from "../utils/dateText";
import { getInitials } from "../utils/initials";
import { FiPlus } from "react-icons/fi";
import AnnouncementCard from "../components/announcements/AnnouncementCard";
import AnnouncementDetails from "../components/announcements/AnnouncementDetails";
import CreateAnnouncementModal from "../components/announcements/CreateAnnouncementModal";

const toItem = (a) => {
  const author = a.author?.name ?? "Unknown";
  const day = a.createdAt.slice(0, 10);
  const audience = a.department === "All" ? "All employees" : a.department;
  return {
    id: a.id,
    title: a.title,
    content: a.content,
    isImportant: a.isImportant,
    audience,
    category: audience === "All employees" ? "HR" : audience,
    author,
    avatar: { initials: getInitials(author), bgColor: "bg-indigo-600" },
    date: formatShortDate(day),
    fullDate: formatLongDate(day),
    excerpt: a.content.slice(0, 110),
  };
};

const showError = (err) => Swal.fire("Error", err.message, "error");

const Announcements = ({ currentUser }) => {
  const [announcements, setAnnouncements] = useState([]);
  const [selectedId, setSelectedId] = useState(null);

  const [loading, setLoading] = useState(true);
  const loadAnnouncements = () =>
    api
      .get("/announcements?limit=100")
      .then((res) => {
        const items = res.data.map(toItem);
        setAnnouncements(items);
        setSelectedId((id) =>
          items.some((item) => item.id === id) ? id : (items[0]?.id ?? null),
        );
      })
      .catch(showError)
      .finally(() => setLoading(false));

  useEffect(() => {
    loadAnnouncements();
  }, []);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [mobileShowDetails, setMobileShowDetails] = useState(false);

  const canCreate =
    currentUser.role === "Admin" || currentUser.role === "Manager";
  const selectedAnnouncement =
    announcements.find((item) => item.id === selectedId) || null;

  const handleSelect = (item) => {
    setSelectedId(item.id);
    setMobileShowDetails(true);
  };

  const handleSaveAnnouncement = async (item) => {
    if (item.status === "draft") {
      Swal.fire("Drafts are not supported yet", "", "info");
      return;
    }
    const body = {
      title: item.title,
      content: item.content,
      isImportant: item.isImportant,
      department: item.audience === "All employees" ? "All" : item.audience,
    };
    try {
      if (editingItem) await api.patch(`/announcements/${editingItem.id}`, body);
      else await api.post("/announcements", body);
      await loadAnnouncements();
    } catch (err) {
      showError(err);
    }
    setEditingItem(null);
  };

  const handleDeleteAnnouncement = async (id) => {
    try {
      await api.delete(`/announcements/${id}`);
      setMobileShowDetails(false);
      await loadAnnouncements();
    } catch (err) {
      showError(err);
    }
  };

  const handleOpenCreate = () => {
    setEditingItem(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };

  if (loading) return <Loader text="Loading announcements..." />;

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Company news and updates
        </p>

        {canCreate && (
          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700"
          >
            <FiPlus className="h-4 w-4" />
            Create Announcement
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div
          className={`space-y-3 lg:col-span-5 ${
            mobileShowDetails ? "hidden lg:block" : "block"
          }`}
        >
          {announcements.map((item) => (
            <AnnouncementCard
              key={item.id}
              announcement={item}
              isSelected={item.id === selectedId}
              onSelect={handleSelect}
            />
          ))}
        </div>

        <div
          className={`lg:col-span-7 ${
            mobileShowDetails ? "block" : "hidden lg:block"
          }`}
        >
          <AnnouncementDetails
            announcement={selectedAnnouncement}
            userRole={currentUser.role}
            onBack={() => setMobileShowDetails(false)}
            onEdit={handleOpenEdit}
            onDelete={handleDeleteAnnouncement}
          />
        </div>
      </div>

      <CreateAnnouncementModal
        key={editingItem ? `edit-${editingItem.id}` : `create-${isModalOpen}`}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingItem(null);
        }}
        onSave={handleSaveAnnouncement}
        initialData={editingItem}
        currentUser={currentUser}
      />
    </div>
  );
};

export default Announcements;