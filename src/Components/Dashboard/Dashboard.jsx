import { useState, useEffect,useRef } from "react";
import { useNavigate } from "react-router-dom";

const API = "http://localhost:8000";

const Dashboard = () => {
  const navigate = useNavigate();



  const [users, setUsers] = useState([]);
  const [searchId, setSearchId] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const usersPerPage = 4;
  const [totalUsers, setTotalUsers] = useState(0);
  const filteredUsers = users.filter(u =>
    searchId === "" ? true : u.id.toString() === searchId
  );

  const [totalPages, setTotalPages] = useState(1);

  const [roles, setRoles] = useState([]);
  const [roleCurrentPage, setRoleCurrentPage] = useState(1);
  const rolesPerPage = 4;
  const [totalRolePages, setTotalRolePages] = useState(1);

  const [assets, setAssets] = useState([]);
  const [assetCurrentPage, setAssetCurrentPage] = useState(1);
  const assetsPerPage = 4;
  const [totalAssets, setTotalAssets] = useState(0);
  const [activeAssetsCount, setActiveAssetsCount] = useState(0);
  const [inactiveAssetsCount, setInactiveAssetsCount] = useState(0);
const [showProfileMenu, setShowProfileMenu] = useState(false);

  
  useEffect(() => {
    fetch(`${API}/users?offset=${(currentPage - 1) * usersPerPage}&limit=${usersPerPage}`, {
      credentials: "include",
    })
      .then(res => res.json())
      .then(data => {
        setUsers(data.users);
        setTotalUsers(data.total);
        setTotalPages(Math.ceil(data.total / usersPerPage));
      })
      .catch(err => console.error("Fetch users error:", err));
  }, [currentPage]);

 
  useEffect(() => {
    fetch(`${API}/roles?offset=${(roleCurrentPage - 1) * rolesPerPage}&limit=${rolesPerPage}`, {
      credentials: "include",
    })
      .then(res => res.json())
      .then(data => {
        setRoles(data.roles || []);
        setTotalRolePages(Math.ceil((data.total || 0) / rolesPerPage));
      })
      .catch(err => console.error("Fetch roles error:", err));
  }, [roleCurrentPage]);

  
  useEffect(() => {
    fetch(`${API}/assets?offset=0&limit=1000`, { credentials: "include" })
      .then(res => res.json())
      .then(data => {
        const allAssets = data.assets || [];
        setActiveAssetsCount(allAssets.filter(a => a.is_active).length);
        setInactiveAssetsCount(allAssets.filter(a => !a.is_active).length);
      })
      .catch(err => console.error("Fetch assets counts error:", err));
  }, []);

  useEffect(() => {
 
    fetch(`${API}/assets?offset=${(assetCurrentPage - 1) * assetsPerPage}&limit=${assetsPerPage}`, {
      credentials: "include",
    })
      .then(res => res.json())
      .then(data => {
        setAssets(data.assets || []);
        setTotalAssets(data.total || 0);
      })
      .catch(err => console.error("Fetch assets error:", err));
  }, [assetCurrentPage]);
const [showLogout, setShowLogout] = useState(false);
  const dropdownRef = useRef(null);

  const handleLogout = async () => {
    await fetch("http://localhost:8000/logout", {
      method: "POST",
      credentials: "include"
    });
    navigate("/login");
  };

const profileRef = useRef(null);

useEffect(() => {
  const handleClickOutside = (e) => {
    if (profileRef.current && !profileRef.current.contains(e.target)) {
      setShowProfileMenu(false);
    }
  };

  document.addEventListener("mousedown", handleClickOutside);
  return () => document.removeEventListener("mousedown", handleClickOutside);
}, []);


  return (
    <>
      <div
        className="d-flex align-items-center justify-content-center position-relative"
        style={{ height: "64px", backgroundColor: "#ffffff", margin: 0, padding: 0, width: "100%" }}
      >
        <h1 className="fw-bold fs-3 m-0">Asset Management</h1>
        {/* <img
          src="https://tse3.mm.bing.net/th/id/OIP.NTL-39zdrmgI0lZX4ZH3bQAAAA?cb=ucfimg2&ucfimg=1&rs=1&pid=ImgDetMain&o=7&rm=3"
          alt="Profile"
          className="rounded-circle position-absolute"
          style={{ width: "40px", height: "40px", objectFit: "cover", right: "10px" }}
        /> */}
       <div ref={profileRef} style={{ position: "absolute", right: "10px" }}>
  <img
    src="https://tse3.mm.bing.net/th/id/OIP.NTL-39zdrmgI0lZX4ZH3bQAAAA?cb=ucfimg2&ucfimg=1&rs=1&pid=ImgDetMain&o=7&rm=3"
    alt="Profile"
    className="rounded-circle"
    style={{ width: "40px", height: "40px", cursor: "pointer" }}
    onClick={() => setShowProfileMenu(prev => !prev)}
  />

  {showProfileMenu && (
    <div
      style={{
        position: "absolute",
        top: "50px",
        right: "0px",
        background: "#fff",
        border: "1px solid #ccc",
        borderRadius: "5px",
        padding: "5px",
        zIndex: 1000,
        minWidth: "100px",
        boxShadow: "0 2px 8px rgba(0,0,0,0.2)"
      }}
    >
      <button className="btn btn-danger w-100" onClick={handleLogout}>
        Logout
      </button>
    </div>
  )}
</div>



      </div>
<div className="d-flex justify-content-between align-items-center p-2">
    <h2 className="fw-bold fs-4 m-0">Dashboard</h2>

    {/* <button
        onClick={handleLogout}
        style={{
            padding: "6px 12px",
            borderRadius: "6px",
            border: "none",
            backgroundColor: "#dc3545",
            color: "#fff",
            cursor: "pointer",
        }}
    >
        Logout
    </button> */}
</div>

      <div className="d-flex gap-3 p-2">
        <div className="flex-grow-1 p-2">
          <div
            style={{
              height: "120px",
              backgroundColor: "#ffffff",
              borderLeft: "5px solid #0d6efd",
              borderRadius: "6px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "flex-start",
              paddingLeft: "12px",
              boxShadow: "0 0 6px rgba(0,0,0,0.05)",
            }}
          >
            <div className="fw-bold fs-2 text-primary">{totalUsers}</div>
            <div style={{ fontSize: "12px", color: "#6c757d" }}>Number of users</div>
          </div>
        </div>
        <div className="flex-grow-1 p-2">
          <div
            style={{
              height: "120px",
              backgroundColor: "#ffffff",
              borderLeft: "5px solid #fd950dff",
              borderRadius: "6px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "flex-start",
              paddingLeft: "12px",
              boxShadow: "0 0 6px rgba(0,0,0,0.05)",
            }}
          >
            <div className="fw-bold fs-2" style={{ color: "#fd950dff" }}>
              {totalRolePages * rolesPerPage}
            </div>
            <div style={{ fontSize: "12px", color: "#6c757d" }}>Number of roles</div>
          </div>
        </div>
        <div className="flex-grow-1 p-2">
          <div
            style={{
              height: "120px",
              backgroundColor: "#ffffff",
              borderLeft: "5px solid #b90dfdff",
              borderRadius: "6px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "flex-start",
              paddingLeft: "12px",
              boxShadow: "0 0 6px rgba(0,0,0,0.05)",
            }}
          >
            <div className="fw-bold fs-2" style={{ color: "#b90dfdff" }}>{activeAssetsCount}</div>
            <div style={{ fontSize: "12px", color: "#6c757d" }}>Active Assets</div>
          </div>
        </div>
        <div className="flex-grow-1 p-2">
          <div
            style={{
              height: "120px",
              backgroundColor: "#ffffff",
              borderLeft: "5px solid #0dfd41ff",
              borderRadius: "6px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "flex-start",
              paddingLeft: "12px",
              boxShadow: "0 0 6px rgba(0,0,0,0.05)",
            }}
          >
            <div className="fw-bold fs-2" style={{ color: "#0dfd41ff" }}>{inactiveAssetsCount}</div>
            <div style={{ fontSize: "12px", color: "#6c757d" }}>Inactive Assets</div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Dashboard;
