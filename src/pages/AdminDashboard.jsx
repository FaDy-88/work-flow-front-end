import Loader from "../components/ui/Loader";
import { createContext, useEffect, useState } from "react";
import Swal from "sweetalert2";
import AdminOverview from "./adminDashboardComponents/AdminOverview";
import OverviewCards from "./adminDashboardComponents/OverviewCards";
import Insights from "./adminDashboardComponents/Insights";
import RecentActivity from "./adminDashboardComponents/RecentActivity";
import AddEmployeeModal from "../components/employees/AddEmployeeModal";
import CreateAnnouncementModal from "../components/announcements/CreateAnnouncementModal";
import { api } from "../services/api";
import { toISODate } from "../utils/dateText";

export const AdminData = createContext(null);
export const Loading = createContext(null);

const emptyData = {
  adminName: "",
  totalEmployees: 0,
  employeesThisMonth: 0,
  activeProjects: 0,
  projectsThisMonth: 0,
  openTasks: 0,
  overdue: 0,
  leaveRequestsNum: 0,
  leaveRequests: [],
  LeaveRequest: [],
  announcements: [],
  departments: [],
  activities: [],
};

function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [adminData, setAdminData] = useState(emptyData);
  const [showAddEmployeeModal, setShowAddEmployeeModal] = useState(false);
  const [showPostAnnouncementModal, setShowPostAnnouncementModal] = useState(false);

  const loadData = () =>
    api
      .get("/dashboard/admin")
      .then((res) => setAdminData(res.data))
      .catch((err) => console.error(err.message))
      .finally(() => setLoading(false));

  useEffect(() => {
    loadData();
  }, []);

  const onSubmitAddEmployee = async (data) => {
    const { name, email, jobTitle, department, role, status, phone } = data;
    try {
      const res = await api.post("/users", {
        name,
        email,
        jobTitle,
        department,
        role,
        status,
        phone,
        startDate: toISODate(data.startDate),
      });
      setShowAddEmployeeModal(false);
      loadData();
      Swal.fire("Employee created", `Temporary password: ${res.temporaryPassword}`, "success");
    } catch (err) {
      Swal.fire("Error", err.message, "error");
    }
  };

  const onSubmitPostAnnouncement = async (data) => {
    if (data.status === "draft") {
      Swal.fire("Drafts are not supported yet", "", "info");
      return;
    }
    try {
      await api.post("/announcements", {
        title: data.title,
        content: data.content,
        isImportant: data.isImportant,
        department: data.audience === "All employees" ? "All" : data.audience,
      });
      loadData();
    } catch (err) {
      Swal.fire("Error", err.message, "error");
    }
  };

  if (loading) return <Loader text="Loading dashboard..." />;

  return (
    <AdminData.Provider value={adminData}>
      <Loading.Provider value={loading}>
        <div className="flex flex-col gap-4">
          <AdminOverview
            addEmployee={() => setShowAddEmployeeModal(true)}
            postAnnouncement={() => setShowPostAnnouncementModal(true)}
          />
          <OverviewCards />
          <Insights />
          <RecentActivity />

          {showAddEmployeeModal && (
            <AddEmployeeModal
              onClose={() => setShowAddEmployeeModal(false)}
              onSubmit={onSubmitAddEmployee}
            />
          )}
          {showPostAnnouncementModal && (
            <CreateAnnouncementModal
              isOpen
              onClose={() => setShowPostAnnouncementModal(false)}
              onSave={onSubmitPostAnnouncement}
            />
          )}
        </div>
      </Loading.Provider>
    </AdminData.Provider>
  );
}

export default AdminDashboard;