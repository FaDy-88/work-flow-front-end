import { useAuth } from "../context/AuthContext";
import { roleBase } from "../utils/paths";

export default function useRoleBase() {
  const { user } = useAuth();
  return roleBase[user?.role] ?? "";
}
