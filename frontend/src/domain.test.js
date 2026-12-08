import test from "node:test";
import assert from "node:assert/strict";
import {
  registrationIssue,
  cancellationIssue,
  canManage,
  eventErrors,
  pickManagedClub,
  resolveCheckInCode,
  myUpcomingEvents,
  popularClubs,
  membershipState,
} from "./domain.js";
const now = new Date("2026-12-06T12:00:00");
const event = {
  id: "e",
  date: "2026-12-12",
  start: "14:00",
  capacity: 1,
  clubId: "c",
};
const user = { id: "u", role: "student" };
test("non-members can register while signed in and capacity is available", () =>
  assert.equal(registrationIssue({ registrations: [] }, user, event, now), ""));
test("members-only events need an approved membership in the organizing club", () => {
  const membersOnly = { ...event, visibility: "MEMBERS_ONLY" };
  assert.match(
    registrationIssue({ registrations: [], applications: [] }, user, membersOnly, now),
    /members only/,
  );
  const pending = [{ userId: "u", clubId: "c", status: "Pending" }];
  assert.match(
    registrationIssue({ registrations: [], applications: pending }, user, membersOnly, now),
    /members only/,
  );
  const approved = [{ userId: "u", clubId: "c", status: "Approved" }];
  assert.equal(
    registrationIssue({ registrations: [], applications: approved }, user, membersOnly, now),
    "",
  );
});
test("full events reject a new registration", () =>
  assert.match(
    registrationIssue(
      {
        registrations: [{ eventId: "e", userId: "other", status: "Confirmed" }],
      },
      user,
      event,
      now,
    ),
    /full/,
  ));
test("cancelled registrations release capacity", () =>
  assert.equal(
    registrationIssue(
      {
        registrations: [{ eventId: "e", userId: "other", status: "Cancelled" }],
      },
      user,
      event,
      now,
    ),
    "",
  ));
test("duplicate active registrations are blocked in the demo", () =>
  assert.match(
    registrationIssue(
      { registrations: [{ eventId: "e", userId: "u", status: "Confirmed" }] },
      user,
      event,
      now,
    ),
    /already/,
  ));
test("cancellation is forbidden exactly at event start", () =>
  assert.match(
    cancellationIssue(
      user,
      { userId: "u", status: "Confirmed" },
      event,
      new Date("2026-12-12T14:00:00"),
    ),
    /started/,
  ));
test("another user cannot cancel a registration", () =>
  assert.match(
    cancellationIssue(
      user,
      { userId: "other", status: "Confirmed" },
      event,
      now,
    ),
    /No active/,
  ));
test("managers can access only their assigned club", () => {
  assert.equal(canManage({ role: "manager", clubId: "c" }, "c"), true);
  assert.equal(canManage({ role: "manager", clubId: "other" }, "c"), false);
  assert.equal(canManage(user, "c"), false);
});
test("event validation prevents reducing capacity below registration count", () =>
  assert.match(eventErrors({ capacity: "1" }, 2).capacity, /at least 2/));
test("event validation detects inconsistent times", () =>
  assert.ok(eventErrors({ start: "16:00", end: "14:00" }).end));
test("club switcher keeps a remembered club only if it is still managed", () => {
  assert.equal(pickManagedClub(["1", "2"], "2"), "2");
  assert.equal(pickManagedClub(["1", "2"], "9"), "1");
  assert.equal(pickManagedClub([], "2"), "");
});
const checkInData = {
  registrations: [
    { id: "12", eventId: "e", number: "REG-2026-000012", qrToken: "tok-12" },
    { id: "13", eventId: "other", number: "REG-2026-000013", qrToken: "tok-13" },
  ],
};
test("check-in resolves a registration number to its ticket code", () => {
  assert.equal(resolveCheckInCode(checkInData, "e", " reg-2026-000012 ").token, "tok-12");
  assert.match(
    resolveCheckInCode(checkInData, "e", "REG-2026-000013").error,
    /No registration REG-2026-000013/,
  );
});
test("check-in passes a scanned ticket code through and rejects empty input", () => {
  const scanned = resolveCheckInCode(checkInData, "e", "tok-12");
  assert.equal(scanned.token, "tok-12");
  assert.equal(scanned.registration.id, "12");
  assert.equal(resolveCheckInCode(checkInData, "e", "unknown").token, "unknown");
  assert.ok(resolveCheckInCode(checkInData, "e", "  ").error);
});
test("dashboard lists only the student's own upcoming registrations, soonest first", () => {
  const data = {
    events: [
      { id: "late", date: "2026-12-20", start: "10:00", end: "11:00" },
      { id: "soon", date: "2026-12-08", start: "10:00", end: "11:00" },
      { id: "past", date: "2026-12-01", start: "10:00", end: "11:00" },
      { id: "notMine", date: "2026-12-09", start: "10:00", end: "11:00" },
      { id: "cancelledTicket", date: "2026-12-10", start: "10:00", end: "11:00" },
    ],
    registrations: [
      { userId: "u", eventId: "late", status: "Confirmed" },
      { userId: "u", eventId: "soon", status: "Confirmed" },
      { userId: "u", eventId: "past", status: "Confirmed" },
      { userId: "other", eventId: "notMine", status: "Confirmed" },
      { userId: "u", eventId: "cancelledTicket", status: "Cancelled" },
    ],
  };
  assert.deepEqual(myUpcomingEvents(data, user, now).map((e) => e.id), ["soon", "late"]);
});
test("popular clubs are ranked by members and show the student's membership state", () => {
  const clubs = [
    { id: "a", members: 3 },
    { id: "b", members: 9 },
    { id: "c", members: 5 },
  ];
  assert.deepEqual(popularClubs(clubs, 2).map((c) => c.id), ["b", "c"]);
  const data = {
    applications: [
      { userId: "u", clubId: "a", status: "Approved" },
      { userId: "u", clubId: "b", status: "Pending" },
      { userId: "u", clubId: "c", status: "Rejected" },
    ],
  };
  assert.equal(membershipState(data, user, "a"), "member");
  assert.equal(membershipState(data, user, "b"), "pending");
  assert.equal(membershipState(data, user, "c"), "none");
});
