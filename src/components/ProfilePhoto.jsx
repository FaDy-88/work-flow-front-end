import { FaUserCircle } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";

// The logged-in user's photo, or the default icon if there is none
function ProfilePhoto() {
  const { user } = useAuth();

  if (!user.avatar?.url) return <FaUserCircle className="shrink-0 text-3xl text-gray-400" />;

  return (
    <img
      src={user.avatar.url}
      alt=""
      className="h-8 w-8 shrink-0 rounded-full object-cover"
    />
  );
}

export default ProfilePhoto;
