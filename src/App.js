import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import MainPage from "./AssetManagment";
import UserDetails from "./UserDetails";
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<MainPage />} />
        <Route path="/user/:id" element={<UserDetails />} />
      </Routes>
    </Router>
  );
}


export default App;




// this is first file code
// import { useState, useEffect } from "react";
// import { useNavigate } from "react-router-dom";
// import "./MainPage.css";

// const API = "http://127.0.0.1:8000";
// const TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI1YWE1MmE5NS1kMTEyLTQyY2ItYjM0ZC0yY2VjNWIzYmU1NjEiLCJleHAiOjE3NjY0MDMyMjZ9.dwMNeL3iJ0jV1NTOy7KGEVWCxJvvinJEI6PX9r-jueg";

// function MainPage() {
//     const navigate = useNavigate();

//     const [users, setUsers] = useState([]);
//     const [roles, setRoles] = useState([]);
//     const [assets, setAssets] = useState([]);

//     const [showModal, setShowModal] = useState(false);
//     const [searchId, setSearchId] = useState("");
//     const [active, setActive] = useState("users");
//     const [currentPage, setCurrentPage] = useState(1);
//     const usersPerPage = 4;

//     const [newUser, setNewUser] = useState({
//         name: "",
//         email: "",
//         password: "",
//         is_active: true
//     });

//     const filteredUsers = users.filter(u =>
//         searchId === "" ? true : u.id.toString() === searchId
//     );
//     const indexOfLastUser = currentPage * usersPerPage;
//     const indexOfFirstUser = indexOfLastUser - usersPerPage;

//     const currentUsers = filteredUsers.slice(
//         indexOfFirstUser,
//         indexOfLastUser
//     );
//     const totalPages = Math.ceil(filteredUsers.length / usersPerPage);


//     useEffect(() => {
//         fetch(`${API}/users`, { headers: { Authorization: `Bearer ${TOKEN}` } })
//             .then(res => res.json())
//             .then(data => setUsers(Array.isArray(data) ? data : []))
//             .catch(err => console.error("Fetch users error:", err));
//     }, []);


//     useEffect(() => {
//         fetch(`${API}/roles`, { headers: { Authorization: `Bearer ${TOKEN}` } })
//             .then(res => res.json())
//             .then(data => setRoles(Array.isArray(data) ? data : []))
//             .catch(err => console.error(err));
//     }, []);


//     useEffect(() => {
//         fetch(`${API}/assets`, { headers: { Authorization: `Bearer ${TOKEN}` } })
//             .then(res => res.json())
//             .then(data => setAssets(Array.isArray(data) ? data : []))
//             .catch(err => console.error("Fetch assets error:", err));
//     }, []);


//     const handleSubmit = (e) => {
//         e.preventDefault();
//         fetch(`${API}/users`, {
//             method: "POST",
//             headers: {
//                 "Content-Type": "application/json",
//                 Authorization: `Bearer ${TOKEN}`
//             },
//             body: JSON.stringify(newUser)
//         })
//             .then(res => res.json())
//             .then(data => {
//                 setUsers(prev => [...prev, data]);
//                 setShowModal(false);
//                 setNewUser({ name: "", email: "", password: "", is_active: true });
//             })
//             .catch(err => console.error("Create user error:", err));
//     };

//     return (
//         <div className="d-flex">

//             <div className="sidebar p-3">
//                 <div className="sidebar p-3">
//                     <button onClick={() => setActive("users")}><i className="bi bi-person-fill" style={{ fontSize: '30px' }}></i></button>
//                     <button onClick={() => setActive("roles")}><i className="bi bi-tools" style={{ fontSize: '30px' }}></i></button>
//                     <button onClick={() => setActive("assets")}><i className="bi bi-box-seam" style={{ fontSize: '30px' }}></i></button>
//                     <button onClick={() => setActive("dashboard")}><i className="bi bi-bar-chart-fill" style={{ fontSize: '30px' }}></i></button>
//                 </div>
//             </div>

//             <div className="flex-grow-1 p-3">
//                 {active === "users" && (
//                     <>
//                         <div className="header">
//                             <h1>Users</h1>
//                             <img
//                                 src="https://tse3.mm.bing.net/th/id/OIP.NTL-39zdrmgI0lZX4ZH3bQAAAA?cb=ucfimg2&ucfimg=1&rs=1&pid=ImgDetMain&o=7&rm=3"
//                                 alt="Profile"
//                                 className="profile-photo"
//                             />
//                         </div>

//                         <input
//                             type="text"
//                             placeholder="Search by User ID"
//                             value={searchId}
//                             onChange={(e) => setSearchId(e.target.value)}
//                             style={{ marginBottom: 10, padding: 5 }}
//                         />

//                         <div className="header-row mb-3" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
//                             <div className="users-heading">
//                                 <h2>Users</h2>
//                             </div>
//                             <div className="create-user-btn">
//                                 <button onClick={() => setShowModal(true)}>Create User</button>
//                             </div>
//                         </div>

//                         <div className="table-card">
//                             <table className="users-table">
//                                 <thead>
//                                     <tr>
//                                         <th>S.No</th>
//                                         <th>User ID</th>
//                                         <th>Name</th>
//                                         <th>Email</th>
//                                         <th>Active</th>
//                                     </tr>
//                                 </thead>
//                                 <tbody>
//                                     {filteredUsers.length > 0 ? (
//                                         currentUsers.map((u, index) => (
//                                             <tr
//                                                 key={u.id}
//                                                 style={{ cursor: "pointer" }}
//                                                 onClick={() => navigate(`/user/${u.id}`)}
//                                             >
//                                                 <td>{indexOfFirstUser + index + 1}</td>
//                                                 <td>{u.id}</td>
//                                                 <td>{u.name}</td>
//                                                 <td>{u.email}</td>
//                                                 <td>{u.is_active ? "Yes" : "No"}</td>
//                                             </tr>
//                                         ))
//                                     ) : (
//                                         <tr>
//                                             <td colSpan="5">No users found</td>
//                                         </tr>
//                                     )}
//                                 </tbody>
//                             </table>


//                             <div className="pagination" style={{ display: "flex", justifyContent: "flex-end", gap: "5px" }}>
//                                 <button onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} disabled={currentPage === 1}>&lt;</button>

//                                 {(() => {
//                                     const pages = [];
//                                     pages.push(1);
//                                     for (let i = 2; i <= Math.min(currentPage + 1, totalPages - 1); i++) {
//                                         pages.push(i);
//                                     }
//                                     if (!pages.includes(totalPages)) pages.push(totalPages);

//                                     return pages.map((num, idx) => (
//                                         <span key={num}>
//                                             <button className={currentPage === num ? "active" : ""} onClick={() => setCurrentPage(num)}>
//                                                 {num}
//                                             </button>
//                                             {idx === pages.length - 2 && pages[idx + 1] - num > 1 && " ... "}
//                                         </span>
//                                     ));
//                                 })()}

//                                 <button onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} disabled={currentPage === totalPages}>&gt;</button>
//                             </div>
//                         </div>


//                         {showModal && (
//                             <div style={{
//                                 position: "fixed",
//                                 top: 0,
//                                 left: 0,
//                                 right: 0,
//                                 bottom: 0,
//                                 backgroundColor: "rgba(0,0,0,0.5)",
//                                 display: "flex",
//                                 justifyContent: "center",
//                                 alignItems: "center",
//                                 zIndex: 9999
//                             }}>
//                                 <div style={{
//                                     background: "#fff",
//                                     padding: 20,
//                                     borderRadius: 8,
//                                     width: 350,
//                                     maxWidth: "90%"
//                                 }}>
//                                     <h3 className="create">Create User</h3>
//                                     <form onSubmit={handleSubmit}>
//                                         <input placeholder="Name" value={newUser.name} onChange={e => setNewUser({ ...newUser, name: e.target.value })} required /><br /><br />
//                                         <input type="email" placeholder="Email" value={newUser.email} onChange={e => setNewUser({ ...newUser, email: e.target.value })} required /><br /><br />
//                                         <input type="password" placeholder="Password" value={newUser.password} onChange={e => setNewUser({ ...newUser, password: e.target.value })} required /><br /><br />
//                                         <label>
//                                             Active
//                                             <input type="checkbox" checked={newUser.is_active} onChange={e => setNewUser({ ...newUser, is_active: e.target.checked })} style={{ marginLeft: 5 }} />
//                                         </label><br /><br />
//                                         <button type="submit">Submit</button>
//                                         <button type="button" onClick={() => setShowModal(false)} style={{ marginLeft: 10 }}>Cancel</button>
//                                     </form>
//                                 </div>
//                             </div>
//                         )}
//                     </>
//                 )}


//                 {active === "roles" && (
//                     <table border="1" cellPadding="10" style={{ width: "100%" }}>
//                         <thead>
//                             <tr>
//                                 <th>Role ID</th>
//                                 <th>Name</th>
//                                 <th>Version</th>
//                             </tr>
//                         </thead>
//                         <tbody>
//                             {roles.length > 0 ? roles.map(r => (
//                                 <tr key={r.role_id}>
//                                     <td>{r.role_id}</td>
//                                     <td>{r.role_name}</td>
//                                     <td>{r.version}</td>
//                                 </tr>
//                             )) : <tr><td colSpan="3">No roles found</td></tr>}
//                         </tbody>
//                     </table>
//                 )}


//                 {active === "assets" && (
//                     <table border="1" cellPadding="10" style={{ width: "100%" }}>
//                         <thead>
//                             <tr>
//                                 <th>Asset ID</th>
//                                 <th>Name</th>
//                                 <th>Description</th>
//                                 <th>Type</th>
//                                 <th>Is Active</th>
//                             </tr>
//                         </thead>
//                         <tbody>
//                             {assets.length > 0 ? assets.map(a => (
//                                 <tr key={a.asset_id}>
//                                     <td>{a.asset_id}</td>
//                                     <td>{a.asset_name}</td>
//                                     <td>{a.description}</td>
//                                     <td>{a.asset_type}</td>
//                                     <td>{a.is_active ? "Yes" : "No"}</td>
//                                 </tr>
//                             )) : <tr><td colSpan="5">No assets found</td></tr>}
//                         </tbody>
//                     </table>
//                 )}

//                 {active === "dashboard" && <h3>Dashboard</h3>}
//             </div>
//         </div>
//     );
// }

// export default MainPage;





// this is my second file code
// import { useState, useEffect } from "react";
// import { useParams } from "react-router-dom";

// const API = "http://127.0.0.1:8000";
// const TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI1YWE1MmE5NS1kMTEyLTQyY2ItYjM0ZC0yY2VjNWIzYmU1NjEiLCJleHAiOjE3NjY0MDMyMjZ9.dwMNeL3iJ0jV1NTOy7KGEVWCxJvvinJEI6PX9r-jueg";
// function UserDetails() {
//     const { id } = useParams();
//     const [user, setUser] = useState(null);
//     const [roles, setRoles] = useState([]);
//     const [assets, setAssets] = useState([]);
//     useEffect(() => {
//         fetch(`${API}/user/${id}`, { headers: { Authorization: `Bearer ${TOKEN}` } })
//             .then(res => res.json())
//             .then(setUser)
//             .catch(err => console.error("User fetch error:", err));
//     }, [id]);

//     useEffect(() => {
//         fetch(`${API}/user/${id}/roles`, { headers: { Authorization: `Bearer ${TOKEN}` } })
//             .then(res => res.json())
//             .then(data => setRoles(Array.isArray(data) ? data : data.roles || []))
//             .catch(err => console.error("Roles fetch error:", err));
//     }, [id]);

//     useEffect(() => {
//         fetch(`${API}/users/${id}/assets`, { headers: { Authorization: `Bearer ${TOKEN}` } })
//             .then(res => res.json())
//             .then(data => setAssets(Array.isArray(data) ? data : data.assigned_assets || []))
//             .catch(err => console.error("Assets fetch error:", err));
//     }, [id]);

//     if (!user) return <p>Loading user details...</p>;

//     return (
//         <div style={{ padding: 20 }}>
//             <h2>User Details</h2>
//             <p><strong>ID:</strong> {user.id}</p>
//             <p><strong>Name:</strong> {user.name}</p>
//             <p><strong>Email:</strong> {user.email}</p>
//             <p><strong>Is Active:</strong> {user.is_active ? "Yes" : "No"}</p>

//             <h3>Roles</h3>
//             <table border="1" cellPadding="10">
//                 <thead>
//                     <tr>
//                         <th>Role ID</th>
//                         <th>Name</th>
//                         <th>Version</th>
//                     </tr>
//                 </thead>
//                 <tbody>
//                     {roles.length > 0 ? roles.map(r => (
//                         <tr key={r.id}>
//                             <td>{r.id}</td>
//                             <td>{r.name}</td>
//                             <td>{r.version}</td>
//                         </tr>
//                     )) : (
//                         <tr><td colSpan="3">No roles assigned</td></tr>
//                     )}
//                 </tbody>
//             </table>

//             <h3>Assets</h3>
//             <table border="1" cellPadding="10">
//                 <thead>
//                     <tr>
//                         <th>Asset ID</th>
//                         <th>Name</th>
//                         <th>Description</th>
//                         <th>Type</th>
//                         <th>Is Active</th>
//                     </tr>
//                 </thead>
//                 <tbody>
//                     {assets.length > 0 ? assets.map(a => (
//                         <tr key={a.asset_id}>
//                             <td>{a.asset_id}</td>
//                             <td>{a.asset_name}</td>
//                             <td>{a.description}</td>
//                             <td>{a.asset_type}</td>
//                             <td>{a.is_active ? "Yes" : "No"}</td>
//                         </tr>
//                     )) : (
//                         <tr><td colSpan="5">No assets assigned</td></tr>
//                     )}
//                 </tbody>
//             </table>
//         </div>
//     );
// }

// export default UserDetails;
