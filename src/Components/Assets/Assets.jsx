 import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
import '../MainPage.css'
import { useRef} from "react";
const API = "http://localhost:8000"; 

const Assets = () => {
  const [assets, setAssets] = useState([]);
  const [assetSearchId, setAssetSearchId] = useState("");
  const [assetCurrentPage, setAssetCurrentPage] = useState(1);
  const [totalAssetPages, setTotalAssetPages] = useState(1);
  const [showAssetModal, setShowAssetModal] = useState(false);
  const [showAssetDetailsModal, setShowAssetDetailsModal] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [newAsset, setNewAsset] = useState({ asset_name: "", description: "", asset_type: "", is_active: true });
  const assetsPerPage = 4;
const filteredAssets = assets.filter(a =>
  assetSearchId === ""
    ? true
    : a.asset_id.toString().includes(assetSearchId) ||
      a.asset_name.toLowerCase().includes(assetSearchId.toLowerCase())
);

  const [active, setActive] = useState("users");



const [showProfileMenu, setShowProfileMenu] = useState(false); 
const profileRef = useRef(null); 
const navigate = useNavigate(); 

  useEffect(() => {
    fetch(`${API}/assets?offset=${(assetCurrentPage - 1) * assetsPerPage}&limit=${assetsPerPage}`, {
      credentials: "include", 
    })
      .then(res => res.json())
      .then(data => {
        setAssets(data.assets || []);
        setTotalAssetPages(Math.ceil((data.total || 0) / assetsPerPage));
      })
      .catch(err => console.error("Fetch assets error:", err));
  }, [assetCurrentPage]);


  const handleAssetSubmit = (e) => {
    e.preventDefault();
    fetch(`${API}/assets`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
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


  const handleAssetUpdate = async () => {
    try {
      const res = await fetch(`${API}/assets/${selectedAsset.asset_id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include", 
        body: JSON.stringify({ is_active: selectedAsset.is_active }),
      });
      if (!res.ok) throw new Error("Failed to update asset");
      setAssets(prev => prev.map(a => a.asset_id === selectedAsset.asset_id ? { ...a, is_active: selectedAsset.is_active } : a));
      setShowAssetDetailsModal(false);
      alert("Asset updated successfully!");
    } catch (err) {
      console.error(err);
      alert("Error updating asset!");
    }
  };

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
      setShowProfileMenu(false); // hide menu if clicked outside
    }
  };

  document.addEventListener("mousedown", handleClickOutside);
  return () => document.removeEventListener("mousedown", handleClickOutside);
}, []);

  return (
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

        {/* <img
          src="https://tse3.mm.bing.net/th/id/OIP.NTL-39zdrmgI0lZX4ZH3bQAAAA?cb=ucfimg2&ucfimg=1&rs=1&pid=ImgDetMain&o=7&rm=3"
          alt="Profile"
          className="rounded-circle position-absolute"
          style={{
            width: "40px",
            height: "40px",
            objectFit: "cover",
            right: "10px"
          }}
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
  )}</div>

      </div>
      <div className="p-2">
       <div className="d-flex">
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
        <button className="btn btn-primary" onClick={() => setShowAssetModal(true)}>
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
              // (assets || []).map(a => (
                (filteredAssets || []).map(a => (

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
                <td colSpan="5" className="text-center">No assets found</td>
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
        <div className="modal d-block" tabIndex="-1" style={{ background: "rgba(0,0,0,0.5)" }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content p-3">
              <div className="modal-header">
                <h5 className="modal-title">Create Asset</h5>
                <button type="button" className="btn-close" onClick={() => setShowAssetModal(false)}></button>
              </div>
              <form onSubmit={handleAssetSubmit}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label">Asset Name</label>
                    <input
                      type="text"
                      className="form-control"
                      value={newAsset.asset_name}
                      onChange={(e) => setNewAsset({ ...newAsset, asset_name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Description</label>
                    <input
                      type="text"
                      className="form-control"
                      value={newAsset.description}
                      onChange={(e) => setNewAsset({ ...newAsset, description: e.target.value })}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Type</label>
                    <input
                      type="text"
                      className="form-control"
                      value={newAsset.asset_type}
                      onChange={(e) => setNewAsset({ ...newAsset, asset_type: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-outline-dark" onClick={() => setShowAssetModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">Create</button>
                </div>
              </form>
            </div>
          </div>
        </div>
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
                    onChange={(e) => setSelectedAsset({ ...selectedAsset, is_active: e.target.value === "Yes" })}
                  >
                    <option>Yes</option>
                    <option>No</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-outline-dark" onClick={() => setShowAssetDetailsModal(false)}>Cancel</button>
                <button className="btn btn-primary" onClick={handleAssetUpdate}>Update</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Assets;
