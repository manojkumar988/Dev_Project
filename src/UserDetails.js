import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Link } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";


const API = "http://127.0.0.1:8000";
const TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIyOWQ1MGE4ZC1hYWY3LTQ5ODQtOTVlMy03YzlkOGU0Y2JiNWYiLCJleHAiOjE3NjgzNDY1NzV9.zR3Xn-ZEE_HYb6uthgWGkFEj0jWwhLTkQ_Cr3zOTdLw";

function UserDetails() {
    const { id } = useParams();
    const [active, setActive] = useState("users");
    const [user, setUser] = useState(null);
    const [roles, setRoles] = useState([]);
    const [assets, setAssets] = useState([]);
    const [showRoleDeleteConfirm, setShowRoleDeleteConfirm] = useState(false);
    const [roleToDelete, setRoleToDelete] = useState(null);
    const [editUserData, setEditUserData] = useState({ name: "", email: "", is_active: true });
    const [allAssets, setAllAssets] = useState([]);
    const [showAssetModal, setShowAssetModal] = useState(false);
    const [selectedAsset, setSelectedAsset] = useState("");
    const [pendingDeleteAsset, setPendingDeleteAsset] = useState(null);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editField, setEditField] = useState("");
    const [editValue, setEditValue] = useState("");


    useEffect(() => {
        fetch(`${API}/assets/all`, {
            headers: { Authorization: `Bearer ${TOKEN}` },
        })
            .then(res => res.json())
            .then(data => setAllAssets(data || []))
            .catch(err => console.error("Fetch all assets error:", err));
    }, []);


    useEffect(() => {
        fetch(`${API}/users/${id}/assets`, {
            headers: { Authorization: `Bearer ${TOKEN}` },
        })
            .then(res => res.json())
            .then(data => setAssets(Array.isArray(data) ? data : data.assigned_assets || []))
            .catch(err => console.error("Fetch user assets error:", err));
    }, [id]);


    const availableAssets = allAssets.filter(
        a => !assets.some(as => as.asset_id === a.asset_id)
    );




    const assignAsset = async () => {
        if (!selectedAsset) return;

        try {
            const bodyData = {
                user_id: user.id,
                asset_id: selectedAsset,
                assigned_on: new Date().toISOString().split("T")[0],
            };

            const res = await fetch(`${API}/assign-asset`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${TOKEN}`,
                },
                body: JSON.stringify(bodyData),
            });

            if (!res.ok) throw new Error("Assign failed");

            // alert("Asset assigned successfully!");
            toast.success("Done!");
            setShowAssetModal(false);
            setSelectedAsset("");


            const updatedAssets = await fetch(`${API}/users/${user.id}/assets`, {
                headers: { Authorization: `Bearer ${TOKEN}` },
            }).then(res => res.json());

            setAssets(Array.isArray(updatedAssets) ? updatedAssets : updatedAssets.assigned_assets || []);
        } catch (err) {
            console.error(err);
            // alert("Failed to assign asset");
            toast.error("Failed to assign asset");

        }
    };



    const [allRoles, setAllRoles] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [selectedRole, setSelectedRole] = useState("");


    // useEffect(() => {
    //     fetch(`${API}/user/${id}`, {
    //         headers: { Authorization: `Bearer ${TOKEN}` },
    //     })
    //         .then(res => res.json())
    //         .then(data => {
    //             setUser(data);
    //         });
    // }, [id]);

    useEffect(() => {
        fetch(`${API}/user/${id}/roles`, {
            headers: { Authorization: `Bearer ${TOKEN}` },
        })
            .then(res => res.json())
            .then(data => setRoles(Array.isArray(data) ? data : data.roles || []));
    }, [id]);

    useEffect(() => {
        fetch(`${API}/users/${id}/assets`, {
            headers: { Authorization: `Bearer ${TOKEN}` },
        })
            .then(res => res.json())
            .then(data => setAssets(Array.isArray(data) ? data : data.assigned_assets || []));
    }, [id]);
    useEffect(() => {
        fetch(`${API}/roles/all`, {
            headers: { Authorization: `Bearer ${TOKEN}` }
        })
            .then(res => res.json())
            .then(data => setAllRoles(data.roles || []))
            .catch(err => console.error("Fetch all roles error:", err));
    }, []);


    const availableRoles = allRoles.filter(
        ar => !roles.some(r => r.id === ar.role_id)
    );



    const assignRole = async () => {
        try {
            await fetch(
                `${API}/assign-role?user_id=${user.id}&role_id=${selectedRole}`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${TOKEN}`
                    }
                }
            );


            const res = await fetch(`${API}/user/${user.id}/roles`, {
                headers: { Authorization: `Bearer ${TOKEN}` }
            });
            const data = await res.json();
            toast.success("Done!");
            setRoles(Array.isArray(data) ? data : data.roles || []);

            setSelectedRole("");
            setShowModal(false);

        } catch (err) {
            console.error(err);
            // alert("Failed to assign role");
            toast.error("Failed to assign role");

        }
    };
    const handleDelete = async (role_id) => {


        // if (!window.confirm("Are you sure you want to remove this role?")) return;

        try {
            const response = await fetch(`${API}/remove-role?user_id=${user.id}&role_id=${role_id}`, {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${TOKEN}`
                }
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || "Failed to delete role on server");
            }


            setRoles(prev => prev.filter(r => r.id !== role_id));
            toast.success("Role deleted successfully!");
        } catch (err) {
            console.error("Failed to delete role:", err);
            toast.error(`Failed to delete role: ${err.message}`);

        }
    };
    const handleDeleteAsset = async (asset_id) => {
        // if (!window.confirm("Are you sure you want to remove this asset?")) return;

        try {
            const res = await fetch(`${API}/remove-asset?user_id=${user.id}&asset_id=${asset_id}`, {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${TOKEN}`
                }
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.message || "Failed to remove asset");
            }
            setAssets(prev => prev.filter(a => a.asset_id !== asset_id));
            // alert("Asset removed successfully!");
            toast.success("Asset deleted successfully!");
        } catch (err) {
            console.error(err);
            // alert("Failed to remove asset on server");
            toast.error("Delete failed");

        }
    };
    // useEffect(() => {
    //     fetch(`${API}/user/${id}`, {
    //         headers: { Authorization: `Bearer ${TOKEN}` },
    //     })
    //         .then(res => res.json())
    //         .then(data => setUser(data))
    //         .catch(err => console.error(err));
    // }, [id]);

    useEffect(() => {
        fetch(`${API}/user/${id}`, {
            headers: { Authorization: `Bearer ${TOKEN}` },
        })
            .then((res) => res.json())
            .then((data) => setUser(data))
            .catch((err) => console.error(err));
    }, [id]);

    const handleOpenEdit = (field) => {
        setEditField(field);

        if (field === "is_active") {
            setEditValue(Boolean(user.is_active));
        } else {
            setEditValue(user[field]);
        }

        setShowEditModal(true);
    };


    const handleUpdateUser = async () => {
        try {
            const payload = { [editField]: editValue };

            const res = await fetch(`${API}/users/${id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${TOKEN}`,
                },
                body: JSON.stringify(payload),
            });

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.detail || "Failed to update user");
            }
            const updatedUser = await fetch(`${API}/user/${id}`, {
                headers: { Authorization: `Bearer ${TOKEN}` },
            }).then(res => res.json());

            setUser(updatedUser);
            setShowEditModal(false);
            toast.success("User updated successfully!");
        } catch (err) {
            console.error(err);
            toast.error("Failed to update user");
        }
    };


    if (!user) return <p>Loading...</p>;

    return (
        <div className="d-flex bg-light" style={{ minHeight: "100vh" }}>
            <ToastContainer position="top-center" autoClose={2000} />
            <div
                className="text-white d-flex flex-column align-items-center pt-3"
                style={{
                    width: "80px",
                    height: "100vh",
                    backgroundColor: "#0d6efd",
                    position: "sticky",
                    top: 0
                }}>
                <div className="d-flex flex-column gap-3 align-items-center">
                    <button onClick={() => setActive("users")}
                        className={active === "users" ? "bg-white text-dark rounded" : "text-white"}
                        style={{ border: "none", background: "none", width: "50px", height: "50px" }}>
                        <i className="bi bi-person-fill fs-3"></i>
                    </button>

                    <button onClick={() => setActive("roles")}
                        className={active === "roles" ? "bg-white text-dark rounded" : "text-white"}
                        style={{ border: "none", background: "none", width: "50px", height: "50px" }}>
                        <i className="bi bi-tools fs-3"></i>
                    </button>

                    <button onClick={() => setActive("assets")}
                        className={active === "assets" ? "bg-white text-dark rounded" : "text-white"}
                        style={{ border: "none", background: "none", width: "50px", height: "50px" }}>
                        <i className="bi bi-box-seam fs-3"></i>
                    </button>

                    <button onClick={() => setActive("dashboard")}
                        className={active === "dashboard" ? "bg-white text-dark rounded" : "text-white"}
                        style={{ border: "none", background: "none", width: "50px", height: "50px" }}>
                        <i className="bi bi-bar-chart-fill fs-3"></i>
                    </button>
                </div>
            </div>


            <div className="flex-grow-1 p-1">

                <div
                    className="d-flex align-items-center justify-content-center position-relative"
                    style={{
                        height: "64px",
                        backgroundColor: "#ffffff",
                        margin: 0,
                        padding: 0,
                        width: "100%"
                    }}
                >
                    <h1 className="fw-bold fs-3 m-0">Asset Management</h1>

                    <img
                        src="https://tse3.mm.bing.net/th/id/OIP.NTL-39zdrmgI0lZX4ZH3bQAAAA?cb=ucfimg2&ucfimg=1&rs=1&pid=ImgDetMain&o=7&rm=3"
                        alt="Profile"
                        className="rounded-circle position-absolute"
                        style={{
                            width: "40px",
                            height: "40px",
                            objectFit: "cover",
                            right: "10px"
                        }}
                    />
                </div>



                {user && (
                    <nav aria-label="breadcrumb" className="mb-2">
                        <ol className="breadcrumb bg-light px-2 py-1 rounded">
                            <li className="breadcrumb-item">
                                <Link to="/" className="text-primary fs-4">Users</Link>
                            </li>
                            <li className="breadcrumb-item active text-dark fs-4" >
                                {user.name}
                            </li>
                        </ol>
                    </nav>
                )}
                <div className="p-2">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>
                                    Name
                                    <i
                                        class="bi bi-pencil-fill ms-2"
                                        style={{ cursor: "pointer", color: "blue" }}
                                        onClick={() => handleOpenEdit("name")}
                                    ></i>
                                </th>

                                <th>
                                    Email
                                    <i
                                        class="bi bi-pencil-fill ms-2"
                                        style={{ cursor: "pointer", color: "blue" }}
                                        onClick={() => handleOpenEdit("email")}
                                    ></i>
                                </th>

                                <th>
                                    Is Active
                                    <i
                                        class="bi bi-pencil-fill ms-2"
                                        style={{ cursor: "pointer", color: "blue" }}
                                        onClick={() => handleOpenEdit("is_active")}
                                    ></i>
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            <tr>
                                <td>{user.name}</td>
                                <td>{user.email}</td>
                                <td>{user.is_active === false ? "No" : "Yes"}</td>
                            </tr>
                        </tbody>

                    </table>

                    {showEditModal && (
                        <div
                            className="modal d-block"
                            tabIndex="-1"
                            style={{ background: "rgba(0,0,0,0.5)" }}
                        >
                            <div className="modal-dialog modal-dialog-centered">
                                <div className="modal-content p-3">
                                    <div className="modal-header">
                                        <h5 className="modal-title">Edit {editField}</h5>
                                        <button
                                            type="button"
                                            className="btn-close"
                                            onClick={() => setShowEditModal(false)}
                                        ></button>
                                    </div>
                                    <div className="modal-body">
                                        {editField === "is_active" ? (
                                            <select
                                                className="form-select"
                                                value={editValue ? "true" : "false"}
                                                onChange={(e) => setEditValue(e.target.value === "true")}
                                            >
                                                <option value="true">Yes</option>
                                                <option value="false">No</option>
                                            </select>
                                        ) : (
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={editValue}
                                                onChange={(e) => setEditValue(e.target.value)}
                                            />
                                        )}



                                    </div>

                                    <div className="modal-footer">
                                        <button
                                            type="button"
                                            className="btn btn-outline-dark"
                                            onClick={() => setShowEditModal(false)}
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="button"
                                            className="btn btn-primary"
                                            onClick={handleUpdateUser}
                                        >
                                            Update
                                        </button>

                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                </div>

                <div className="d-flex justify-content-between align-items-center p-2">
                    <div className="d-flex justify-content-between align-items-center mt-2">
                        <h3>Roles</h3>
                        <button
                            className="btn btn-primary rounded-circle"
                            style={{ width: "30px", height: "30px", padding: 0, display: "flex", alignItems: "center", justifyContent: "center", marginLeft: "10px" }}
                            onClick={() => setShowModal(true)}
                        >
                            +
                        </button>
                    </div>

                </div>

                <div className="p-2">
                    <table className="table ">
                        <thead>
                            <tr>

                                <th>Name</th>
                                <th>Version</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {roles.map(r => (
                                <tr key={r.id}>
                                    <td>{r.name}</td>
                                    <td>{r.version}</td>
                                    <td>
                                        {/* <i
                                            className="bi bi-trash-fill"
                                            style={{ cursor: "pointer", color: "red" }}
                                            onClick={() => handleDelete(r.id)}
                                        ></i> */}
                                        <i
                                            className="bi bi-trash-fill"
                                            style={{ cursor: "pointer", color: "red" }}
                                            onClick={() => {
                                                setRoleToDelete(r.id);
                                                setShowRoleDeleteConfirm(true);
                                            }}
                                        ></i>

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
                                    <button
                                        className="btn btn-sm btn-danger me-2"
                                        onClick={async () => {
                                            try {
                                                await handleDelete(roleToDelete);
                                            } finally {
                                                setShowRoleDeleteConfirm(false);
                                                setRoleToDelete(null);
                                            }
                                        }}
                                    >
                                        Yes
                                    </button>
                                    <button
                                        className="btn btn-sm btn-secondary"
                                        onClick={() => {
                                            setShowRoleDeleteConfirm(false);
                                            setRoleToDelete(null);
                                        }}
                                    >
                                        No
                                    </button>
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
                                        <select
                                            className="form-select"
                                            value={selectedRole}
                                            onChange={e => setSelectedRole(e.target.value)}
                                        >
                                            <option value="">Select Role</option>
                                            {availableRoles.map(r => (
                                                <option key={r.role_id} value={r.role_id}>
                                                    {r.role_name}
                                                </option>
                                            ))}
                                        </select>
                                        {availableRoles.length === 0 && (
                                            <p className="text-muted mt-2">All roles are already assigned.</p>
                                        )}
                                    </div>

                                    <div className="modal-footer">
                                        <button
                                            type="button"
                                            className="btn btn-outline-dark"
                                            onClick={() => setShowModal(false)}
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="button"
                                            className="btn btn-primary"
                                            disabled={!selectedRole}
                                            onClick={async () => {
                                                try {

                                                    const res = await fetch(`${API}/assign-role?user_id=${user.id}&role_id=${selectedRole}`, {
                                                        method: "POST",
                                                        headers: {
                                                            "Content-Type": "application/json",
                                                            "Authorization": `Bearer ${TOKEN}`
                                                        }
                                                    });

                                                    if (!res.ok) throw new Error("Assign failed");

                                                    toast.success("Done!");
                                                    setShowModal(false);
                                                    setSelectedRole("");


                                                    const rolesRes = await fetch(`${API}/user/${user.id}/roles`, {
                                                        headers: { Authorization: `Bearer ${TOKEN}` },
                                                    });
                                                    const rolesData = await rolesRes.json();
                                                    setRoles(Array.isArray(rolesData) ? rolesData : rolesData.roles || []);

                                                } catch (err) {
                                                    console.error(err);
                                                    // alert("Failed to assign role");
                                                    toast.error("Failed to assign role");

                                                }
                                            }}
                                        >
                                            Assign
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}


                </div>

                <h3 className="d-flex align-items-center gap-2 " style={{ marginLeft: "12px" }}>
                    Assets
                    <button
                        className="btn btn-primary rounded-circle"
                        style={{
                            width: "30px",
                            height: "30px",
                            padding: 0,

                            lineHeight: "1"
                        }}
                        onClick={() => setShowAssetModal(true)}
                    >
                        +
                    </button>
                </h3>



                <div className="p-2">
                    <table className="table ">
                        <thead>
                            <tr>

                                <th>Name</th>
                                <th>Description</th>
                                <th>Type</th>

                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {assets.map(a => (
                                <tr key={a.asset_id}>
                                    <td>{a.asset_name}</td>
                                    <td>{a.description}</td>
                                    <td>{a.asset_type}</td>

                                    <td>
                                        {/* <i
                                            className="bi bi-trash-fill"
                                            style={{ cursor: "pointer", color: "red" }}
                                            onClick={() => handleDeleteAsset(a.asset_id)}
                                        ></i> */}
                                        <i
                                            className="bi bi-trash-fill"
                                            style={{ cursor: "pointer", color: "red" }}
                                            onClick={() => setPendingDeleteAsset(a.asset_id)}
                                        ></i>



                                    </td>

                                </tr>
                            ))}
                        </tbody>
                        <tfoot>
                        </tfoot>
                    </table>
                    {pendingDeleteAsset && (
                        <div
                            className="alert alert-warning alert-dismissible fade show position-fixed top-0 start-50 translate-middle-x"
                            style={{ zIndex: 1055, width: "fit-content" }}
                            role="alert"
                        >
                            Are you sure you want to delete this asset?
                            <div className="mt-2 text-end">
                                <button
                                    className="btn btn-sm btn-danger me-2"
                                    onClick={async () => {
                                        try {
                                            const res = await fetch(`${API}/remove-asset?user_id=${user.id}&asset_id=${pendingDeleteAsset}`, {
                                                method: "DELETE",
                                                headers: { Authorization: `Bearer ${TOKEN}` },
                                            });
                                            if (!res.ok) throw new Error("Delete failed");
                                            setAssets(prev => prev.filter(a => a.asset_id !== pendingDeleteAsset));
                                            toast.success("Asset deleted successfully!");
                                        } catch (err) {
                                            console.error(err);
                                            toast.error("Delete failed");
                                        } finally {
                                            setPendingDeleteAsset(null);
                                        }
                                    }}
                                >
                                    Confirm
                                </button>
                                <button
                                    className="btn btn-sm btn-secondary"
                                    onClick={() => setPendingDeleteAsset(null)}
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    )}



                </div>


                {showAssetModal && (
                    <div className="modal d-block" tabIndex="-1" style={{ background: "rgba(0,0,0,0.5)" }}>
                        <div className="modal-dialog modal-dialog-centered">
                            <div className="modal-content p-3">
                                <div className="modal-header">
                                    <h5 className="modal-title">Assign Asset</h5>
                                    <button type="button" className="btn-close" onClick={() => setShowAssetModal(false)}></button>
                                </div>

                                <div className="modal-body">
                                    <select
                                        className="form-select"
                                        value={selectedAsset}
                                        onChange={e => setSelectedAsset(e.target.value)}
                                    >
                                        <option value="">Select Asset</option>
                                        {availableAssets.map(a => (
                                            <option key={a.asset_id} value={a.asset_id}>
                                                {a.asset_name} ({a.asset_type})
                                            </option>
                                        ))}
                                    </select>

                                    {availableAssets.length === 0 && (
                                        <p className="text-muted mt-2">All assets are already assigned.</p>
                                    )}
                                </div>


                                <div className="modal-footer">
                                    <button type="button" className="btn btn-outline-dark" onClick={() => setShowAssetModal(false)}>
                                        Cancel
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-primary"
                                        disabled={!selectedAsset}
                                        onClick={assignAsset}
                                    >
                                        Assign
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}



            </div>
        </div>
    );
}

export default UserDetails;
