import React, { createContext, useContext, useState } from "react";
import { initialData, demoAccounts } from "./data";
import {
  registrationIssue,
  cancellationIssue,
  canManage,
  eventErrors,
  registeredFor,
} from "./domain";
const Context = createContext(null);
const KEY = "campus-hub-demo-v1";
function read() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY));
    if (
      data?.users &&
      data?.events &&
      data?.clubs &&
      data?.applications &&
      data?.registrations &&
      data?.attendance
    )
      return data;
  } catch {}
  return initialData();
}
export function CampusProvider({ children }) {
  const [data, setData] = useState(read);
  const [session, setSession] = useState(() =>
    sessionStorage.getItem("campus-user"),
  );
  const [notice, setNotice] = useState("");
  const user = data.users.find((u) => u.id === session);
  function update(change) {
    const next = change(structuredClone(data));
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      throw new Error(
        "Your browser could not save the change. Free some storage and retry.",
      );
    }
    setData(next);
  }
  function signIn(email, password) {
    const found = data.users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase().trim(),
    );
    if (!found || password !== "Campus123!")
      throw new Error(
        "Invalid demo credentials. Use a listed account and Campus123!.",
      );
    sessionStorage.setItem("campus-user", found.id);
    setSession(found.id);
  }
  function signOut() {
    sessionStorage.removeItem("campus-user");
    setSession(null);
    setNotice("");
  }
  function createStudent(values) {
    if (
      data.users.some(
        (u) => u.email.toLowerCase() === values.email.toLowerCase().trim(),
      )
    )
      throw new Error("An account with this email already exists.");
    const next = {
      id: crypto.randomUUID(),
      role: "student",
      name: values.name.trim(),
      email: values.email.toLowerCase().trim(),
      department: values.department,
      year: values.year,
    };
    update((d) => {
      d.users.push(next);
      return d;
    });
    return next;
  }
  function apply(clubId, values) {
    if (user?.role !== "student")
      throw new Error("Only students may submit applications.");
    if (
      data.applications.some(
        (a) =>
          a.userId === user.id &&
          a.clubId === clubId &&
          a.status !== "Rejected",
      )
    )
      throw new Error("You already have an application for this club.");
    update((d) => {
      d.applications.push({
        id: crypto.randomUUID(),
        clubId,
        userId: user.id,
        ...values,
        status: "Pending",
        date: new Date().toISOString().slice(0, 10),
      });
      return d;
    });
    setNotice("Your membership application has been submitted.");
  }
  function review(id, status) {
    const app = data.applications.find((a) => a.id === id);
    if (!app || !canManage(user, app.clubId) || app.status !== "Pending")
      throw new Error("This application cannot be reviewed.");
    update((d) => {
      d.applications.find((a) => a.id === id).status = status;
      return d;
    });
    setNotice(`Application ${status.toLowerCase()}.`);
  }
  function register(eventId) {
    const event = data.events.find((e) => e.id === eventId);
    const issue = registrationIssue(data, user, event);
    if (issue) throw new Error(issue);
    const r = {
      id: `REG-${new Date().getFullYear()}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      eventId,
      userId: user.id,
      status: "Confirmed",
    };
    update((d) => {
      d.registrations.push(r);
      return d;
    });
    return r.id;
  }
  function cancel(id) {
    const r = data.registrations.find((r) => r.id === id);
    const issue = cancellationIssue(
      user,
      r,
      data.events.find((e) => e.id === r?.eventId),
    );
    if (issue) throw new Error(issue);
    update((d) => {
      d.registrations.find((r) => r.id === id).status = "Cancelled";
      return d;
    });
    setNotice(
      "Registration cancelled. Your seat is now available to other students.",
    );
  }
  function saveEvent(values, id) {
    const existing = data.events.find((e) => e.id === id);
    if (!canManage(user, existing?.clubId || user?.clubId))
      throw new Error("You may only manage events for your assigned club.");
    const errors = eventErrors(values, id ? registeredFor(data, id).length : 0);
    if (Object.keys(errors).length)
      throw new Error("Please correct the event details.");
    const event = {
      ...existing,
      ...values,
      capacity: Number(values.capacity),
      clubId: user.clubId,
      id: id || crypto.randomUUID(),
    };
    update((d) => {
      if (id) d.events = d.events.map((e) => (e.id === id ? event : e));
      else d.events.push(event);
      return d;
    });
    setNotice(id ? "Event updated." : "Event created and published.");
  }
  function saveAttendance(eventId, marks) {
    const event = data.events.find((e) => e.id === eventId);
    if (!canManage(user, event?.clubId))
      throw new Error("You cannot manage attendance for this event.");
    const rows = registeredFor(data, eventId);
    if (rows.some((r) => !["Present", "Absent"].includes(marks[r.id])))
      throw new Error(
        "Mark every participant Present or Absent before saving.",
      );
    update((d) => {
      d.attendance[eventId] = Object.fromEntries(
        rows.map((r) => [r.id, marks[r.id]]),
      );
      return d;
    });
    setNotice("Attendance saved.");
  }
  function saveProfile(values) {
    update((d) => {
      Object.assign(
        d.users.find((u) => u.id === user.id),
        values,
      );
      return d;
    });
    setNotice("Profile updated.");
  }
  function saveClub(values, id) {
    if (user?.role !== "admin")
      throw new Error("Administrator access is required.");
    update((d) => {
      const club = {
        ...values,
        id: id || crypto.randomUUID(),
        members: d.clubs.find((c) => c.id === id)?.members || 0,
      };
      if (id)
        d.clubs = d.clubs.map((c) => (c.id === id ? { ...c, ...club } : c));
      else d.clubs.push(club);
      return d;
    });
    setNotice("Club saved.");
  }
  function assignManager(clubId, userId) {
    if (user?.role !== "admin")
      throw new Error("Administrator access is required.");
    const selected = data.users.find((u) => u.id === userId);
    if (!selected || selected.role === "admin")
      throw new Error("Select a student or club manager.");
    update((d) => {
      for (const c of d.clubs)
        if (c.managerId === userId || c.id === clubId) c.managerId = "";
      for (const u of d.users)
        if (u.clubId === clubId && u.id !== userId) {
          u.role = "student";
          delete u.clubId;
        }
      Object.assign(
        d.users.find((u) => u.id === userId),
        { role: "manager", clubId },
      );
      d.clubs.find((c) => c.id === clubId).managerId = userId;
      return d;
    });
    setNotice("Club Manager assigned.");
  }
  return (
    <Context.Provider
      value={{
        data,
        user,
        notice,
        setNotice,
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
        demoAccounts,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export const useCampus = () => useContext(Context);
