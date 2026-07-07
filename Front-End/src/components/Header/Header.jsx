import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logoutUser } from "../../features/userSlice";
import { getUserData } from "../../services/apiServices";
import Swal from "sweetalert2";

function Header() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [userData, setData] = useState(null);
  const { user } = useSelector((state) => state.user);

  useEffect(() => {
    if (!user) {
      navigate("/");
    }
  }, [user, navigate]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const userId = user?.user?._id;

    if (userId && token) {
      const fetchUserData = async () => {
        try {
          const response = await getUserData(userId, token);
          setData(response.data);
        } catch (error) {
          if (error.response?.status === 400 && error.response?.data?.msg === "User not found") {
            Swal.fire({
              icon: "error",
              title: "Account Deleted",
              text: "Your account has been deleted by an admin.",
              confirmButtonText: "OK",
            }).then(() => {
              dispatch(logoutUser());
              localStorage.removeItem("user");
              localStorage.removeItem("token");
              navigate("/");
            });
          } else {
            Swal.fire({
              icon: "error",
              title: "Error",
              text: error.response?.data?.msg || "Failed to load user data",
            });
          }
        }
      };

      fetchUserData();

      const intervalId = setInterval(fetchUserData, 10000);

      // Cleanup
      return () => clearInterval(intervalId);
    } else {
      setData(null);
    }
  }, [user?.user?._id, dispatch, navigate]);

  const handleLogout = () => {
    dispatch(logoutUser());
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <div className="top-bar">
      <div className="profile-icon">
        <img
          src={
            userData?.user?.profilePic?.length
              ? `${import.meta.env.VITE_STATIC_BASE_URL}/Uploads/${userData?.user?.profilePic[0]}`
              : "/default-profile.png"
          }
          alt="Profile"
          className="w-10 h-10 rounded-full object-cover"
          style={{
            width: "40px",
            height: "40px",
            borderRadius: "50%",
            objectFit: "cover",
          }}
        />
      </div>

      <div className="action-buttons">
        <button className="logout-button" onClick={handleLogout}>
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
}

export default Header;