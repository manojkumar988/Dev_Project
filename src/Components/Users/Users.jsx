import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useRef} from "react";

const Users = ({ setActivePage, setSelectedUserId }) => {
    const navigate = useNavigate();
    const [users, setUsers] = useState([]);
    const [searchId, setSearchId] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [showModal, setShowModal] = useState(false);
    const [newUser, setNewUser] = useState({ name: "", email: "", password: "", is_active: true });
    const [totalPages, setTotalPages] = useState(1);
    const usersPerPage = 4;


const [showProfileMenu, setShowProfileMenu] = useState(false); 
const profileRef = useRef(null); 


    const API = "http://localhost:8000"; 

    useEffect(() => {
        fetch(`${API}/users?offset=${(currentPage - 1) * usersPerPage}&limit=${usersPerPage}`, {
            credentials: "include", 
        })
            .then(res => res.json())
            .then(data => {
                setUsers(data.users || []);
                setTotalPages(Math.ceil((data.total || 0) / usersPerPage));
            })
            .catch(err => console.error("Fetch users error:", err));
    }, [currentPage]);


    const handleSubmit = (e) => {
        e.preventDefault();
        fetch(`${API}/users`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include", 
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

    const filteredUsers = (users || []).filter(u =>
        searchId === "" ? true : u.id.toString() === searchId
    );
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
useEffect(() => {
  const handleClickOutside = (event) => {
    if (profileRef.current && !profileRef.current.contains(event.target)) {
      setShowProfileMenu(false); 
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
                <button className="btn btn-primary" onClick={() => setShowModal(true)}>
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
                        {filteredUsers.length > 0 ? (
                            filteredUsers.map(u => (
                                <tr
                                    key={u.id}
                                    style={{ cursor: "pointer" }}
                                    onClick={() => {
                                        navigate(`/users/${u.id}`);
                                        setActivePage("userDetails");
                                        setSelectedUserId(u.id);
                                    }}
                                >
                                    <td>{u.id}</td>
                                    <td>{u.name}</td>
                                    <td>{u.email}</td>
                                    <td>{u.is_active ? "Yes" : "No"}</td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="4" className="text-center">
                                    No users found
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <ul className="pagination justify-content-end p-2 gap-1">
                <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
                    <button className="page-link" onClick={() => setCurrentPage(Math.max(currentPage - 1, 1))}>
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
                        <li key={num} className={`page-item ${currentPage === num ? "active" : ""}`}>
                            <button className="page-link" onClick={() => setCurrentPage(num)}>
                                {num}
                            </button>
                        </li>
                    ));
                })()}

                <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
                    <button className="page-link" onClick={() => setCurrentPage(Math.min(currentPage + 1, totalPages))}>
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
    );
};

export default Users;
