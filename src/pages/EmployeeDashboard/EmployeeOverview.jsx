import { useContext } from "react";
import { Link } from "react-router-dom";
import { FiPlus } from "react-icons/fi";
import { EmployeeData, Loading } from "./../EmployeeDashboard";
import { btnPrimary } from "../../styles/ui";
import { formatToday, getGreeting } from "../../utils/dateText";

const skeleton = "rounded bg-gray-200 animate-pulse";

const EmployeeOverview = () => {
  const { employeeName, tasksThisWeek } = useContext(EmployeeData);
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
            {getGreeting()}, {employeeName}
          </h2>
          <p className="text-sm text-gray-500">
            {formatToday()} · {tasksThisWeek} tasks due this week
          </p>
        </div>
      )}

      <Link to="/employee/leave-requests" className={`${btnPrimary} px-4 py-2`}>
        <FiPlus size={16} strokeWidth={3} />
        Request Leave
      </Link>
    </div>
  );
};

export default EmployeeOverview;
