import React from "react";
import { Navigate } from "react-router-dom";

const RequireRole = ({ children, allowedRoles }) => {
  const user = JSON.parse(localStorage.getItem("user"));

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const hasRole = user.roles.some(r => allowedRoles.includes(r.toLowerCase()));

  if (!hasRole) {
    return <Navigate to={`/users/${user.id}`} replace />;
  }

  return children;
};

export default RequireRole;
