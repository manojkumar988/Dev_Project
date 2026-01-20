import React from "react";
import { Routes, Route, Outlet, useParams, Navigate } from "react-router-dom";
import Dashboard from "../Components/Dashboard/Dashboard";
import Roles from "../Components/Roles";
import Assets from "../Components/Assets";
import Sidebar from "../Components/Sidebar/Sidebar";
import Login from "../Components/Login/Login";
import RequireAuth from "../Routes/RequireAuth";
import RequireRole from "../Routes/RequireRole";
import { Users, UserDetails } from "../Components/Users";

const Layout = ({ activePage, setActivePage }) => (
  <div className="layout d-flex">
    <Sidebar activePage={activePage} setActivePage={setActivePage} />
    <div className="content flex-grow-1">
      <Outlet />
    </div>
  </div>
);

const UserDetailsWrapper = ({ setActivePage }) => {
  const { id } = useParams();
  return <UserDetails userId={id} setActivePage={setActivePage} />;
};

const AppRoutes = ({ activePage, setActivePage }) => {
  const [selectedUserId, setSelectedUserId] = React.useState(null);

  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        path="/"
        element={
          <RequireAuth>
            <Layout activePage={activePage} setActivePage={setActivePage} />
          </RequireAuth>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />

        <Route
          path="dashboard"
          element={
            <RequireRole allowedRoles={["admin"]}>
              <Dashboard setActivePage={setActivePage} />
            </RequireRole>
          }
        />
        <Route
          path="roles"
          element={
            <RequireRole allowedRoles={["admin"]}>
              <Roles />
            </RequireRole>
          }
        />
        <Route
          path="assets"
          element={
            <RequireRole allowedRoles={["admin"]}>
              <Assets />
            </RequireRole>
          }
        />
{/* 
        <Route
  path="users"
  element={
    <RequireRole allowedRoles={["admin"]}>
      <Users />
    </RequireRole>
  }
/> */}

<Route
  path="users"
  element={
    <RequireRole allowedRoles={["admin"]}>
      <Users 
        setSelectedUserId={setSelectedUserId} 
        selectedUserId={selectedUserId} 
        setActivePage={setActivePage} 
      />
    </RequireRole>
  }
/>

        <Route
          path="users/:id"
          element={<UserDetailsWrapper setActivePage={setActivePage} />}
        />
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};

export default AppRoutes;
