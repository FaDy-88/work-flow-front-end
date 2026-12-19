import { useEffect, useId, useRef } from "react";
import { FiX } from "react-icons/fi";
import { btnDanger, btnOutline, btnPrimary, focusRing } from "../../styles/ui";

const widths = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-xl",
  xl: "max-w-4xl",
};

function Modal({ title, description, onClose, size = "md", children }) {
  const ref = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby={titleId}
      className="modal"
    >
      <div
        className={`modal-box ${widths[size]} rounded-2xl border border-gray-200 bg-base-100 p-5 shadow-xl sm:p-6`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 id={titleId} className="text-xl font-bold text-gray-900">
              {title}
            </h2>
            {description && (
              <p className="mt-1 text-sm text-gray-500">{description}</p>
            )}
          </div>
          <button
            type="button"
            tabIndex={-1}
            aria-label="Close"
            onClick={onClose}
            className={`-mr-1.5 -mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900 active:bg-gray-200 ${focusRing}`}
          >
            <FiX size={20} />
          </button>
        </div>

        <div className="mt-5">{children}</div>
      </div>

      <form method="dialog" className="modal-backdrop">
        <button type="submit" aria-label="Close">
          close
        </button>
      </form>
    </dialog>
  );
}

export function FormModal({
  title,
  description,
  size,
  onClose,
  onSubmit,
  submitLabel = "Save",
  danger = false,
  extraActions,
  footerStart,
  children,
}) {
  return (
    <Modal
      title={title}
      description={description}
      size={size}
      onClose={onClose}
    >
      <form noValidate onSubmit={onSubmit}>
        <div className="space-y-4">{children}</div>
        <div className="mt-6 flex flex-wrap items-center justify-end gap-2">
          {footerStart && <div className="mr-auto">{footerStart}</div>}
          <button
            type="button"
            onClick={onClose}
            className={`${btnOutline} px-4 py-2.5`}
          >
            Cancel
          </button>
          {extraActions}
          <button
            type="submit"
            className={`${danger ? btnDanger : btnPrimary} px-4 py-2.5`}
          >
            {submitLabel}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default Modal;
