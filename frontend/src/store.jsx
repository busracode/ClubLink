import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { demoAccounts, imageFor } from "./data";
import { api, getToken, setToken } from "./api";
import { pickManagedClub } from "./domain";

// The club a multi-club manager is working on; kept for the browser tab like the token.
const CLUB_KEY = "campus-managed-club";

// The pages read one `data` object (users, clubs, events, applications, registrations,
// attendance) and call the actions below. All data now comes from the ClubLink backend.
const Context = createContext(null);

const empty = () => ({
  users: [],
  clubs: [],
  events: [],
  applications: [],
  registrations: [],
  attendance: {},
});

// ---------- mapping backend JSON -> the shape the pages expect ----------
const pad = (n, size = 2) => String(n).padStart(size, "0");
const localDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const localTime = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const toIso = (date, time) => new Date(`${date}T${time}`).toISOString();

const STATUS = { PENDING: "Pending", APPROVED: "Approved", REJECTED: "Rejected" };
const EVENT_IMAGES = [
  ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => imageFor("events", i)),
  ...[0, 1, 2].map((i) => imageFor("student_dashboard", i)),
].filter(Boolean);

function mapClub(c) {
  return {
    id: String(c.id),
    name: c.name,
    category: c.category,
    members: c.member_count,
    description: c.description,
    image: c.image || imageFor("explore_clubs", (c.id - 1) % 6),
    // The design package only ships an emblem for the software club.
    logo: /software/i.test(c.name) ? imageFor("club_details", 1) : "",
    managerId: c.manager_id ? String(c.manager_id) : "",
  };
}

function mapEvent(e) {
  const start = new Date(e.starts_at);
  const end = new Date(e.ends_at);
  const deadline = e.registration_deadline ? new Date(e.registration_deadline) : null;
  return {
    id: String(e.id),
    title: e.title,
    clubId: String(e.club_id),
    category: e.category,
    description: e.description,
    location: e.location,
    capacity: e.capacity,
    seatsLeft: e.seats_left,
    taken: e.capacity - e.seats_left,
    status: e.status,
    visibility: e.visibility,
    date: localDate(start),
    start: localTime(start),
    end: localTime(end),
    deadline: deadline ? `${localDate(deadline)}T${localTime(deadline)}` : "",
    image: e.image || EVENT_IMAGES[(e.id - 1) % EVENT_IMAGES.length] || "",
  };
}

function mapUser(u, managedClubId, managedClubIds = []) {
  return {
    id: String(u.id),
    name: u.full_name,
    email: u.email,
    role: u.role === "SYSTEM_ADMIN" ? "admin" : managedClubId ? "manager" : "student",
    clubId: managedClubId || undefined,
    managedClubIds,
    department: u.department || "",
    year: u.year || "",
    bio: u.bio || "",
    studentNo: u.student_no || "",
  };
}

function mapApplication(m) {
  return {
    id: String(m.id),
    clubId: String(m.club_id),
    userId: String(m.user_id),
    interest: m.interest || "—",
    introduction: m.application_note,
    status: STATUS[m.status],
    date: m.created_at.slice(0, 10),
  };
}

function mapTicket(t) {
  return {
    id: String(t.id),
    number: `REG-${t.created_at.slice(0, 4)}-${pad(t.id, 6)}`,
    eventId: String(t.event_id),
    userId: String(t.user_id),
    status: t.status === "CANCELLED" ? "Cancelled" : "Confirmed",
    ticketStatus: t.status,
    qrToken: t.qr_token,
    checkedInAt: t.checked_in_at || "",
  };
}

// Object URL of the signed-in user's uploaded photo (fetched with the token, so <img> can show it).
let avatarObjectUrl = "";
async function loadAvatar(hasAvatar) {
  if (avatarObjectUrl) URL.revokeObjectURL(avatarObjectUrl);
  avatarObjectUrl = "";
  if (!hasAvatar) return "";
  try {
    const response = await api("/me/avatar", { raw: true });
    avatarObjectUrl = URL.createObjectURL(await response.blob());
  } catch {
    // Without the photo the initials are shown; nothing else depends on it.
  }
  return avatarObjectUrl;
}

async function loadAll() {
  const me = await api("/auth/me");
  const managedClubIds = me.managed_clubs.map((m) => String(m.club_id));
  const managedClubId = pickManagedClub(managedClubIds, sessionStorage.getItem(CLUB_KEY));
  const user = mapUser(me, managedClubId, managedClubIds);
  user.avatarUrl = await loadAvatar(me.has_avatar);
  const [clubsRaw, eventsRaw] = await Promise.all([api("/clubs"), api("/events?upcoming=false")]);
  const data = empty();
  data.clubs = clubsRaw.map(mapClub);
  const events = new Map(eventsRaw.map((e) => [e.id, e]));
  const users = new Map([[user.id, user]]);
  const addUser = (u) => {
    if (!users.has(String(u.id))) users.set(String(u.id), mapUser(u));
  };

  if (user.role === "admin") {
    (await api("/users")).forEach(addUser);
  } else if (user.role === "manager") {
    const clubEvents = await api(`/clubs/${managedClubId}/events`);
    clubEvents.forEach((e) => events.set(e.id, e));
    const memberships = await api(`/clubs/${managedClubId}/memberships`);
    memberships.forEach((m) => addUser(m.user));
    data.applications = memberships
      .filter((m) => STATUS[m.status] && String(m.user_id) !== user.id)
      .map(mapApplication);
    const reports = await Promise.all(
      clubEvents
        .filter((e) => e.status !== "DRAFT")
        .map((e) => api(`/events/${e.id}/attendance`)),
    );
    for (const report of reports) {
      const marks = {};
      for (const t of report.attendees) {
        addUser(t.user);
        const reg = mapTicket(t);
        data.registrations.push(reg);
        if (t.status === "CHECKED_IN") marks[reg.id] = "Present";
        if (t.status === "NO_SHOW") marks[reg.id] = "Absent";
      }
      if (Object.keys(marks).length) data.attendance[String(report.event_id)] = marks;
    }
  } else {
    const [memberships, tickets] = await Promise.all([api("/me/memberships"), api("/me/tickets")]);
    data.applications = memberships.filter((m) => STATUS[m.status]).map(mapApplication);
    data.registrations = tickets.map(mapTicket);
  }

  data.events = [...events.values()]
    .filter((e) => e.status !== "CANCELLED")
    .map(mapEvent)
    .sort((a, b) => new Date(`${a.date}T${a.start}`) - new Date(`${b.date}T${b.start}`));
  const now = new Date();
  data.events
    .filter((e) => new Date(`${e.date}T${e.start}`) > now)
    .slice(0, 3)
    .forEach((e) => (e.featured = true));

  // Mark users who manage a club, so admin screens show the right role.
  for (const club of data.clubs) {
    const manager = users.get(club.managerId);
    if (manager && manager.role === "student") {
      manager.role = "manager";
      manager.clubId = club.id;
    }
  }
  data.users = [...users.values()];
  return { user, data };
}

export function CampusProvider({ children }) {
  const [state, setState] = useState({ user: null, data: empty() });
  const [loading, setLoading] = useState(!!getToken());
  const [notice, setNotice] = useState("");

  const refresh = useCallback(async () => {
    try {
      setState(await loadAll());
    } catch (err) {
      if (err.status === 401) {
        setToken(null);
        setState({ user: null, data: empty() });
      } else throw err;
    }
  }, []);

  useEffect(() => {
    if (!getToken()) return;
    refresh()
      .catch((err) => setNotice(err.message))
      .finally(() => setLoading(false));
  }, [refresh]);

  const { user, data } = state;

  async function signIn(email, password) {
    const { access_token } = await api("/auth/login", {
      method: "POST",
      body: { email: email.trim(), password },
    });
    setToken(access_token);
    await refresh();
  }
  function signOut() {
    setToken(null);
    sessionStorage.removeItem(CLUB_KEY);
    setState({ user: null, data: empty() });
    setNotice("");
  }
  async function createStudent(values) {
    return api("/auth/register", {
      method: "POST",
      body: {
        email: values.email.trim(),
        full_name: values.name.trim(),
        password: values.password,
        department: values.department || "",
        year: String(values.year || ""),
        kvkk_consent: values.kvkk === "on",
      },
    });
  }
  async function apply(clubId, values) {
    await api(`/clubs/${clubId}/join`, {
      method: "POST",
      body: { interest: values.interest || "", application_note: values.introduction || "" },
    });
    await refresh();
    setNotice("Your membership application has been submitted.");
  }
  async function review(id, status) {
    await api(`/memberships/${id}/decision`, {
      method: "POST",
      body: { approve: status === "Approved" },
    });
    await refresh();
    setNotice(`Application ${status.toLowerCase()}.`);
  }
  async function register(eventId) {
    const ticket = await api(`/events/${eventId}/tickets`, { method: "POST" });
    await refresh();
    return String(ticket.id);
  }
  async function cancel(id) {
    await api(`/tickets/${id}/cancel`, { method: "POST" });
    await refresh();
    setNotice("Registration cancelled. Your seat is now available to other students.");
  }
  async function saveEvent(values, id) {
    const body = {
      title: values.title,
      category: values.category,
      description: values.description,
      location: values.location,
      capacity: Number(values.capacity),
      starts_at: toIso(values.date, values.start),
      ends_at: toIso(values.date, values.end),
      registration_deadline: values.deadline ? new Date(values.deadline).toISOString() : null,
      image: values.image || "",
      visibility: values.visibility === "MEMBERS_ONLY" ? "MEMBERS_ONLY" : "PUBLIC",
    };
    if (id) {
      await api(`/events/${id}`, { method: "PATCH", body });
    } else {
      const created = await api(`/clubs/${user.clubId}/events`, { method: "POST", body });
      await api(`/events/${created.id}/publish`, { method: "POST" });
    }
    await refresh();
    setNotice(id ? "Event updated." : "Event created and published.");
  }
  async function saveAttendance(eventId, marks) {
    const rows = data.registrations.filter((r) => r.eventId === eventId && r.status === "Confirmed");
    if (rows.some((r) => !["Present", "Absent"].includes(marks[r.id])))
      throw new Error("Mark every participant Present or Absent before saving.");
    await api(`/events/${eventId}/attendance`, {
      method: "POST",
      body: {
        marks: Object.fromEntries(rows.map((r) => [r.id, marks[r.id] === "Present" ? "PRESENT" : "ABSENT"])),
      },
    });
    await refresh();
    setNotice("Attendance saved.");
  }
  async function saveProfile(values) {
    await api("/auth/me", {
      method: "PATCH",
      body: {
        full_name: values.name,
        department: values.department ?? "",
        year: String(values.year ?? ""),
        bio: values.bio ?? "",
      },
    });
    await refresh();
    setNotice("Profile updated.");
  }
  async function saveClub(values, id) {
    const body = {
      name: values.name,
      category: values.category,
      description: values.description,
    };
    if (id) await api(`/clubs/${id}`, { method: "PATCH", body });
    else await api("/clubs", { method: "POST", body });
    await refresh();
    setNotice("Club saved.");
  }
  async function assignManager(clubId, userId) {
    if (!userId) throw new Error("Select a student or club manager.");
    await api(`/clubs/${clubId}/manager`, { method: "POST", body: { user_id: Number(userId) } });
    await refresh();
    setNotice("Club Manager assigned.");
  }
  async function uploadAvatar(file) {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
      throw new Error("Choose a JPG, PNG or WebP image.");
    if (file.size > 2 * 1024 * 1024) throw new Error("The photo must be 2 MB or smaller.");
    await api("/me/avatar", { method: "PUT", body: file });
    await refresh();
    setNotice("Profile photo updated.");
  }
  async function switchClub(clubId) {
    sessionStorage.setItem(CLUB_KEY, clubId);
    await refresh();
    setNotice(`Now managing ${data.clubs.find((c) => c.id === clubId)?.name || "the selected club"}.`);
  }
  async function checkIn(eventId, qrToken) {
    const ticket = await api(`/events/${eventId}/check-in`, {
      method: "POST",
      body: { qr_token: qrToken },
    });
    await refresh();
    return ticket;
  }
  async function completeEvent(eventId) {
    await api(`/events/${eventId}/complete`, { method: "POST" });
    await refresh();
    setNotice("Event completed. Participants who did not check in were marked absent.");
  }
  async function cancelEvent(eventId) {
    await api(`/events/${eventId}/cancel`, { method: "POST" });
    await refresh();
    setNotice("Event cancelled. Registered participants have been notified.");
  }
  async function ticketQr(ticketId) {
    const response = await api(`/tickets/${ticketId}/qr`, { raw: true });
    return URL.createObjectURL(await response.blob());
  }

  if (loading)
    return (
      <div className="empty" role="status">
        <h3>Loading Campus Hub…</h3>
      </div>
    );

  return (
    <Context.Provider
      value={{
        data,
        user,
        notice,
        setNotice,
        refresh,
        signIn,
        signOut,
        createStudent,
        apply,
        review,
        register,
        cancel,
        saveEvent,
        saveAttendance,
        saveProfile,
        saveClub,
        assignManager,
        ticketQr,
        switchClub,
        uploadAvatar,
        checkIn,
        completeEvent,
        cancelEvent,
        demoAccounts,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export const useCampus = () => useContext(Context);
