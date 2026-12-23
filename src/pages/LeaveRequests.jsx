import Loader from "../components/ui/Loader";
import { useEffect, useState } from "react";
import { api } from "../services/api";
import { formatShortDate } from "../utils/dateText";
import { getInitials } from "../utils/initials";
import { FiPlus } from "react-icons/fi";
import Swal from "sweetalert2";
import LeaveRequestsTable from "../components/leave/LeaveRequestsTable";
import RequestLeaveModal from "../components/leave/RequestLeaveModal";
import RejectLeaveModal from "../components/leave/RejectLeaveModal";

const LABELS = {
  Annual: "Annual leave",
  Sick: "Sick leave",
  Emergency: "Emergency",
  Unpaid: "Unpaid leave",
};

const shortDate = (value) => formatShortDate(value.slice(0, 10));

const toRequest = (l) => ({
  id: l.id,
  employee: l.employee?.name ?? "Unknown",
  avatar: { initials: getInitials(l.employee?.name ?? "?"), bgColor: "bg-brand" },
  leaveType: LABELS[l.type],
  startDate: shortDate(l.startDate),
  endDate: shortDate(l.endDate),
  submitted: shortDate(l.createdAt),
  status: l.status,
  reason: l.reason,
  rejectionReason: l.rejectionReason,
});

const showError = (err) => Swal.fire("Error", err.message, "error");

const LeaveRequests = ({ currentUser }) => {
  const isReviewer =
    currentUser.role === "Manager" || currentUser.role === "Admin";

  const [requests, setRequests] = useState([]);

  const [loading, setLoading] = useState(true);
  const loadRequests = () =>
    api
      .get("/leaves?limit=100")
      .then((res) => setRequests(res.data.map(toRequest)))
      .catch(showError)
      .finally(() => setLoading(false));

  useEffect(() => {
    loadRequests();
  }, []);

  const balance = (key) => currentUser.leaveBalance?.[key] ?? { total: 0, used: 0 };
  const annual = balance("annual");
  const sick = balance("sick");
  const [activeTab, setActiveTab] = useState(isReviewer ? "Pending" : "All");
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [rejectingItem, setRejectingItem] = useState(null);

  const pendingCount = requests.filter((r) => r.status === "Pending").length;
  const approvedCount = requests.filter((r) => r.status === "Approved").length;
  const rejectedCount = requests.filter((r) => r.status === "Rejected").length;

  const filteredRequests = requests.filter((item) => {
    if (!isReviewer) return true;
    if (activeTab === "Pending") return item.status === "Pending";
    if (activeTab === "History") return item.status !== "Pending";
    return true;
  });

  const send = async (request, title) => {
    try {
      await request;
      await loadRequests();
      Swal.fire({ title, icon: "success", timer: 1200, showConfirmButton: false });
    } catch (err) {
      showError(err);
    }
  };

  const handleAddRequest = (r) =>
    send(
      api.post("/leaves", {
        type: Object.keys(LABELS).find((key) => LABELS[key] === r.leaveType),
        startDate: r.startDate,
        endDate: r.endDate,
        reason: r.reason,
      }),
      "Request submitted!",
    );

  const handleApprove = (id) =>
    send(api.patch(`/leaves/${id}/review`, { status: "Approved" }), "Approved");

  const handleConfirmReject = (id, rejectionReason) =>
    send(
      api.patch(`/leaves/${id}/review`, { status: "Rejected", rejectionReason }),
      "Request rejected",
    );

  const handleCancelRequest = (id) =>
    send(api.delete(`/leaves/${id}`), "Request cancelled");

  if (loading) return <Loader text="Loading leave requests..." />;

  return (
    <div className="text-gray-900">
      <div className="space-y-4">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <p className="text-sm text-gray-500">
            {isReviewer
              ? "Review and manage team leave requests"
              : "Your balance and request history"}
          </p>

          <button
            type="button"
            onClick={() => setIsRequestModalOpen(true)}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-brand-hover"
          >
            <FiPlus className="h-4 w-4" />
            Request Leave
          </button>
        </div>

        {/* Summary Cards */}
        {isReviewer ? (
          <div className="grid grid-cols-3 gap-2 sm:gap-4">
            <div className="rounded-2xl border border-gray-200 bg-base-100 p-5 shadow-xs">
              <p className="text-xs font-medium text-gray-500">
                Pending
              </p>
              <p className="mt-2 text-2xl font-bold text-amber-600 dark:text-amber-400">
                {pendingCount}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Awaiting your review
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-base-100 p-5 shadow-xs">
              <p className="text-xs font-medium text-gray-500">
                Approved
              </p>
              <p className="mt-2 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                {approvedCount}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                This year
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-base-100 p-5 shadow-xs">
              <p className="text-xs font-medium text-gray-500">
                Rejected
              </p>
              <p className="mt-2 text-2xl font-bold text-red-600 dark:text-red-400">
                {rejectedCount}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                This year
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2 sm:gap-4">
            <div className="rounded-2xl border border-gray-200 bg-base-100 p-5 shadow-xs">
              <p className="text-xs font-medium text-gray-500">
                Annual Leave
              </p>
              <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
                {annual.total - annual.used} days
              </p>
              <p className="mt-1 text-xs text-gray-500">
                of {annual.total} remaining
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-base-100 p-5 shadow-xs">
              <p className="text-xs font-medium text-gray-500">
                Sick Leave
              </p>
              <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
                {sick.total - sick.used} days
              </p>
              <p className="mt-1 text-xs text-gray-500">
                of {sick.total} remaining
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-base-100 p-5 shadow-xs">
              <p className="text-xs font-medium text-gray-500">
                Pending Requests
              </p>
              <p className="mt-2 text-2xl font-bold text-amber-600 dark:text-amber-400">
                {pendingCount}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Waiting for approval
              </p>
            </div>
          </div>
        )}

        {/* Filter Tabs (Reviewer) */}
        {isReviewer && (
          <div className="inline-flex rounded-xl border border-gray-200 bg-base-100 p-1">
            {["Pending", "All", "History"].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`cursor-pointer rounded-lg px-4 py-1.5 text-xs font-semibold transition ${
                  activeTab === tab
                    ? "bg-brand text-white"
                    : "text-gray-600 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        )}

        {/* Table / Mobile Cards */}
        <LeaveRequestsTable
          requests={filteredRequests}
          isReviewer={isReviewer}
          onApprove={handleApprove}
          onOpenReject={(item) => setRejectingItem(item)}
          onCancelRequest={handleCancelRequest}
        />

        {/* Request Leave Modal */}
        <RequestLeaveModal
          key={isRequestModalOpen ? "req-open" : "req-closed"}
          isOpen={isRequestModalOpen}
          onClose={() => setIsRequestModalOpen(false)}
          onSubmitRequest={handleAddRequest}
          currentUser={currentUser}
        />

        {/* Reject Reason Modal */}
        <RejectLeaveModal
          key={rejectingItem ? `reject-${rejectingItem.id}` : "reject-closed"}
          request={rejectingItem}
          onClose={() => setRejectingItem(null)}
          onConfirmReject={handleConfirmReject}
        />
      </div>
    </div>
  );
};

export default LeaveRequests;