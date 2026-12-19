import Swal from "sweetalert2";

export default function confirmDeleteTask(task) {
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";

  return Swal.fire({
    title: `Delete "${task.title}"?`,
    text: "This task will be removed and you won't be able to undo it.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#dc2626",
    cancelButtonColor: "#64748b",
    confirmButtonText: "Yes, delete it",
    cancelButtonText: "Cancel",
    reverseButtons: true,
    background: isDark ? "#171a24" : "#ffffff",
    color: isDark ? "#eceff5" : "#545454",
  }).then((result) => result.isConfirmed);
}
