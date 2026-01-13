import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./MainPage.css";

const API = "http://127.0.0.1:8000";
const TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIyOWQ1MGE4ZC1hYWY3LTQ5ODQtOTVlMy03YzlkOGU0Y2JiNWYiLCJleHAiOjE3NjgzNDY1NzV9.zR3Xn-ZEE_HYb6uthgWGkFEj0jWwhLTkQ_Cr3zOTdLw";


const AssetManagment = () => {

    const navigate = useNavigate();


    const [users, setUsers] = useState([]);
    const [searchId, setSearchId] = useState("");
    const [currentPage, setCurrentPage] = useState(1);

    const usersPerPage = 4;
    const [totalUsers, setTotalUsers] = useState(0);
    const filteredUsers = (users || []).filter(u =>
        searchId === "" ? true : u.id.toString() === searchId
    );
    const indexOfLastUser = currentPage * usersPerPage;
    const indexOfFirstUser = indexOfLastUser - usersPerPage;
    // const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);



    const [totalPages, setTotalPages] = useState(1);

    const [roles, setRoles] = useState([]);
    const [allRoles, setAllRoles] = useState([]);
    const [roleSearch, setRoleSearch] = useState("");
    const [roleSearchId, setRoleSearchId] = useState("");
    const [roleCurrentPage, setRoleCurrentPage] = useState(1);
    const rolesPerPage = 4;
    const [totalRolePages, setTotalRolePages] = useState(1);
    const filteredRoles = (roles || []).filter(r =>
        roleSearch === "" ? true : r.name.includes(roleSearch)
    );
    const indexOfLastRole = roleCurrentPage * rolesPerPage;
    const indexOfFirstRole = indexOfLastRole - rolesPerPage;
    const currentRoles = filteredRoles.slice(indexOfFirstRole, indexOfLastRole);


    const [assets, setAssets] = useState([]);
    const [assetSearch, setAssetSearch] = useState("");
    const [assetSearchId, setAssetSearchId] = useState("");
    const [assetCurrentPage, setAssetCurrentPage] = useState(1);
    const assetsPerPage = 4;
    const [totalAssetPages, setTotalAssetPages] = useState(1);
    const [activeAssetsCount, setActiveAssetsCount] = useState(0);
    const [inactiveAssetsCount, setInactiveAssetsCount] = useState(0);
    const filteredAssets = (assets || []).filter(a =>
        assetSearch === "" ? true : a.name.includes(assetSearch)
    );
    const indexOfLastAsset = assetCurrentPage * assetsPerPage;
    const indexOfFirstAsset = indexOfLastAsset - assetsPerPage;
    const currentAssets = filteredAssets.slice(indexOfFirstAsset, indexOfLastAsset);
    const [totalAssets, setTotalAssets] = useState(0);
    const [showModal, setShowModal] = useState(false);
    const [showRoleModal, setShowRoleModal] = useState(false);
    const [showRoleDetailsModal, setShowRoleDetailsModal] = useState(false);
    const [showAssetModal, setShowAssetModal] = useState(false);
    const [currentAssetPage, setCurrentAssetPage] = useState(1);
    const [selectedAsset, setSelectedAsset] = useState(null);
    const [showAssetDetailsModal, setShowAssetDetailsModal] = useState(false);


    const [newUser, setNewUser] = useState({ name: "", email: "", password: "", is_active: true });
    const [newRole, setNewRole] = useState({ role_name: "", version: "", is_active: true });
    const [newAsset, setNewAsset] = useState({ asset_name: "", description: "", asset_type: "", is_active: true });


    const [selectedRole, setSelectedRole] = useState(null);


    const [active, setActive] = useState("users");


    useEffect(() => {
        fetch(`${API}/users?offset=${(currentPage - 1) * usersPerPage}&limit=${usersPerPage}`, {
            headers: { Authorization: `Bearer ${TOKEN}` }
        })
            .then(res => res.json())
            .then(data => {
                setUsers(data.users);
                setTotalUsers(data.total);
                setTotalPages(Math.ceil(data.total / usersPerPage));
            })
            .catch(err => console.error("Fetch users error:", err));
    }, [currentPage]);

    // useEffect(() => {
    //     fetch(`${API}/users?offset=${(currentPage - 1) * usersPerPage}&limit=${usersPerPage}`, {
    //         headers: { Authorization: `Bearer ${TOKEN}` }
    //     })
    //         .then(res => res.json())
    //         .then(data => {
    //             setUsers(data.users || []);
    //             setTotalUsers(data.total || 0);
    //         })
    //         .catch(err => console.error("Fetch users error:", err));
    // }, [currentPage]);


    useEffect(() => {
        fetch(`${API}/roles?offset=${(roleCurrentPage - 1) * rolesPerPage}&limit=${rolesPerPage}`, {
            headers: { Authorization: `Bearer ${TOKEN}` }
        })
            .then(res => res.json())
            .then(data => {
                setRoles(data.roles || []);
                setTotalRolePages(Math.ceil((data.total || 0) / rolesPerPage));
            })
            .catch(err => console.error("Fetch roles error:", err));
    }, [roleCurrentPage]);







    useEffect(() => {
        fetch(`${API}/assets?offset=0&limit=1000`, {
            headers: { Authorization: `Bearer ${TOKEN}` }
        })
            .then(res => res.json())
            .then(data => {
                const allAssets = data.assets || [];
                setActiveAssetsCount(allAssets.filter(a => a.is_active).length);
                setInactiveAssetsCount(allAssets.filter(a => !a.is_active).length);
            })
            .catch(err => console.error("Fetch assets for counts error:", err));
    }, []);

    // this is orignall one of asset useffect
    useEffect(() => {
        fetch(`${API}/assets?offset=${(assetCurrentPage - 1) * assetsPerPage}&limit=${assetsPerPage}`, {
            headers: { Authorization: `Bearer ${TOKEN}` }
        })
            .then(res => res.json())
            .then(data => {
                setAssets(data.assets || []);
                setTotalAssetPages(Math.ceil((data.total || 0) / assetsPerPage));
            })
            .catch(err => console.error("Fetch assets error:", err));
    }, [assetCurrentPage]);



    // useEffect(() => {
    //     fetch(
    //         `${API}/roles?offset=${(roleCurrentPage - 1) * rolesPerPage}&limit=${rolesPerPage}`,
    //         {
    //             headers: { Authorization: `Bearer ${TOKEN}` }
    //         }
    //     )
    //         .then(res => res.json())
    //         .then(data => {
    //             setRoles(data.roles);
    //             setTotalRolePages(Math.ceil(data.total / rolesPerPage));
    //         })
    //         .catch(err => console.error("Fetch roles error:", err));
    // }, [roleCurrentPage]);


    // useEffect(() => {
    //     fetch(
    //         `${API}/assets?offset=${(assetCurrentPage - 1) * assetsPerPage}&limit=${assetsPerPage}`,
    //         {
    //             headers: { Authorization: `Bearer ${TOKEN}` }
    //         }
    //     )
    //         .then(res => res.json())
    //         .then(data => {
    //             setAssets(data.assets);
    //             setTotalAssetPages(Math.ceil(data.total / assetsPerPage));
    //         })
    //         .catch(err => console.error("Fetch assets error:", err));
    // }, [assetCurrentPage]);


    useEffect(() => {
        if (showRoleModal) {
            document.body.classList.add("modal-open");
        } else {
            document.body.classList.remove("modal-open");
        }

        return () => document.body.classList.remove("modal-open");
    }, [showRoleModal]);
    const handleSubmit = (e) => {
        e.preventDefault();
        fetch(`${API}/users`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${TOKEN}`
            },
            body: JSON.stringify(newUser)
        })
            .then(res => res.json())
            .then(data => {
                setUsers(prev => [...prev, data]);
                setSearchId("");
                setCurrentPage(1);
                setShowModal(false);
                setNewUser({ name: "", email: "", password: "", is_active: true });
            })
            .catch(err => console.error("Create user error:", err));
    };

    const handleRoleSubmit = (e) => {
        e.preventDefault();

        fetch(`${API}/roles`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${TOKEN}`
            },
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



    const handleAssetSubmit = (e) => {
        e.preventDefault();

        fetch(`${API}/assets`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${TOKEN}`
            },
            body: JSON.stringify(newAsset)
        })
            .then(res => res.json())
            .then(data => {
                setAssets(prev => [...prev, data]);
                setShowAssetModal(false);
                setNewAsset({ asset_name: "", description: "", asset_type: "", is_active: true });
            })
            .catch(err => console.error("Create asset error:", err));
    };

    return (
        <div className="d-flex bg-light" style={{ minHeight: "100vh" }}>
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
                    <button
                        onClick={() => setActive("dashboard")}
                        className={`${active === "dashboard" ? "bg-white text-dark rounded" : "text-white"}`}
                        style={{ border: "none", background: "none", width: "50px", height: "50px", display: "flex", justifyContent: "center", alignItems: "center" }}
                    >
                        <i className="bi bi-grid-fill fs-3" ></i>
                    </button>
                    <button
                        onClick={() => setActive("users")}
                        className={`${active === "users" ? "bg-white text-dark rounded" : "text-white"}`}
                        style={{ border: "none", background: "none", width: "50px", height: "50px", display: "flex", justifyContent: "center", alignItems: "center" }}
                    >
                        <i className="bi bi-person-fill fs-3"></i>
                    </button>
                    <button
                        onClick={() => setActive("roles")}
                        className={`${active === "roles" ? "bg-white text-dark rounded" : "text-white"}`}
                        style={{ border: "none", background: "none", width: "50px", height: "50px", display: "flex", justifyContent: "center", alignItems: "center" }}
                    >
                        <i className="bi bi-tools fs-3"></i>
                    </button>
                    <button
                        onClick={() => setActive("assets")}
                        className={`${active === "assets" ? "bg-white text-dark rounded" : "text-white"}`}
                        style={{ border: "none", background: "none", width: "50px", height: "50px", display: "flex", justifyContent: "center", alignItems: "center" }}
                    >
                        <i className="bi bi-box-seam fs-3"></i>
                    </button>

                </div>
            </div>

            <div className="flex-grow-1 p-1">

                {active === "users" && (
                    <>

                        <div
                            className="d-flex align-items-center justify-content-center position-relative"
                            style={{
                                height: "64px",
                                backgroundColor: "#ffffff",
                                margin: 0,
                                padding: 0,
                                width: "100%",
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
                                    right: "10px",
                                }}
                            />
                        </div>


                        <div className="p-2">
                            <div className="row">
                                <div className="col">
                                    <h2 className="fw-bold fs-4 m-0">Users</h2>
                                </div>
                            </div>
                        </div>


                        <div className="d-flex justify-content-between align-items-center p-2">

                            <input
                                type="text"
                                className="form-control"
                                style={{ width: "250px" }}
                                placeholder="Search by User ID"
                                value={searchId}
                                onChange={(e) => {
                                    setSearchId(e.target.value);
                                    setCurrentPage(1);
                                }}
                            />


                            <button
                                className="btn btn-primary"
                                onClick={() => setShowModal(true)}
                            >
                                <i className="bi bi-plus me-1"></i> Create User
                            </button>
                        </div>

                        <div className="table-responsive p-2">
                            <table className="table table-hover">
                                <thead>
                                    <tr>

                                        <th>User ID</th>
                                        <th>Name</th>
                                        <th>Email</th>
                                        <th>Active</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users?.length > 0 ? (
                                        users.map(u => (
                                            <tr
                                                key={u.id}
                                                style={{ cursor: "pointer" }}
                                                onClick={() => navigate(`/user/${u.id}`)}
                                            >
                                                <td>{u.id}</td>
                                                <td>{u.name}</td>
                                                <td>{u.email}</td>
                                                <td>{u.is_active === false ? "No" : "Yes"}</td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="4" className="text-center">No users found</td>
                                        </tr>
                                    )}
                                </tbody>



                            </table>
                        </div>

                        {/* <ul className="pagination justify-content-end p-2">
                            <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
                                <button className="page-link" onClick={() => setCurrentPage(Math.max(currentPage - 1, 1))}>
                                    &lt;
                                </button>
                            </li>

                            {(() => {
                                const totalPages = Math.ceil(totalUsers / usersPerPage);
                                const pages = [];
                                pages.push(1);
                                for (let i = 2; i <= Math.min(currentPage + 1, totalPages - 1); i++) pages.push(i);
                                if (!pages.includes(totalPages)) pages.push(totalPages);

                                return pages.map(num => (
                                    <li key={num} className={`page-item ${currentPage === num ? "active" : ""}`}>
                                        <button className="page-link" onClick={() => setCurrentPage(num)}>{num}</button>
                                    </li>
                                ));
                            })()}

                            <li className={`page-item ${currentPage === Math.ceil(totalUsers / usersPerPage) ? "disabled" : ""}`}>
                                <button className="page-link" onClick={() => setCurrentPage(Math.min(currentPage + 1, Math.ceil(totalUsers / usersPerPage)))}>
                                    &gt;
                                </button>
                            </li>
                        </ul> */}
                        <ul className="pagination justify-content-end p-2 gap-1">
                            <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
                                <button
                                    className="page-link"
                                    onClick={() => setCurrentPage(Math.max(currentPage - 1, 1))}
                                >
                                    &lt;
                                </button>
                            </li>


                            {(() => {
                                const pages = [];
                                const maxVisible = 3;
                                let startPage = Math.max(1, currentPage - 1);
                                let endPage = Math.min(totalPages, startPage + maxVisible - 1);


                                if (endPage - startPage + 1 < maxVisible) {
                                    startPage = Math.max(1, endPage - maxVisible + 1);
                                }

                                for (let i = startPage; i <= endPage; i++) {
                                    pages.push(i);
                                }

                                return pages.map(num => (
                                    <li
                                        key={num}
                                        className={`page-item ${currentPage === num ? "active" : ""}`}
                                    >
                                        <button
                                            className="page-link"
                                            onClick={() => setCurrentPage(num)}
                                        >
                                            {num}
                                        </button>
                                    </li>
                                ));
                            })()}


                            <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
                                <button
                                    className="page-link"
                                    onClick={() => setCurrentPage(Math.min(currentPage + 1, totalPages))}
                                >
                                    &gt;
                                </button>
                            </li>
                        </ul>






                        {showModal && (
                            <div className="modal d-block" tabIndex="-1" style={{ background: "rgba(0,0,0,0.5)" }}>
                                <div className="modal-dialog modal-dialog-centered">
                                    <div className="modal-content p-3">
                                        <div className="modal-header">
                                            <h5 className="modal-title">Create User</h5>
                                            <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
                                        </div>

                                        <form onSubmit={handleSubmit}>
                                            <div className="modal-body">
                                                <div className="mb-3">
                                                    <label className="form-label">Name</label>
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        value={newUser.name}
                                                        onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                                                        required
                                                    />
                                                </div>
                                                <div className="mb-3">
                                                    <label className="form-label">Email</label>
                                                    <input
                                                        type="email"
                                                        className="form-control"
                                                        value={newUser.email}
                                                        onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                                                        required
                                                    />
                                                </div>
                                                <div className="mb-3">
                                                    <label className="form-label">Password</label>
                                                    <input
                                                        type="password"
                                                        className="form-control"
                                                        value={newUser.password}
                                                        onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                                                        required
                                                    />
                                                </div>
                                            </div>

                                            <div className="modal-footer">
                                                <button type="button" className="btn btn-outline-dark" onClick={() => setShowModal(false)}>Cancel</button>
                                                <button type="submit" className="btn btn-primary">Create</button>
                                            </div>
                                        </form>
                                    </div>
                                </div>
                            </div>
                        )}
                    </>
                )}




                {active === "roles" && (
                    <>
                        <div className="d-flex align-items-center justify-content-center position-relative"
                            style={{ height: "64px", backgroundColor: "#ffffff", margin: 0, padding: 0, width: "100%" }}>
                            <h1 className="fw-bold fs-3 m-0">Asset Management</h1>
                            <img
                                src="https://tse3.mm.bing.net/th/id/OIP.NTL-39zdrmgI0lZX4ZH3bQAAAA?cb=ucfimg2&ucfimg=1&rs=1&pid=ImgDetMain&o=7&rm=3"
                                alt="Profile"
                                className="rounded-circle position-absolute"
                                style={{ width: "40px", height: "40px", objectFit: "cover", right: "10px" }}
                            />
                        </div>

                        <div className="p-2">
                            <div className="row">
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
                        <div className="table-responsive p-2">
                            <table className="table table-hover">
                                <thead>
                                    <tr>
                                        <th>Role ID</th>
                                        <th>Name</th>
                                        <th>Version</th>
                                        <th>Active</th>
                                    </tr>
                                </thead>
                                {/* <tbody>
                                    {(roles || []).length > 0 ? (
                                        (roles || []).map(r => (
                                            <tr key={r.role_id}>
                                                <td>{r.role_id}</td>
                                                <td>{r.role_name}</td>
                                                <td>{r.version}</td>
                                                <td>{r.is_active ? "Yes" : "No"}</td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="4" className="text-center">No roles found</td>
                                        </tr>
                                    )}

                                </tbody> */}
                                <tbody>
                                    {(roles || []).length > 0 ? (
                                        (roles || []).map((r) => (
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
                                    onClick={() =>
                                        setRoleCurrentPage(Math.max(roleCurrentPage - 1, 1))
                                    }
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
                                        <button
                                            className="page-link"
                                            onClick={() => setRoleCurrentPage(num)}
                                        >
                                            {num}
                                        </button>
                                    </li>
                                ));
                            })()}

                            <li className={`page-item ${roleCurrentPage === totalRolePages ? "disabled" : ""}`}>
                                <button
                                    className="page-link"
                                    onClick={() =>
                                        setRoleCurrentPage(Math.min(roleCurrentPage + 1, totalRolePages))
                                    }
                                >
                                    &gt;
                                </button>
                            </li>
                        </ul>


                    </>
                )}


                {showRoleModal && (
                    <div
                        className="modal d-block"
                        tabIndex="-1"
                        style={{ background: "rgba(0,0,0,0.5)" }}
                    >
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
                                                            "Authorization": `Bearer ${TOKEN}`,
                                                        },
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




                {active === "assets" && (
                    <>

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
                        <div className="p-2">
                            <div className="row ">
                                <div className="col">
                                    <h2 className="fw-bold fs-4 m-0">Assets</h2>
                                </div>
                            </div>
                        </div>

                        <div className="d-flex justify-content-between align-items-center p-2">

                            <input
                                type="text"
                                className="form-control"
                                style={{ width: "250px" }}
                                placeholder="Search by Asset ID"
                                value={assetSearchId}
                                onChange={(e) => {
                                    setAssetSearchId(e.target.value);
                                    setAssetCurrentPage(1);

                                }}
                            />


                            <button
                                className="btn btn-primary"
                                onClick={() => setShowAssetModal(true)}
                            >
                                <i className="bi bi-plus me-1"></i> Create Asset
                            </button>
                        </div>



                        <div className="table-responsive p-2">
                            <table className="table table-hover">
                                <thead>
                                    <tr>
                                        <th>Asset ID</th>
                                        <th>Name</th>
                                        <th>Description</th>
                                        <th>Type</th>
                                        <th>Is Active</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {(assets || []).length > 0 ? (
                                        (assets || []).map(a => (
                                            <tr
                                                key={a.asset_id}
                                                style={{ cursor: "pointer" }}
                                                onClick={() => {
                                                    setSelectedAsset({ ...a });
                                                    setShowAssetDetailsModal(true);
                                                }}
                                            >
                                                <td>{a.asset_id}</td>
                                                <td>{a.asset_name}</td>
                                                <td>{a.description}</td>
                                                <td>{a.asset_type}</td>
                                                <td>{a.is_active ? "Yes" : "No"}</td>
                                            </tr>

                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="5" className="text-center">
                                                No assets found
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                        <ul className="pagination justify-content-end">
                            <li className={`page-item ${assetCurrentPage === 1 ? "disabled" : ""}`}>
                                <button
                                    className="page-link"
                                    onClick={() => setAssetCurrentPage(prev => Math.max(prev - 1, 1))}
                                >
                                    &lt;
                                </button>
                            </li>

                            {(() => {
                                const pages = [];
                                pages.push(1);

                                for (let i = 2; i <= Math.min(assetCurrentPage + 1, totalAssetPages - 1); i++) {
                                    pages.push(i);
                                }

                                if (!pages.includes(totalAssetPages)) pages.push(totalAssetPages);

                                return pages.map(num => (
                                    <li
                                        key={num}
                                        className={`page-item ${assetCurrentPage === num ? "active" : ""}`}
                                    >
                                        <button className="page-link" onClick={() => setAssetCurrentPage(num)}>
                                            {num}
                                        </button>
                                    </li>
                                ));
                            })()}

                            <li className={`page-item ${assetCurrentPage === totalAssetPages ? "disabled" : ""}`}>
                                <button
                                    className="page-link"
                                    onClick={() => setAssetCurrentPage(prev => Math.min(prev + 1, totalAssetPages))}
                                >
                                    &gt;
                                </button>
                            </li>
                        </ul>



                        {showAssetModal && (
                            <div
                                className="modal d-block"
                                tabIndex="-1"
                                style={{ background: "rgba(0,0,0,0.5)" }}
                            >
                                <div className="modal-dialog modal-dialog-centered">
                                    <div className="modal-content p-3">

                                        <div className="modal-header">
                                            <h5 className="modal-title">Create Asset</h5>
                                            <button
                                                type="button"
                                                className="btn-close"
                                                onClick={() => setShowAssetModal(false)}
                                            ></button>
                                        </div>

                                        <form onSubmit={handleAssetSubmit}>
                                            <div className="modal-body">
                                                <div className="mb-3">
                                                    <label className="form-label">Asset Name</label>
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        value={newAsset.asset_name}
                                                        onChange={(e) =>
                                                            setNewAsset({ ...newAsset, asset_name: e.target.value })
                                                        }
                                                        required
                                                    />
                                                </div>

                                                <div className="mb-3">
                                                    <label className="form-label">Description</label>
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        value={newAsset.description}
                                                        onChange={(e) =>
                                                            setNewAsset({ ...newAsset, description: e.target.value })
                                                        }
                                                        required
                                                    />
                                                </div>

                                                <div className="mb-3">
                                                    <label className="form-label">Type</label>
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        value={newAsset.asset_type}
                                                        onChange={(e) =>
                                                            setNewAsset({ ...newAsset, asset_type: e.target.value })
                                                        }
                                                        required
                                                    />
                                                </div>


                                            </div>

                                            <div className="modal-footer">
                                                <button type="button"
                                                    className="btn btn-outline-dark"
                                                    onClick={() => setShowAssetModal(false)}
                                                >
                                                    Cancel
                                                </button>
                                                <button type="submit" className="btn btn-primary">
                                                    Create
                                                </button>
                                            </div>
                                        </form>

                                    </div>
                                </div>
                            </div>
                        )}



                    </>
                )}






                {showAssetDetailsModal && selectedAsset && (
                    <div className="modal d-block" tabIndex="-1" style={{ background: "rgba(0,0,0,0.5)" }}>
                        <div className="modal-dialog modal-dialog-centered">
                            <div className="modal-content p-3">

                                <div className="modal-header">
                                    <h5 className="modal-title">Asset Details</h5>
                                    <button className="btn-close" onClick={() => setShowAssetDetailsModal(false)}></button>
                                </div>

                                <div className="modal-body">
                                    <div className="mb-3">
                                        <label className="form-label">Asset Name</label>
                                        <input className="form-control" value={selectedAsset.asset_name} disabled />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label">Description</label>
                                        <input className="form-control" value={selectedAsset.description} readOnly />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label">Type</label>
                                        <input className="form-control" value={selectedAsset.asset_type} disabled />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label">Is Active</label>
                                        <select
                                            className="form-control"
                                            value={selectedAsset.is_active ? "Yes" : "No"}
                                            onChange={(e) =>
                                                setSelectedAsset({ ...selectedAsset, is_active: e.target.value === "Yes" })
                                            }
                                        >
                                            <option>Yes</option>
                                            <option>No</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="modal-footer">
                                    <button
                                        className="btn btn-outline-dark"
                                        onClick={() => setShowAssetDetailsModal(false)}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        className="btn btn-primary"
                                        onClick={async () => {
                                            try {
                                                const res = await fetch(`${API}/assets/${selectedAsset.asset_id}`, {
                                                    method: "PATCH",
                                                    headers: {
                                                        "Content-Type": "application/json",
                                                        "Authorization": `Bearer ${TOKEN}`,
                                                    },
                                                    body: JSON.stringify({ is_active: selectedAsset.is_active }),
                                                });
                                                if (!res.ok) throw new Error("Failed to update asset");
                                                setAssets((prev) =>
                                                    prev.map((a) =>
                                                        a.asset_id === selectedAsset.asset_id
                                                            ? { ...a, is_active: selectedAsset.is_active }
                                                            : a
                                                    )
                                                );

                                                setShowAssetDetailsModal(false);
                                                alert("Asset updated successfully!");
                                            } catch (err) {
                                                console.error(err);
                                                alert("Error updating asset!");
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



                {active === "dashboard" && (
                    <>

                        <div
                            className="d-flex align-items-center justify-content-center position-relative"
                            style={{
                                height: "64px",
                                backgroundColor: "#ffffff",
                                margin: 0,
                                padding: 0,
                                width: "100%",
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
                                    right: "10px",
                                }}
                            />
                        </div>
                        <div className="p-2">
                            <div className="row">
                                <div className="col">
                                    <h2 className="fw-bold fs-4 m-0">Dashboard</h2>
                                </div>
                            </div>
                        </div>
                        <div className="d-flex gap-3 p-2">
                            <div className=" flex-grow-1 p-2">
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
                                        boxShadow: "0 0 6px rgba(0,0,0,0.05)"
                                    }}
                                >
                                    <div className="fw-bold fs-2 text-primary">{totalUsers}</div>
                                    <div style={{ fontSize: "12px", color: "#6c757d" }}>
                                        Number of users
                                    </div>
                                </div>
                            </div>
                            <div className=" flex-grow-1 p-2">
                                <div
                                    style={{
                                        // width: "120px",
                                        height: "120px",
                                        backgroundColor: "#ffffff",
                                        borderLeft: "5px solid #fd950dff",
                                        borderRadius: "6px",
                                        display: "flex",
                                        flexDirection: "column",
                                        justifyContent: "center",
                                        alignItems: "flex-start",
                                        paddingLeft: "12px",
                                        boxShadow: "0 0 6px rgba(0,0,0,0.05)"
                                    }}
                                >
                                    <div className="fw-bold fs-2" style={{ color: "#fd950dff" }}>
                                        {totalRolePages * rolesPerPage}
                                    </div>

                                    <div style={{ fontSize: "12px", color: "#6c757d" }}>Number of roles</div>
                                </div>

                            </div>

                            <div className="p-2 flex-grow-1">
                                <div
                                    style={{
                                        // width: "120px",
                                        height: "120px",
                                        backgroundColor: "#ffffff",
                                        borderLeft: "5px solid #b90dfdff",
                                        borderRadius: "6px",
                                        display: "flex",
                                        flexDirection: "column",
                                        justifyContent: "center",
                                        alignItems: "flex-start",
                                        paddingLeft: "12px",
                                        boxShadow: "0 0 6px rgba(0,0,0,0.05)"
                                    }}
                                >
                                    <div className="fw-bold fs-2" style={{ color: "#b90dfdff" }}>{activeAssetsCount}</div>


                                    <div style={{ fontSize: "12px", color: "#6c757d" }}>Active Assets</div>
                                </div>

                            </div>
                            <div className="p-2 flex-grow-1">
                                <div
                                    style={{
                                        // width: "120px",
                                        height: "120px",
                                        backgroundColor: "#ffffff",
                                        borderLeft: "5px solid #0dfd41ff",
                                        borderRadius: "6px",
                                        display: "flex",
                                        flexDirection: "column",
                                        justifyContent: "center",
                                        alignItems: "flex-start",
                                        paddingLeft: "12px",
                                        boxShadow: "0 0 6px rgba(0,0,0,0.05)"
                                    }}
                                >
                                    <div className="fw-bold fs-2" style={{ color: "#0dfd41ff" }}>
                                        {inactiveAssetsCount}</div>
                                    <div style={{ fontSize: "12px", color: "#6c757d" }}>Inactive Assets</div>
                                </div>
                            </div>

                        </div>



                    </>
                )}

            </div>
        </div >
    );
}

export default AssetManagment;
