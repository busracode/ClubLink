import React, { useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  GraduationCap,
  LayoutDashboard,
  Users,
  CalendarDays,
  ClipboardList,
  UserRound,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  CheckSquare,
  MapPin,
  Search,
  QrCode,
} from "lucide-react";
import { useCampus } from "./store";
import { roles } from "./data";
export const dateLabel = (value) =>
  new Date(`${value}T12:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
export function Badge({ children }) {
  return (
    <span
      className={`badge ${String(children).toLowerCase().replaceAll(" ", "-")}`}
    >
      {children}
    </span>
  );
}
export function Empty({ title = "Nothing here yet", children }) {
  return (
    <div className="empty">
      <Search size={30} />
      <h3>{title}</h3>
      <p>{children || "Try another search or check back soon."}</p>
    </div>
  );
}
export function PageHeading({ title, subtitle, children }) {
  return (
    <div className="page-heading">
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {children}
    </div>
  );
}
export function SectionTitle({ title, subtitle, to, action }) {
  return (
    <div className="section-title">
      <div>
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {to && <Link to={to}>{action || "View all"}</Link>}
    </div>
  );
}
export function Photo({ src, alt, className = "" }) {
  const [failed, setFailed] = useState(false);
  return src && !failed ? (
    <img
      className={`photo ${className}`}
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
    />
  ) : (
    <div
      role="img"
      aria-label={alt}
      className={`photo photo-fallback ${className}`}
    >
      <GraduationCap size={52} />
    </div>
  );
}
export function Field({ label, name, error, children, ...props }) {
  return (
    <div className="field">
      <label htmlFor={name}>
        {label}
        {props.required && <span aria-hidden="true"> *</span>}
      </label>
      {children || (
        <input
          id={name}
          name={name}
          aria-invalid={!!error}
          aria-describedby={error ? `${name}-error` : undefined}
          {...props}
        />
      )}{" "}
      {error && (
        <small className="field-error" id={`${name}-error`}>
          {error}
        </small>
      )}
    </div>
  );
}
export function Alert({ children }) {
  return children ? (
    <div className="alert error" role="alert">
      {children}
    </div>
  ) : null;
}
export function EventCard({ event }) {
  return (
    <article className="card event-card">
      <Link to={`/events/${event.id}`} tabIndex={-1}>
        <Photo src={event.image} alt={event.title} />
      </Link>
      <div className="card-body">
        <Badge>{event.category}</Badge>
        <h3>
          <Link to={`/events/${event.id}`}>{event.title}</Link>
        </h3>
        <p className="meta">
          <CalendarDays size={16} />
          {dateLabel(event.date)} · {event.start}
        </p>
        <p className="meta">
          <MapPin size={16} />
          {event.location}
        </p>
        <Link className="button secondary full" to={`/events/${event.id}`}>
          View Details
        </Link>
      </div>
    </article>
  );
}
export function ClubCard({ club }) {
  return (
    <article className="card club-card">
      <Link to={`/clubs/${club.id}`} tabIndex={-1}>
        <Photo src={club.image} alt={club.name} />
      </Link>
      <div className="card-body">
        <div className="row between">
          <Badge>{club.category}</Badge>
          <small>{club.members} members</small>
        </div>
        <h3>
          <Link to={`/clubs/${club.id}`}>{club.name}</Link>
        </h3>
        <p>{club.description}</p>
        <Link className="button secondary full" to={`/clubs/${club.id}`}>
          View Details
        </Link>
      </div>
    </article>
  );
}
const navigation = {
  student: [
    ["/dashboard", "Dashboard", LayoutDashboard],
    ["/clubs", "Explore Clubs", Users],
    ["/events", "Events", CalendarDays],
    ["/applications", "My Applications", ClipboardList],
    ["/registrations", "My Registrations", CheckSquare],
    ["/profile", "My Profile", UserRound],
  ],
  manager: [
    ["/dashboard", "Dashboard", LayoutDashboard],
    ["/applications", "Applications", ClipboardList],
    ["/manage/events", "Club Events", CalendarDays],
    ["/check-in", "QR Check-in", QrCode],
    ["/attendance", "Attendance", CheckSquare],
    ["/profile", "My Profile", UserRound],
  ],
  admin: [
    ["/dashboard", "Dashboard", LayoutDashboard],
    ["/admin/clubs", "Club Management", Users],
    ["/admin/users", "Users", UserRound],
    ["/admin/roles", "Role Assignments", ShieldCheck],
  ],
};
function ClubSwitcher() {
  const { user, data, switchClub, setNotice } = useCampus();
  const navigate = useNavigate();
  const location = useLocation();
  const [busy, setBusy] = useState(false);
  if (user.role !== "manager" || (user.managedClubIds?.length || 0) < 2) return null;
  async function change(e) {
    setBusy(true);
    try {
      await switchClub(e.target.value);
      // An event being edited belongs to the previous club.
      if (/^\/manage\/events\/.+\/edit$/.test(location.pathname)) navigate("/manage/events");
    } catch (err) {
      setNotice(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="club-switcher">
      <label htmlFor="managed-club">Managing</label>
      <select id="managed-club" value={user.clubId} onChange={change} disabled={busy}>
        {user.managedClubIds.map((id) => (
          <option key={id} value={id}>
            {data.clubs.find((c) => c.id === id)?.name || `Club ${id}`}
          </option>
        ))}
      </select>
    </div>
  );
}
export function Layout() {
  const { user, signOut, notice, setNotice } = useCampus();
  const [open, setOpen] = useState(false);
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="mobile-header">
        <Link className="brand" to="/dashboard">
          <GraduationCap />
          Campus Portal
        </Link>
        <button
          className="icon-button"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </header>
      {open && (
        <button
          className="scrim"
          aria-label="Close navigation"
          onClick={() => setOpen(false)}
        />
      )}
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <Link className="brand" to="/dashboard">
          <span className="brand-icon">
            <GraduationCap size={27} />
          </span>
          Campus Portal
        </Link>
        <p className="portal-label">{roles[user.role]} Portal</p>
        <ClubSwitcher />
        <nav aria-label="Main navigation">
          {navigation[user.role].map(([to, label, Icon]) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => {
                setOpen(false);
                setNotice("");
              }}
            >
              <Icon size={20} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="user-info">
            <span className="avatar">
              {user.name
                .split(" ")
                .map((n) => n[0])
                .slice(0, 2)
                .join("")}
            </span>
            <div>
              <strong>{user.name}</strong>
              <small>{roles[user.role]}</small>
            </div>
          </div>
          <button className="logout" onClick={signOut}>
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>
      <main id="main" className="workspace">
        <div className="demo-banner">
          Live data <span>Connected to the ClubLink backend.</span>
        </div>
        {notice && (
          <div className="alert success" role="status">
            {notice}
            <button aria-label="Dismiss message" onClick={() => setNotice("")}>
              <X size={18} />
            </button>
          </div>
        )}
        {/* Re-mount pages when a manager switches club so their local state starts fresh. */}
        <Outlet key={user.clubId || "all"} />
      </main>
    </div>
  );
}
