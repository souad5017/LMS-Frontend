
import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

function ProtectedView({ allowedRoles, children }) {
  const { user, isAuthenticated } = useSelector(
    (state) => state.auth
  );

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <div role="alert">Accès refusé</div>;
  }

  return children;
}

export default ProtectedView;
