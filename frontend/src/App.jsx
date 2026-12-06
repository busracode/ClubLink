import React, { useEffect } from "react";
import { Routes, Route, Navigate, useLocation, Link } from "react-router-dom";
import { useCampus } from "./store";
import { Layout, Empty } from "./components";
import Auth from "./pages/Auth";
import {
  Dashboard,
  Browse,
  ClubDetails,
  EventDetails,
  Applications,
  Registrations,
  Profile,
} from "./pages/Student";
import {
  ManagerDashboard,
  ClubEvents,
  ReviewApplications,
  EventForm,
  Attendance,
  Admin,
} from "./pages/Management";
import { CheckIn } from "./pages/CheckIn";
function Protected({ roles, children }) {
  const { user } = useCampus();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role))
    return (
      <Empty title="Access unavailable">
        <Link to="/dashboard">Return to your dashboard.</Link>
      </Empty>
    );
  return children;
}
export default function App() {
  const { user } = useCampus();
  const location = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title =
      "Campus Hub | " +
      (location.pathname.split("/")[1] || "Welcome").replace(/^./, (c) =>
        c.toUpperCase(),
      );
  }, [location.pathname]);
  const student = (element) => (
    <Protected roles={["student"]}>{element}</Protected>
  );
  const manager = (element) => (
    <Protected roles={["manager"]}>{element}</Protected>
  );
  const admin = (element) => <Protected roles={["admin"]}>{element}</Protected>;
  return (
    <Routes>
      <Route path="/login" element={<Auth key="login" />} />
      <Route path="/register" element={<Auth register key="register" />} />
      <Route
        element={
          <Protected>
            <Layout />
          </Protected>
        }
      >
        <Route
          path="/dashboard"
          element={
            user?.role === "admin" ? (
              <Admin />
            ) : user?.role === "manager" ? (
              <ManagerDashboard />
            ) : (
              <Dashboard />
            )
          }
        />
        <Route
          path="/clubs"
          element={student(<Browse key="clubs" type="clubs" />)}
        />
        <Route path="/clubs/:id" element={student(<ClubDetails />)} />
        <Route
          path="/events"
          element={student(<Browse key="events" type="events" />)}
        />
        <Route path="/events/:id" element={student(<EventDetails />)} />
        <Route
          path="/applications"
          element={
            user?.role === "manager"
              ? manager(<ReviewApplications />)
              : student(<Applications />)
          }
        />
        <Route path="/registrations" element={student(<Registrations />)} />
        <Route
          path="/confirmation/:id"
          element={student(<Registrations confirmation />)}
        />
        <Route path="/profile" element={<Profile />} />
        <Route path="/manage/events" element={manager(<ClubEvents />)} />
        <Route
          path="/manage/events/new"
          element={manager(<EventForm key="create" />)}
        />
        <Route
          path="/manage/events/:id/edit"
          element={manager(<EventForm key={location.pathname} />)}
        />
        <Route path="/attendance" element={manager(<Attendance />)} />
        <Route path="/check-in" element={manager(<CheckIn />)} />
        {["clubs", "users", "roles"].map((view) => (
          <Route
            key={view}
            path={`/admin/${view}`}
            element={admin(<Admin key={view} view={view} />)}
          />
        ))}
      </Route>
      <Route
        path="/"
        element={<Navigate to={user ? "/dashboard" : "/login"} replace />}
      />
      <Route
        path="*"
        element={
          <Empty title="Page not found">
            <Link to="/">Return to Campus Hub</Link>
          </Empty>
        }
      />
    </Routes>
  );
}
