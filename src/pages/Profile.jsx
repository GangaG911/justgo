
import { useEffect, useState } from "react";
import { UserRound, Mail, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";

import "./Auth.css";

function Profile() {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(user);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isActive = true;

    const fetchProfile = async () => {
      if (!token) {
        setError("Please login again to view your profile.");
        setLoading(false);
        return;
      }

      try {
        const data = await apiRequest("/api/auth/profile", {
          token
        });

        if (isActive) {
          setProfile(data.user);
          setError("");
        }
      } catch (err) {
        if (isActive) {
          setError(err.message || "Unable to load profile.");
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    fetchProfile();

    return () => {
      isActive = false;
    };
  }, [token]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="profile-page">
      <div className="profile-page-header">
        <span className="gold-label">YOUR ACCOUNT</span>
        <h1>My Profile</h1>
        <p>Manage your personal style account.</p>
      </div>

      <div className="profile-card">
        <div className="profile-avatar-large">
          <UserRound size={42} />
        </div>

        <h2>Welcome to JustGo</h2>
        <p className="profile-subtitle">
          Your personal fashion journey starts here.
        </p>

        {loading ? (
          <div className="profile-message">
            Loading your profile...
          </div>
        ) : error ? (
          <div className="profile-error">
            {error}
          </div>
        ) : (
          <>
            <div className="profile-details">
              <div className="profile-detail">
                <div className="profile-detail-icon">
                  <UserRound size={20} />
                </div>

                <div>
                  <span>FULL NAME</span>
                  <h3>{profile?.name || "Not available"}</h3>
                </div>
              </div>

              <div className="profile-detail">
                <div className="profile-detail-icon">
                  <Mail size={20} />
                </div>

                <div>
                  <span>EMAIL ADDRESS</span>
                  <h3>{profile?.email || "Not available"}</h3>
                </div>
              </div>
            </div>

            <button
              className="profile-logout"
              onClick={handleLogout}
            >
              <LogOut size={18} />
              Log Out
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default Profile;
