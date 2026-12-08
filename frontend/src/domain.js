export const eventStart = (event) => new Date(`${event.date}T${event.start}`);
export const registeredFor = (data, eventId) =>
  data.registrations.filter(
    (r) => r.eventId === eventId && r.status === "Confirmed",
  );
export const canManage = (user, clubId) =>
  user?.role === "manager" && user.clubId === clubId;
export function registrationIssue(data, user, event, now = new Date()) {
  if (!user || user.role !== "student")
    return "Sign in with a student account to register.";
  if (!event) return "This event could not be found.";
  if (registeredFor(data, event.id).some((r) => r.userId === user.id))
    return "You already have an active registration.";
  if (eventStart(event) <= now) return "This event has already started.";
  if (event.deadline && new Date(event.deadline) <= now)
    return "Registration is closed.";
  if (
    event.visibility === "MEMBERS_ONLY" &&
    membershipState(data, user, event.clubId) !== "member"
  )
    return "This event is open to approved club members only.";
  if (registeredFor(data, event.id).length >= event.capacity)
    return "Event full. All seats have been reserved.";
  return "";
}
export function cancellationIssue(user, registration, event, now = new Date()) {
  if (
    !registration ||
    registration.userId !== user?.id ||
    registration.status !== "Confirmed"
  )
    return "No active registration was found.";
  if (!event || eventStart(event) <= now)
    return "Cancellation is unavailable because the event has started.";
  return "";
}
export function eventErrors(values, registrations = 0) {
  const errors = {};
  for (const key of [
    "title",
    "category",
    "description",
    "date",
    "start",
    "end",
    "location",
    "capacity",
    "deadline",
  ])
    if (!String(values[key] ?? "").trim())
      errors[key] = "This field is required.";
  if (
    values.capacity &&
    (!Number.isInteger(Number(values.capacity)) ||
      Number(values.capacity) < Math.max(1, registrations))
  )
    errors.capacity = `Enter a whole number of at least ${Math.max(1, registrations)}.`;
  if (values.start && values.end && values.end <= values.start)
    errors.end = "End time must be after start time.";
  if (
    values.deadline &&
    values.date &&
    values.start &&
    new Date(values.deadline) > eventStart(values)
  )
    errors.deadline = "Registration must close no later than the event starts.";
  return errors;
}
// Managers of several clubs pick one in the sidebar; fall back to the first club
// when nothing (or a club they no longer manage) was remembered.
export function pickManagedClub(managedClubIds, remembered) {
  return managedClubIds.includes(remembered) ? remembered : managedClubIds[0] || "";
}
// QR check-in accepts the scanned/typed ticket code (QR token) or a registration
// number such as REG-2026-000012, which is looked up among the event's registrations.
export function resolveCheckInCode(data, eventId, input) {
  const code = String(input ?? "").trim();
  if (!code) return { error: "Scan a QR code or enter a ticket code." };
  if (/^REG-\d{4}-\d+$/i.test(code)) {
    const reg = data.registrations.find(
      (r) => r.eventId === eventId && r.number?.toUpperCase() === code.toUpperCase(),
    );
    if (!reg?.qrToken)
      return { error: `No registration ${code.toUpperCase()} was found for this event.` };
    return { token: reg.qrToken, registration: reg };
  }
  const reg = data.registrations.find((r) => r.eventId === eventId && r.qrToken === code);
  return { token: code, registration: reg };
}
// Student dashboard: the student's own active registrations for events that
// have not ended yet (cancelled events are already absent from data.events).
export function myUpcomingEvents(data, user, now = new Date()) {
  const mine = new Set(
    data.registrations
      .filter((r) => r.userId === user?.id && r.status === "Confirmed")
      .map((r) => r.eventId),
  );
  return data.events
    .filter((e) => mine.has(e.id) && new Date(`${e.date}T${e.end || e.start}`) > now)
    .sort((a, b) => eventStart(a) - eventStart(b));
}
export const popularClubs = (clubs, count = 4) =>
  [...clubs].sort((a, b) => (b.members || 0) - (a.members || 0)).slice(0, count);
// "member" | "pending" | "none": a rejected application can be submitted again.
export function membershipState(data, user, clubId) {
  const app = (data.applications || []).find(
    (a) => a.userId === user?.id && a.clubId === clubId && a.status !== "Rejected",
  );
  return app?.status === "Approved" ? "member" : app ? "pending" : "none";
}
