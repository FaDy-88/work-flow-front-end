import Loader from "../components/ui/Loader";
import { createContext, useEffect, useState } from "react";
import EmployeeOverview from "./EmployeeDashboard/EmployeeOverview";
import EmployeeOverviewCards from "./EmployeeDashboard/EmployeeOverviewCards";
import EmployeeInsights from "./EmployeeDashboard/EmployeeInsights";
import LatestActivities from "./EmployeeDashboard/LatestActivities";
import { api } from "../services/api";

export const EmployeeData = createContext(null);
export const Loading = createContext(null);

const emptyData = {
  employeeName: "",
  openTasks: 0,
  tasksDueThisMonth: 0,
  inProgress: 0,
  completedTasksThisMonth: 0,
  completedTasksLastMonth: 0,
  tasksThisWeek: 0,
  leaveBalance: 0,
  projects: [],
  tasks: [],
  leaves: [],
  announcements: [],
};

const EmployeeDashboard = () => {
  const [employeeData, setEmployeeData] = useState(emptyData);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/dashboard/employee")
      .then((res) => setEmployeeData(res.data))
      .catch((err) => console.error(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader text="Loading dashboard..." />;

  return (
    <EmployeeData.Provider value={employeeData}>
      <Loading.Provider value={loading}>
        <div className="flex flex-col gap-4">
          <EmployeeOverview />
          <EmployeeOverviewCards />
          <EmployeeInsights />
          <LatestActivities />
        </div>
      </Loading.Provider>
    </EmployeeData.Provider>
  );
};

export default EmployeeDashboard;
