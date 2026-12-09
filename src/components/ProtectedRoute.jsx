import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../firebase/firebase";

const VALID_DORMITORIES = ["41", "47", "51", "53", "92", "85"];

function ProtectedRoute({
  children,
  role,
  allowedRoles,
  requireDormitoryLeader = false,
  unauthenticatedPath = "/login",
}) {
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [dormitoryIds, setDormitoryIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [permissionError, setPermissionError] = useState(false);

  useEffect(() => {
    let active = true;

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!active) return;

      setUser(currentUser);
      setUserRole(null);
      setDormitoryIds([]);
      setPermissionError(false);

      if (!currentUser) {
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        const tokenResult = await currentUser.getIdTokenResult(true);
        const claims = tokenResult.claims;
        const currentRole = claims.role ?? null;

        if (
          currentRole === "dormitoryLeader" &&
          (
            typeof claims.leaderUsername !== "string" ||
            !/^[a-z0-9][a-z0-9._-]{2,31}$/.test(claims.leaderUsername) ||
            !VALID_DORMITORIES.includes(String(claims.dormitoryNumber))
          )
        ) {
          throw new Error("Invalid Dormitory Leader claims.");
        }

        if (active) {
          setUserRole(currentRole);

          setDormitoryIds(
            Array.isArray(claims.dormitoryIds)
              ? claims.dormitoryIds.map(String)
              : []
          );
        }
      } catch (error) {
        console.error("Failed to load user permissions:", error);

        if (active) {
          setPermissionError(true);
          setUserRole(null);
          setDormitoryIds([]);
        }

        try {
          await signOut(auth);
        } catch (signOutError) {
          console.error("Failed to sign out invalid session:", signOutError);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  if (loading) {
    return null;
  }

  if (!user || permissionError) {
    return <Navigate to={unauthenticatedPath} replace />;
  }

  const rolesToCheck = allowedRoles ?? (role ? [role] : null);

  if (rolesToCheck && !rolesToCheck.includes(userRole)) {
    return (
      <Navigate
        to={userRole === "dormitoryLeader" ? "/dormitory-leader" : "/dashboard"}
        replace
      />
    );
  }

  if (
    requireDormitoryLeader &&
    userRole !== "admin" &&
    !(userRole === "teacher" && dormitoryIds.length > 0)
  ) {
    return (
      <Navigate
        to={userRole === "dormitoryLeader" ? "/dormitory-leader" : "/dashboard"}
        replace
      />
    );
  }

  return children;
}

export default ProtectedRoute;
