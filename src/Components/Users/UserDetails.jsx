import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
 import { navigate,useRef } from "react";

function UserDetails({ userId, setActivePage }) {
    const navigate = useNavigate();

    const [user, setUser] = useState(null);
    const [roles, setRoles] = useState([]);
    const [assets, setAssets] = useState([]);
    const [allRoles, setAllRoles] = useState([]);
    const [allAssets, setAllAssets] = useState([]);

    const [showRoleDeleteConfirm, setShowRoleDeleteConfirm] = useState(false);
    const [roleToDelete, setRoleToDelete] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [selectedRole, setSelectedRole] = useState("");

    const [showAssetModal, setShowAssetModal] = useState(false);
    const [selectedAsset, setSelectedAsset] = useState("");
    const [pendingDeleteAsset, setPendingDeleteAsset] = useState(null);

    const [showEditModal, setShowEditModal] = useState(false);
    const [editField, setEditField] = useState("");
    const [editValue, setEditValue] = useState("");





    const API = "http://localhost:8000"; 
 
    useEffect(() => {
        fetch(`${API}/user/${userId}`, { credentials: "include" })
            .then(res => res.json())
            .then(data => setUser(data))
            .catch(err => console.error(err));
    }, [userId]);

   
    useEffect(() => {
        fetch(`${API}/user/${userId}/roles`, { credentials: "include" })
            .then(res => res.json())
            .then(data => setRoles(Array.isArray(data) ? data : data.roles || []))
            .catch(err => console.error(err));
    }, [userId]);

    useEffect(() => {
        fetch(`${API}/users/${userId}/assets`, { credentials: "include" })
            .then(res => res.json())
            .then(data => setAssets(Array.isArray(data) ? data : data.assigned_assets || []))
            .catch(err => console.error(err));
    }, [userId]);

   
    useEffect(() => {
        fetch(`${API}/roles/all`, { credentials: "include" })
            .then(res => res.json())
            .then(data => setAllRoles(data.roles || []))
            .catch(err => console.error(err));
    }, []);

   
    useEffect(() => {
        fetch(`${API}/assets/all`, { credentials: "include" })
            .then(res => res.json())
            .then(data => setAllAssets(data || []))
            .catch(err => console.error(err));
    }, []);

const assignRole = async () => {
    try {
        const response = await fetch(
            `${API}/assign-role?user_id=${userId}&role_id=${selectedRole}`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
            }
        );

        if (!response.ok) {
            if (response.status === 403) {
                throw new Error("NOT_ALLOWED");
            }
            throw new Error("FAILED");
        }


        const res = await fetch(`${API}/user/${userId}/roles`, {
            credentials: "include"
        });

        const data = await res.json();
        setRoles(Array.isArray(data) ? data : data.roles || []);
        setSelectedRole("");
        setShowModal(false);

        toast.success("Role assigned!");

    } catch (err) {
        if (err.message === "NOT_ALLOWED") {
            toast.error("You are not allowed to assign roles");
        } else {
            toast.error("Failed to assign role");
        }
    }
};

    const handleDeleteRole = async (role_id) => {
        try {
            const res = await fetch(`${API}/remove-role?user_id=${userId}&role_id=${role_id}`, {
                method: "DELETE",
                credentials: "include",
            });
            if (!res.ok) throw new Error("Delete failed");
            setRoles(prev => prev.filter(r => r.id !== role_id));
            toast.success("Role deleted!");
        } catch (err) {
            console.error(err);
            toast.error("Failed to delete role");
        }
    };


    const assignAsset = async () => {
        if (!selectedAsset) return;
        try {
            const bodyData = {
                user_id: userId,
                asset_id: selectedAsset,
                assigned_on: new Date().toISOString().split("T")[0],
            };
            const res = await fetch(`${API}/assign-asset`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(bodyData),
            });
            if (!res.ok) throw new Error("Assign failed");
            toast.success("Asset assigned!");
            setShowAssetModal(false);
            setSelectedAsset("");
            const updatedAssets = await fetch(`${API}/users/${userId}/assets`, { credentials: "include" }).then(res => res.json());
            setAssets(Array.isArray(updatedAssets) ? updatedAssets : updatedAssets.assigned_assets || []);
        } catch (err) {
            console.error(err);
            toast.error("Failed to assign asset");
        }
    };


  const handleDeleteAsset = async (asset_id) => {
  try {
    const res = await fetch(`${API}/remove-asset?user_id=${userId}&asset_id=${asset_id}`, {
      method: "DELETE",
      credentials: "include", 
      headers: {
        "Content-Type": "application/json", 
      }
    });
    if (!res.ok) throw new Error("Delete failed");
    setAssets(prev => prev.filter(a => a.asset_id !== asset_id));
    toast.success("Asset deleted!");
  } catch (err) {
    console.error(err);
    toast.error("Failed to delete asset");
  }
};


    const handleOpenEdit = (field) => {
        setEditField(field);
        if (field === "is_active") setEditValue(Boolean(user.is_active));
        else setEditValue(user[field]);
        setShowEditModal(true);
    };

    const handleUpdateUser = async () => {
        try {
            const payload = { [editField]: editValue };
            const res = await fetch(`${API}/users/${userId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(payload),
            });
            if (!res.ok) throw new Error("Update failed");
            const updatedUser = await fetch(`${API}/user/${userId}`, { credentials: "include" }).then(res => res.json());
            setUser(updatedUser);
            setShowEditModal(false);
            toast.success("User updated!");
        } catch (err) {
            console.error(err);
            toast.error("Failed to update user");
        }
    };
const [loggedInUser, setLoggedInUser] = useState(null);
const [isAdmin, setIsAdmin] = useState(false);
useEffect(() => {
    fetch(`${API}/me`, { credentials: "include" })
        .then(res => res.json())
        .then(data => {
            setLoggedInUser(data);

            const adminExists = Array.isArray(data.roles) &&
                data.roles.some(r => r.toString().trim().toLowerCase() === "admin");
            setIsAdmin(adminExists);
        })
        .catch(err => console.error(err));
}, []);


const [showProfileMenu, setShowProfileMenu] = useState(false);
const handleLogout = async () => {
  try {
    await fetch("http://localhost:8000/logout", {
      method: "POST",
      credentials: "include", 
    });
    navigate("/login"); 
  } catch (error) {
    console.error("Logout failed:", error);
  }
};

const profileRef = useRef(null);

useEffect(() => {
  const handleClickOutside = (event) => {
    if (profileRef.current && !profileRef.current.contains(event.target)) {
      setShowProfileMenu(false); 
    }
  };

  document.addEventListener("mousedown", handleClickOutside);
  return () => document.removeEventListener("mousedown", handleClickOutside);
}, []);


    if (!user) return <p>Loading...</p>;

    const availableRoles = allRoles.filter(r => !roles.some(ur => ur.id === r.role_id));
    const availableAssets = allAssets.filter(a => !assets.some(ua => ua.asset_id === a.asset_id));

    return (
        <div className="d-flex bg-light" style={{ minHeight: "100vh" }}>
            <ToastContainer position="top-center" autoClose={2000} />

            <div className="flex-grow-1 p-1">
                <div className="d-flex align-items-center justify-content-center position-relative"
                    style={{ height: "64px", backgroundColor: "#fff", margin: 0, padding: 0, width: "100%" }}>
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

                
                <nav aria-label="breadcrumb" className="mb-2">
                    <ol className="breadcrumb bg-light px-2 py-1 rounded">
                        <li className="breadcrumb-item">
                            <span
                                className="text-primary fs-4"
                                style={{ cursor: "pointer" }}
                                // onClick={() => { setActivePage("users"); navigate("/users"); }}
                                onClick={() => {
  if (setActivePage) setActivePage("users");
  navigate("/users");
}}

                            >
                                Users
                            </span>
                        </li>
                        <li className="breadcrumb-item active text-dark fs-4">{user.name}</li>
                    </ol>
                </nav>

                <div className="p-2">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Name <i className="bi bi-pencil-fill ms-2" style={{ cursor: "pointer", color: "blue" }} onClick={() => handleOpenEdit("name")}></i></th>
                                <th>Email <i className="bi bi-pencil-fill ms-2" style={{ cursor: "pointer", color: "blue" }} onClick={() => handleOpenEdit("email")}></i></th>
                                <th>Is Active <i className="bi bi-pencil-fill ms-2" style={{ cursor: "pointer", color: "blue" }} onClick={() => handleOpenEdit("is_active")}></i></th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>{user.name}</td>
                                <td>{user.email}</td>
                                <td>{user.is_active ? "Yes" : "No"}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                {showEditModal && (
                    <div className="modal d-block" tabIndex="-1" style={{ background: "rgba(0,0,0,0.5)" }}>
                        <div className="modal-dialog modal-dialog-centered">
                            <div className="modal-content p-3">
                                <div className="modal-header">
                                    <h5 className="modal-title">Edit {editField}</h5>
                                    <button type="button" className="btn-close" onClick={() => setShowEditModal(false)}></button>
                                </div>
                                <div className="modal-body">
                                    {editField === "is_active" ? (
                                        <select className="form-select" value={editValue ? "true" : "false"} onChange={(e) => setEditValue(e.target.value === "true")}>
                                            <option value="true">Yes</option>
                                            <option value="false">No</option>
                                        </select>
                                    ) : (
                                        <input type="text" className="form-control" value={editValue} onChange={(e) => setEditValue(e.target.value)} />
                                    )}
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn btn-outline-dark" onClick={() => setShowEditModal(false)}>Cancel</button>
                                    <button type="button" className="btn btn-primary" onClick={handleUpdateUser}>Update</button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
                
              <div className="d-flex align-items-center mt-2">
    <h3 className="mb-0 ms-2">Roles</h3>
    <button
        className="btn btn-primary rounded-circle ms-2"
        style={{
            width: "30px",
            height: "30px",
            padding: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
        }}
        onClick={() => setShowModal(true)}
    >
        +
    </button>
</div>


                <div className="p-2">
                    <table className="table">
                        <thead>
                            <tr><th>Name</th><th>Version</th><th>Action</th></tr>
                        </thead>
                        <tbody>
                            {roles.map(r => (
                                <tr key={r.id}>
                                    <td>{r.name}</td>
                                    <td>{r.version}</td>
                                    <td>
                                        <i className="bi bi-trash-fill" style={{ cursor: "pointer", color: "red" }}
                                            onClick={() => { setRoleToDelete(r.id); setShowRoleDeleteConfirm(true); }}></i>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {showRoleDeleteConfirm && (
                        <div className="alert alert-warning position-fixed top-0 start-50 translate-middle-x mt-2" style={{ zIndex: 1055 }}>
                            <div className="d-flex justify-content-between align-items-center">
                                <span>Are you sure you want to remove this role?</span>
                                <div>
                                    <button className="btn btn-sm btn-danger me-2" onClick={async () => { await handleDeleteRole(roleToDelete); setShowRoleDeleteConfirm(false); setRoleToDelete(null); }}>Yes</button>
                                    <button className="btn btn-sm btn-secondary" onClick={() => { setShowRoleDeleteConfirm(false); setRoleToDelete(null); }}>No</button>
                                </div>
                            </div>
                        </div>
                    )}

                    {showModal && (
                        <div className="modal d-block" tabIndex="-1" style={{ background: "rgba(0,0,0,0.5)" }}>
                            <div className="modal-dialog modal-dialog-centered">
                                <div className="modal-content p-3">
                                    <div className="modal-header">
                                        <h5 className="modal-title">Assign Role</h5>
                                        <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
                                    </div>
                                    <div className="modal-body">
                                        <select className="form-select" value={selectedRole} onChange={e => setSelectedRole(e.target.value)}>
                                            <option value="">Select Role</option>
                                            {availableRoles.map(r => (<option key={r.role_id} value={r.role_id}>{r.role_name}</option>))}
                                        </select>
                                        {availableRoles.length === 0 && <p className="text-muted mt-2">All roles are already assigned.</p>}
                                    </div>
                                    <div className="modal-footer">
                                        <button type="button" className="btn btn-outline-dark" onClick={() => setShowModal(false)}>Cancel</button>
                                        <button type="button" className="btn btn-primary" disabled={!selectedRole} onClick={assignRole}>Assign</button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <h3 className="d-flex align-items-center gap-2" style={{ marginLeft: "12px" }}>
    Assets
    <button
        className="btn btn-primary rounded-circle"
        style={{
            width: "30px",
            height: "30px",
            padding: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
        }}
        onClick={() => setShowAssetModal(true)}
    >
        +
    </button>
</h3>

                <div className="p-2">
                    <table className="table">
                        <thead>
                            <tr><th>Name</th><th>Description</th><th>Type</th><th>Action</th></tr>
                        </thead>
                        <tbody>
                            {assets.map(a => (
                                <tr key={a.asset_id}>
                                    <td>{a.asset_name}</td>
                                    <td>{a.description}</td>
                                    <td>{a.asset_type}</td>
                                    <td>
                                        <i className="bi bi-trash-fill" style={{ cursor: "pointer", color: "red" }} onClick={() => setPendingDeleteAsset(a.asset_id)}></i>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {pendingDeleteAsset && (
                        <div className="alert alert-warning alert-dismissible fade show position-fixed top-0 start-50 translate-middle-x" style={{ zIndex: 1055 }}>
                            Are you sure you want to delete this asset?
                            <div className="mt-2 text-end">
                                <button className="btn btn-sm btn-danger me-2" onClick={async () => { await handleDeleteAsset(pendingDeleteAsset); setPendingDeleteAsset(null); }}>Confirm</button>
                                <button className="btn btn-sm btn-secondary" onClick={() => setPendingDeleteAsset(null)}>Cancel</button>
                            </div>
                        </div>
                    )}

                    {showAssetModal && (
                        <div className="modal d-block" tabIndex="-1" style={{ background: "rgba(0,0,0,0.5)" }}>
                            <div className="modal-dialog modal-dialog-centered">
                                <div className="modal-content p-3">
                                    <div className="modal-header">
                                        <h5 className="modal-title">Assign Asset</h5>
                                        <button type="button" className="btn-close" onClick={() => setShowAssetModal(false)}></button>
                                    </div>
                                    <div className="modal-body">
                                        <select className="form-select" value={selectedAsset} onChange={e => setSelectedAsset(e.target.value)}>
                                            <option value="">Select Asset</option>
                                            {availableAssets.map(a => (<option key={a.asset_id} value={a.asset_id}>{a.asset_name} ({a.asset_type})</option>))}
                                        </select>
                                        {availableAssets.length === 0 && <p className="text-muted mt-2">All assets are already assigned.</p>}
                                    </div>
                                    <div className="modal-footer">
                                        <button type="button" className="btn btn-outline-dark" onClick={() => setShowAssetModal(false)}>Cancel</button>
                                        <button type="button" className="btn btn-primary" disabled={!selectedAsset} onClick={assignAsset}>Assign</button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default UserDetails;