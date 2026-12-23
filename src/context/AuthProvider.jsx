import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { REQUIRE_LOGIN } from "../config/auth";
import { getInitials } from "../utils/initials";
import { homePath, roleFromPath } from "../utils/paths";
import { AuthContext } from "./AuthContext";
import { useTheme } from "./ThemeContext";
import { getAccount, loginAccount, registerAccount, updateAccount, updatePassword } from "../services/auth";
import { setAuthToken } from "../services/api";

function prepareUser(account) {
  return {
    ...account,
    avatar: { initials: getInitials(account.name), bgColor: "bg-indigo-600", ...account.avatar },
    prefs: {
      taskAlerts: account.prefs?.taskAlerts ?? account.taskAlerts ?? true,
      deadlineAlerts: account.prefs?.deadlineAlerts ?? account.deadlineAlerts ?? true,
      leaveAlerts: account.prefs?.leaveAlerts ?? account.leaveAlerts ?? true,
    },
  };
}

const previewUsers = [
  { id: "preview-admin", name: "Nour Hassan", role: "Admin", email: "admin@workflow.com", jobTitle: "System Administrator", department: "IT" },
  { id: "preview-manager", name: "Omar Khaled", role: "Manager", email: "manager@workflow.com", jobTitle: "Project Manager", department: "Delivery" },
  { id: "preview-employee", name: "Sara Mostafa", role: "Employee", email: "employee@workflow.com", jobTitle: "Frontend Developer", department: "Engineering" },
].map(prepareUser);

function AuthProvider({ children }) {
  const [account, setAccount] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem("token") || sessionStorage.getItem("token") || "");
  const [userLoading, setUserLoading] = useState(() => Boolean(token));
  const [loading, setLoading] = useState(false);
  const [justAuthenticated, setJustAuthenticated] = useState(false);
  const [restoreError, setRestoreError] = useState("");
  const { setTheme } = useTheme();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const previewUser = previewUsers.find((item) => item.role === roleFromPath(pathname));
  const user = account || (!REQUIRE_LOGIN ? previewUser : null);

  async function login(userData, rememberMe) {
    if (loading) return { ok: false, error: "Please wait for the current request." };
    setLoading(true);
    try {
      const { data: result } = await loginAccount(userData);
      localStorage.removeItem("token");
      sessionStorage.removeItem("token");
      if (rememberMe) localStorage.setItem("token", result.data.token);
      else sessionStorage.setItem("token", result.data.token);
      setAuthToken(result.data.token);
      setToken(result.data.token);
      setAccount(prepareUser(result.data.user));
      if (result.data.user.appearance) setTheme(result.data.user.appearance);
      setRestoreError("");
      setJustAuthenticated(true);
      navigate(homePath(result.data.user.role));
      return { ok: true };
    } catch (error) {
      return { ok: false, error: error.response?.data?.message || "Could not connect to the server. Please try again." };
    } finally { setLoading(false); }
  }

  async function signup(values, image) {
    if (loading) return { ok: false, error: "Please wait for the current request." };
    setLoading(true);
    const data = new FormData();
    for (const field of ["name", "email", "jobTitle", "department", "password", "confirmPassword"]) data.append(field, values[field]);
    if (image) data.append("image", image);
    try {
      const { data: result } = await registerAccount(data);
      return { ok: true, error: "", message: result.message };
    } catch (error) {
      return { ok: false, error: error.response?.data?.message || "Could not connect to the server. Please try again." };
    } finally { setLoading(false); }
  }

  function logout() {
    if (loading) return;
    localStorage.removeItem("token");
    sessionStorage.removeItem("token");
    setAuthToken("");
    setToken("");
    setAccount(null);
    setUserLoading(false);
    setJustAuthenticated(false);
    setRestoreError("");
    navigate("/login");
  }

  async function updateUser(patch, image) {
    if (!token || !account) return { ok: false, error: "Please log in to save changes. Preview data is not saved." };
    if (loading) return { ok: false, error: "Please wait for the current request." };
    setLoading(true);
    const values = { ...account, ...patch, ...patch.prefs };
    const data = new FormData();
    for (const field of ["name", "email", "jobTitle", "phone", "language", "timeZone", "appearance", "taskAlerts", "deadlineAlerts", "leaveAlerts"]) {
      if (values[field] !== undefined) data.append(field, values[field]);
    }
    if (image) data.append("image", image);
    try {
      const { data: result } = await updateAccount(data, token);
      const saved = prepareUser(result.data);
      setAccount(saved);
      return { ok: true, user: saved };
    } catch (error) {
      return { ok: false, error: error.response?.data?.message || "Could not connect to the server. Please try again.", field: error.response?.data?.errors?.[0]?.field };
    } finally { setLoading(false); }
  }

  async function changePassword(currentPassword, newPassword, confirmPassword) {
    if (!token || !account) return { ok: false, error: "Please log in to change your password." };
    if (loading) return { ok: false, error: "Please wait for the current request." };
    setLoading(true);
    try {
      const { data: result } = await updatePassword({ currentPassword, newPassword, confirmPassword }, token);
      if (localStorage.getItem("token")) localStorage.setItem("token", result.data.token);
      else sessionStorage.setItem("token", result.data.token);
      setAuthToken(result.data.token);
      setToken(result.data.token);
      setAccount(prepareUser(result.data.user));
      return { ok: true };
    } catch (error) {
      return { ok: false, error: error.response?.data?.message || "Could not connect to the server. Please try again." };
    } finally { setLoading(false); }
  }

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    async function restoreUser() {
      try {
        const { data: result } = await getAccount(token);
        if (cancelled) return;
        setAccount(prepareUser(result.data));
        if (result.data.appearance) setTheme(result.data.appearance);
        setRestoreError("");
      } catch (error) {
        if (cancelled) return;
        if (error.response?.status === 401 || error.response?.status === 403) {
          localStorage.removeItem("token");
          sessionStorage.removeItem("token");
          setAuthToken("");
          setToken(""); setAccount(null); setJustAuthenticated(false);
        } else setRestoreError(error.response?.data?.message || "Could not restore your account. Check the server, then reload to try again.");
      } finally { if (!cancelled) setUserLoading(false); }
    }
    restoreUser();
    return () => { cancelled = true; };
  }, [token, setTheme]);

  return (
    <AuthContext.Provider value={{ user, token, userLoading, loading, isAuthenticated: Boolean(account && token), justAuthenticated, login, signup, logout, updateUser, changePassword }}>
      {restoreError && <p role="alert" className="bg-red-50 p-3 text-sm text-red-700">{restoreError}</p>}
      {userLoading ? <p className="p-6 text-gray-500">Checking your account...</p> : children}
    </AuthContext.Provider>
  );
}

export default AuthProvider;
