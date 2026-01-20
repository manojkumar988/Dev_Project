import { useState, useEffect } from "react";
import 'bootstrap-icons/font/bootstrap-icons.css';
import { useNavigate, useLocation } from "react-router-dom";
import "./MainPage.css";

const Sidebar = ({ activePage, setActivePage }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [roles, setRoles] = useState([]);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (user && user.roles) setRoles(user.roles);
  }, []);

  useEffect(() => {
    const path = location.pathname;
    if (path.startsWith("/users/")) {
      setActivePage("userDetails");
    } else if (path === "/users") {
      setActivePage("users");
    } else if (path === "/roles") {
      setActivePage("roles");
    } else if (path === "/assets") {
      setActivePage("assets");
    } else {
      setActivePage("dashboard");
    }
  }, [location.pathname, setActivePage]);

  const handleclick = (page, path) => {
    setActivePage(page);
    navigate(path);
  };

  const isAdmin = roles.includes("admin"); 

  return (
    <div
      className="text-white d-flex flex-column align-items-center pt-3"
      style={{
        width: "80px",
        height: "100vh",
        backgroundColor: "#0d6efd",
        position: "sticky",
        top: 0
      }}
    >
      <div className="d-flex flex-column gap-3 align-items-center">
        {isAdmin && (
          <button
            onClick={() => handleclick("dashboard","/")}
            className={`${activePage === "dashboard" ? "bg-white text-dark rounded" : "text-white"}`}
            style={{ border: "none", background: "none", width: "50px", height: "50px", display: "flex", justifyContent: "center", alignItems: "center" }}
          >
            <i className="bi bi-grid-fill fs-3"></i>
          </button>
        )}

        <button
          onClick={() => handleclick("users","/users")}
          className={`${activePage === "users"||activePage === "userDetails" ? "bg-white text-dark rounded" : "text-white"}`}
          style={{ border: "none", background: "none", width: "50px", height: "50px", display: "flex", justifyContent: "center", alignItems: "center" }}
        >
          <i className="bi bi-person-fill fs-3"></i>
        </button>

        {isAdmin && (
          <>
            <button
              onClick={() => handleclick("roles","/roles")}
              className={`${activePage === "roles" ? "bg-white text-dark rounded" : "text-white"}`}
              style={{ border: "none", background: "none", width: "50px", height: "50px", display: "flex", justifyContent: "center", alignItems: "center" }}
            >
              <i className="bi bi-tools fs-3"></i>
            </button>

            <button
              onClick={() => handleclick("assets","/assets")}
              className={`${activePage === "assets" ? "bg-white text-dark rounded" : "text-white"}`}
              style={{ border: "none", background: "none", width: "50px", height: "50px", display: "flex", justifyContent: "center", alignItems: "center" }}
            >
              <i className="bi bi-box-seam fs-3"></i>
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default Sidebar;
