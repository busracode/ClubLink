import test from "node:test";
import assert from "node:assert/strict";
import {
  registrationIssue,
  cancellationIssue,
  canManage,
  eventErrors,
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
