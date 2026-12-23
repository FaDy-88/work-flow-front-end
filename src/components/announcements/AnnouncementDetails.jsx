import { FiArrowLeft, FiEdit2, FiTrash2 } from "react-icons/fi";
import { btnDanger, btnOutline } from "../../styles/ui";

const card = "rounded-2xl border border-gray-200 bg-base-100 p-6 shadow-sm";

const AnnouncementDetails = ({ announcement, canManage, onBack, onEdit, onDelete }) => {
  if (!announcement) {
    return (
      <div className={`${card} flex min-h-80 items-center justify-center text-center`}>
        <p className="text-sm text-gray-500">Select an announcement to read it.</p>
      </div>
    );
  }

  const { title, content, author, fullDate, audience, isImportant } = announcement;

  return (
    <article className={card}>
      <button
        type="button"
        onClick={onBack}
        className="mb-4 inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-brand-fg lg:hidden"
      >
        <FiArrowLeft /> Back
      </button>

      <div className="flex flex-wrap gap-2">
        <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand-fg">
          {audience}
        </span>
        {isImportant && (
          <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700 dark:bg-red-500/15 dark:text-red-300">
            Important
          </span>
        )}
      </div>

      <h2 className="mt-3 wrap-break-word text-xl font-bold text-gray-900">{title}</h2>
      <p className="mt-1 text-xs text-gray-500">
        By {author} · {fullDate}
      </p>

      <p className="mt-5 whitespace-pre-line wrap-break-word border-t border-gray-100 pt-5 text-sm leading-relaxed text-gray-700">
        {content}
      </p>

      {canManage && (
        <div className="mt-8 flex justify-end gap-2 border-t border-gray-100 pt-4">
          <button type="button" onClick={() => onEdit(announcement)} className={`${btnOutline} px-4 py-2`}>
            <FiEdit2 /> Edit
          </button>
          <button type="button" onClick={() => onDelete(announcement)} className={`${btnDanger} px-4 py-2`}>
            <FiTrash2 /> Delete
          </button>
        </div>
      )}
    </article>
  );
};

export default AnnouncementDetails;
