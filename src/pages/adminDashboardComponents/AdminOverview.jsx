import { useContext } from "react";
import { FiPlus } from "react-icons/fi";
import { AdminData, Loading } from "../AdminDashboard";
import { btnOutline, btnPrimary } from "../../styles/ui";
import { formatToday, getGreeting } from "../../utils/dateText";

const skeleton = "rounded bg-gray-200 animate-pulse";

const AdminOverview = ({ addEmployee, postAnnouncement }) => {
  const { adminName, leaveRequestsNum } = useContext(AdminData);
  const loading = useContext(Loading);

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      {loading ? (
        <div>
          <div className={`mb-2 h-7 w-48 ${skeleton}`} />
          <div className={`h-4 w-72 max-w-full ${skeleton}`} />
        </div>
      ) : (
        <div>
          <h2 className="text-2xl font-bold leading-tight text-gray-900">
            {getGreeting()}, {adminName}
          </h2>
          <p className="text-sm text-gray-500">
            {formatToday()} · {leaveRequestsNum} leave requests to review
          </p>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={loading}
          aria-haspopup="dialog"
          onClick={postAnnouncement}
          className={`${btnOutline} px-4 py-2 disabled:cursor-not-allowed disabled:opacity-50`}
        >
          <FiPlus size={16} strokeWidth={3} />
          Post Announcement
        </button>
        <button
          type="button"
          disabled={loading}
          aria-haspopup="dialog"
          onClick={addEmployee}
          className={`${btnPrimary} px-4 py-2 disabled:cursor-not-allowed disabled:opacity-50`}
        >
          <FiPlus size={16} strokeWidth={3} />
          Add Employee
        </button>
      </div>
    </div>
  );
};

export default AdminOverview;
