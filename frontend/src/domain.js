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
