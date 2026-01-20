import { useState, useEffect } from "react";
import Cookies from "js-cookie";
import { useRef } from "react";
import { useNavigate } from "react-router-dom";
const Roles = () => {
    const [roles, setRoles] = useState([]);
    const [roleSearch, setRoleSearch] = useState("");
    const [roleSearchId, setRoleSearchId] = useState("");
    const [roleCurrentPage, setRoleCurrentPage] = useState(1);
    const rolesPerPage = 4;
    const [totalRolePages, setTotalRolePages] = useState(1);
    const [showRoleModal, setShowRoleModal] = useState(false);
    const [showRoleDetailsModal, setShowRoleDetailsModal] = useState(false);
    const [newRole, setNewRole] = useState({ role_name: "", version: "", is_active: true });
    const [selectedRole, setSelectedRole] = useState(null);


const [showProfileMenu, setShowProfileMenu] = useState(false); // toggle logout menu
const profileRef = useRef(null); // reference for click-outside detection
const navigate = useNavigate(); // for navigation after logout

    const API = "http://localhost:8000"; 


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


    const handleRoleSubmit = (e) => {
        e.preventDefault();
        fetch(`${API}/roles`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({
                name: newRole.role_name,
                version: newRole.version,
                is_active: newRole.is_active
            })
        })
            .then(res => res.json())
            .then(data => {
                setRoles(prev => [...prev, {
                    role_id: data.id,
                    role_name: data.name,
                    version: data.version,
                    is_active: data.is_active
                }]);
                setRoleSearchId("");
                setShowRoleModal(false);
                setNewRole({ role_name: "", version: "", is_active: true });
            })
            .catch(err => console.error("Create role error:", err));
    };

   const filteredRoles = roles.filter((r) =>
  roleSearchId === ""
    ? true
    : r.role_id.toString().includes(roleSearchId) ||
      r.role_name.toLowerCase().includes(roleSearchId.toLowerCase())
);


    const indexOfLastRole = roleCurrentPage * rolesPerPage;
    const indexOfFirstRole = indexOfLastRole - rolesPerPage;
    const currentRoles = filteredRoles.slice(indexOfFirstRole, indexOfLastRole);
const handleLogout = async () => {
  try {
    await fetch("http://localhost:8000/logout", {
      method: "POST",
      credentials: "include", // send cookies
    });
    navigate("/login"); // redirect to login page
  } catch (error) {
    console.error("Logout failed:", error);
  }
};
useEffect(() => {
  const handleClickOutside = (event) => {
    if (profileRef.current && !profileRef.current.contains(event.target)) {
      setShowProfileMenu(false); // hide menu if clicked outside
    }
  };

  document.addEventListener("mousedown", handleClickOutside);
  return () => document.removeEventListener("mousedown", handleClickOutside);
}, []);

    return (
        <>
            <div className="d-flex align-items-center justify-content-center position-relative"
                style={{ height: "64px", backgroundColor: "#ffffff", margin: 0, padding: 0, width: "100%" }}>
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

            <div className="p-2">
               <div className="d-flex">
                    <div className="col">
                        <h2 className="fw-bold fs-4 m-0">Roles</h2>
                    </div>
                </div>
            </div>

            <div className="d-flex justify-content-between align-items-center p-2">
                <input
                    type="text"
                    className="form-control"
                    style={{ width: "250px" }}
                    placeholder="Search by Role ID"
                    value={roleSearchId}
                    onChange={(e) => {
                        setRoleSearchId(e.target.value);
                        setRoleCurrentPage(1);
                    }}
                />

                <button className="btn btn-primary" onClick={() => {
                    setNewRole({ role_name: "", version: "", is_active: true });
                    setShowRoleModal(true);
                }}>
                    <i className="bi bi-plus me-1"></i> Create Role
                </button>
            </div>

            <div className="table-responsive p-3">
                <table className="table table-hover">
                    <thead>
                        <tr>
                            <th>Role ID</th>
                            <th>Name</th>
                            <th>Version</th>
                            <th>Active</th>
                        </tr>
                    </thead>
                    <tbody>
                        {(roles || []).length > 0 ? (
                            // (roles || []).map((r) => (
                                (filteredRoles || []).map((r) => (

                                <tr
                                    key={r.role_id}
                                    style={{ cursor: "pointer" }}
                                    onClick={() => {
                                        setSelectedRole({ ...r });
                                        setShowRoleDetailsModal(true);
                                    }}
                                >
                                    <td>{r.role_id}</td>
                                    <td>{r.role_name}</td>
                                    <td>{r.version}</td>
                                    <td>{r.is_active ? "Yes" : "No"}</td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="4" className="text-center">
                                    No roles found
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

       
            <ul className="pagination justify-content-end p-2">
                <li className={`page-item ${roleCurrentPage === 1 ? "disabled" : ""}`}>
                    <button
                        className="page-link"
                        onClick={() => setRoleCurrentPage(Math.max(roleCurrentPage - 1, 1))}
                    >
                        &lt;
                    </button>
                </li>

                {(() => {
                    const pages = [];
                    pages.push(1);

                    for (let i = 2; i <= Math.min(roleCurrentPage + 1, totalRolePages - 1); i++) {
                        pages.push(i);
                    }

                    if (!pages.includes(totalRolePages)) pages.push(totalRolePages);

                    return pages.map(num => (
                        <li
                            key={num}
                            className={`page-item ${roleCurrentPage === num ? "active" : ""}`}
                        >
                            <button className="page-link" onClick={() => setRoleCurrentPage(num)}>
                                {num}
                            </button>
                        </li>
                    ));
                })()}

                <li className={`page-item ${roleCurrentPage === totalRolePages ? "disabled" : ""}`}>
                    <button
                        className="page-link"
                        onClick={() => setRoleCurrentPage(Math.min(roleCurrentPage + 1, totalRolePages))}
                    >
                        &gt;
                    </button>
                </li>
            </ul>

          
            {showRoleModal && (
                <div className="modal d-block" tabIndex="-1" style={{ background: "rgba(0,0,0,0.5)" }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content p-3">
                            <div className="modal-header">
                                <h5 className="modal-title">Create Role</h5>
                                <button
                                    type="button"
                                    className="btn-close"
                                    onClick={() => setShowRoleModal(false)}
                                ></button>
                            </div>

                            <form onSubmit={handleRoleSubmit}>
                                <div className="modal-body">
                                    <div className="mb-3">
                                        <label className="form-label">Role Name</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={newRole.role_name}
                                            onChange={(e) =>
                                                setNewRole({ ...newRole, role_name: e.target.value })
                                            }
                                            required
                                        />
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label">Version</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={newRole.version}
                                            onChange={(e) =>
                                                setNewRole({ ...newRole, version: e.target.value })
                                            }
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="modal-footer">
                                    <button
                                        type="button"
                                        className="btn btn-outline-dark"
                                        onClick={() => setShowRoleModal(false)}
                                    >
                                        Cancel
                                    </button>
                                    <button type="submit" className="btn btn-primary">
                                        Submit
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}


            {showRoleDetailsModal && selectedRole && (
                <div className="modal d-block" tabIndex="-1" style={{ background: "rgba(0,0,0,0.5)" }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content p-3">
                            <div className="modal-header">
                                <h5 className="modal-title">Edit Role</h5>
                                <button className="btn-close" onClick={() => setShowRoleDetailsModal(false)} />
                            </div>

                            <div className="modal-body">
                                <div className="mb-3">
                                    <label className="form-label">Role Name</label>
                                    <input className="form-control" value={selectedRole.role_name} readOnly />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Version</label>
                                    <input className="form-control" value={selectedRole.version} readOnly />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Active</label>
                                    <select
                                        className="form-select"
                                        value={selectedRole.is_active}
                                        onChange={(e) =>
                                            setSelectedRole({
                                                ...selectedRole,
                                                is_active: e.target.value === "true",
                                            })
                                        }
                                    >
                                        <option value="true">Yes</option>
                                        <option value="false">No</option>
                                    </select>
                                </div>
                            </div>

                            <div className="modal-footer">
                                <button
                                    className="btn btn-outline-dark"
                                    onClick={() => setShowRoleDetailsModal(false)}
                                >
                                    Cancel
                                </button>

                                <button
                                    className="btn btn-primary"
                                    onClick={async () => {
                                        try {
                                            const res = await fetch(
                                                `${API}/roles/${selectedRole.role_id}`,
                                                {
                                                    method: "PATCH",
                                                    headers: {
                                                        "Content-Type": "application/json",
                                                    },
                                                    credentials: "include", 
                                                    body: JSON.stringify({ is_active: selectedRole.is_active }),
                                                }
                                            );

                                            if (!res.ok) throw new Error("Failed to update role");
                                            setRoles((prev) =>
                                                prev.map((r) =>
                                                    r.role_id === selectedRole.role_id
                                                        ? { ...r, is_active: selectedRole.is_active }
                                                        : r
                                                )
                                            );

                                            setShowRoleDetailsModal(false);
                                            alert("Role updated successfully!");
                                        } catch (err) {
                                            console.error(err);
                                            alert("Error updating role!");
                                        }
                                    }}
                                >
                                    Update
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default Roles;
