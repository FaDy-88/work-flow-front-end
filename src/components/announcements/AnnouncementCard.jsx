import { focusRing } from "../../styles/ui";

const AnnouncementCard = ({ announcement, isSelected, isUnread, onSelect }) => {
  const { title, audience, author, initials, date, content, isImportant } = announcement;

  return (
    <button
      type="button"
      onClick={() => onSelect(announcement)}
      className={`flex w-full cursor-pointer items-start gap-3 rounded-2xl border p-4 text-left shadow-sm transition-colors ${focusRing} ${
        isSelected
          ? "border-brand bg-brand-soft"
          : "border-gray-200 bg-base-100 hover:border-brand-border"
      }`}
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">
        {initials}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          {isUnread && <span aria-label="Unread" className="h-2 w-2 shrink-0 rounded-full bg-brand" />}
          <span className={`min-w-0 flex-1 truncate text-sm text-gray-900 ${isUnread ? "font-bold" : "font-medium"}`}>
            {title}
          </span>
          {isImportant && (
            <span className="shrink-0 rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-semibold text-red-700 dark:bg-red-500/15 dark:text-red-300">
              Important
            </span>
          )}
        </span>
        <span className="mt-1 block text-xs text-gray-500">
          {audience} · {author} · {date}
        </span>
        <span className="mt-2 line-clamp-2 text-xs leading-relaxed text-gray-600">{content}</span>
      </span>
    </button>
  );
};

export default AnnouncementCard;
