import React, { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Plus, CalendarDays, Users, ClipboardList, QrCode } from "lucide-react";
import { useCampus } from "../store";
import { categories, roles } from "../data";
import { canManage, eventErrors, registeredFor } from "../domain";
import {
  PageHeading,
  SectionTitle,
  Field,
  Alert,
  Badge,
  Empty,
  dateLabel,
} from "../components";
export function ManagerDashboard() {
  const { data, user } = useCampus();
  const club = data.clubs.find((c) => c.id === user.clubId);
  const events = data.events.filter((e) => e.clubId === user.clubId);
  const requests = data.applications.filter(
    (a) => a.clubId === user.clubId && a.status === "Pending",
  );
  return (
    <>
      <PageHeading
        title={`Welcome back, ${user.name.split(" ")[0]}`}
        subtitle={club?.name || "No club assigned"}
      >
        <Link className="button" to="/manage/events/new">
          <Plus size={18} />
          Create Event
        </Link>
      </PageHeading>
      <div className="stats-grid three">
        <div className="card stat">
          <CalendarDays />
          <span>Club Events</span>
          <strong>{events.length}</strong>
        </div>
        <div className="card stat">
          <ClipboardList />
          <span>Pending Applications</span>
          <strong>{requests.length}</strong>
        </div>
        <div className="card stat">
          <Users />
          <span>Event Registrations</span>
          <strong>
            {events.reduce((n, e) => n + registeredFor(data, e.id).length, 0)}
          </strong>
        </div>
      </div>
      <SectionTitle title="Manage Your Club" />
      <div className="card-grid">
        <Link className="card panel quick-link" to="/applications">
          <ClipboardList />
          <h3>Membership Applications</h3>
          <p>Review students’ requests to join your club.</p>
        </Link>
        <Link className="card panel quick-link" to="/manage/events">
          <CalendarDays />
          <h3>Club Events</h3>
          <p>Create events and keep their details up to date.</p>
        </Link>
        <Link className="card panel quick-link" to="/check-in">
          <QrCode />
          <h3>QR Check-in</h3>
          <p>Scan tickets at the entrance and close finished events.</p>
        </Link>
        <Link className="card panel quick-link" to="/attendance">
          <Users />
          <h3>Attendance</h3>
          <p>Record attendance for registered participants.</p>
        </Link>
      </div>
      <SectionTitle title="Upcoming Club Events" />
      <EventTable events={events} />
    </>
  );
}
function EventTable({ events }) {
  const { data } = useCampus();
  return events.length ? (
    <div className="card table-wrap">
      <table>
        <thead>
          <tr>
            <th>Event</th>
            <th>Date</th>
            <th>Registrations</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {events.map((e) => (
            <tr key={e.id}>
              <td>
                <strong>{e.title}</strong>{" "}
                {e.status === "COMPLETED" && <Badge>Completed</Badge>}
                <small className="block">{e.location}</small>
              </td>
              <td>
                {dateLabel(e.date)}
                <small className="block">
                  {e.start}–{e.end}
                </small>
              </td>
              <td>
                {registeredFor(data, e.id).length} / {e.capacity}
              </td>
              <td>
                <div className="actions">
                  {e.status !== "COMPLETED" && (
                    <Link to={`/manage/events/${e.id}/edit`}>Edit</Link>
                  )}
                  {e.status === "PUBLISHED" && (
                    <Link to={`/check-in?event=${e.id}`}>Check-in</Link>
                  )}
                  <Link to={`/attendance?event=${e.id}`}>Attendance</Link>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <Empty title="No club events yet" />
  );
}
export function ClubEvents() {
  const { data, user } = useCampus();
  return (
    <>
      <PageHeading
        title="Club Events"
        subtitle="Create and manage events for your club."
      >
        <Link className="button" to="/manage/events/new">
          <Plus size={18} />
          Create Event
        </Link>
      </PageHeading>
      <EventTable
        events={data.events.filter((e) => e.clubId === user.clubId)}
      />
    </>
  );
}
export function ReviewApplications() {
  const { data, user, review } = useCampus();
  const [filter, setFilter] = useState("Pending");
  const [error, setError] = useState("");
  const rows = data.applications.filter(
    (a) =>
      a.clubId === user.clubId && (filter === "All" || a.status === filter),
  );
  return (
    <>
      <PageHeading
        title="Membership Applications"
        subtitle="Review membership requests for your assigned club."
      />
      <Alert>{error}</Alert>
      <div className="chips">
        {["Pending", "Approved", "Rejected", "All"].map((s) => (
          <button
            key={s}
            aria-pressed={filter === s}
            className={filter === s ? "active" : ""}
            onClick={() => setFilter(s)}
          >
            {s}
          </button>
        ))}
      </div>
      {rows.length ? (
        rows.map((a) => (
          <section className="card panel application-review" key={a.id}>
            <div className="row between">
              <div>
                <h3>{data.users.find((u) => u.id === a.userId)?.name}</h3>
                <p>{data.users.find((u) => u.id === a.userId)?.email}</p>
              </div>
              <Badge>{a.status}</Badge>
            </div>
            <p>
              <strong>Interest:</strong> {a.interest}
            </p>
            <p>{a.introduction || "No introduction provided."}</p>
            <small>Applied {dateLabel(a.date)}</small>
            {a.status === "Pending" && (
              <div className="actions">
                {["Approved", "Rejected"].map((s) => (
                  <button
                    className={`button ${s === "Rejected" ? "danger-outline" : ""}`}
                    key={s}
                    onClick={async () => {
                      try {
                        await review(a.id, s);
                        setError("");
                      } catch (e) {
                        setError(e.message);
                      }
                    }}
                  >
                    {s === "Approved" ? "Approve" : "Reject"}
                  </button>
                ))}
              </div>
            )}
          </section>
        ))
      ) : (
        <Empty title="No applications to review" />
      )}
    </>
  );
}
export function EventForm() {
  const { id } = useParams();
  const { data, user, saveEvent } = useCampus();
  const navigate = useNavigate();
  const existing = data.events.find((e) => e.id === id);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [image, setImage] = useState(existing?.image || "");
  const [uploading, setUploading] = useState(false);
  if ((id && !existing) || !canManage(user, existing?.clubId || user.clubId))
    return <Empty title="Event unavailable" />;
  if (existing?.status === "COMPLETED")
    return <Empty title="Completed events cannot be edited" />;
  async function submit(e) {
    e.preventDefault();
    const values = {
      ...Object.fromEntries(new FormData(e.currentTarget)),
      image,
    };
    const errs = eventErrors(values, id ? registeredFor(data, id).length : 0);
    setErrors(errs);
    if (Object.keys(errs).length) {
      setError("Please correct the highlighted fields.");
      return;
    }
    try {
      await saveEvent(values, id);
      navigate("/manage/events");
    } catch (err) {
      setError(err.message);
    }
  }
  function upload(e) {
    const file = e.target.files[0];
    if (!file) return;
    if (
      !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
      file.size > 2 * 1024 * 1024
    ) {
      setError("For this browser demo, choose a JPG, PNG or WebP under 2 MB.");
      return;
    }
    setUploading(true);
    const reader = new FileReader();
    reader.onload = () => {
      setImage(reader.result);
      setUploading(false);
      setError("");
    };
    reader.onerror = () => {
      setUploading(false);
      setError("The image could not be read.");
    };
    reader.readAsDataURL(file);
  }
  const field = (name, label, type = "text") => (
    <Field
      key={name}
      name={name}
      label={label}
      type={type}
      defaultValue={existing?.[name] || ""}
      error={errors[name]}
      required
    />
  );
  return (
    <>
      <Link className="back-link" to="/manage/events">
        Back to Club Events
      </Link>
      <PageHeading
        title={id ? "Edit Event" : "Create Event"}
        subtitle={`Manage event details for ${data.clubs.find((c) => c.id === user.clubId)?.name}.`}
      />
      <section className="card panel form-panel">
        <h2>Event Details</h2>
        <p>
          Provide the schedule, capacity, and venue details before publishing.
        </p>
        <Alert>{error}</Alert>
        <form noValidate onSubmit={submit}>
          {field("title", "Event Title")}
          <Field
            name="category"
            label="Event Category"
            error={errors.category}
            required
          >
            <select
              id="category"
              name="category"
              defaultValue={existing?.category || ""}
              aria-invalid={!!errors.category}
            >
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field
            name="description"
            label="Event Description"
            error={errors.description}
            required
          >
            <textarea
              id="description"
              name="description"
              rows="5"
              defaultValue={existing?.description}
              aria-invalid={!!errors.description}
            />
          </Field>
          <div className="form-grid">
            {field("date", "Event Date", "date")}
            {field("start", "Start Time", "time")}
            {field("end", "End Time", "time")}
            {field("capacity", "Maximum Participants", "number")}
          </div>
          {field("location", "Event Location")}
          {field("deadline", "Registration Deadline", "datetime-local")}
          <Field name="visibility" label="Who Can Register">
            <select
              id="visibility"
              name="visibility"
              defaultValue={existing?.visibility || "PUBLIC"}
            >
              <option value="PUBLIC">All signed-in students</option>
              <option value="MEMBERS_ONLY">Approved club members only</option>
            </select>
          </Field>
          <Field
            name="cover"
            label="Event Cover Image"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={upload}
          />
          {image && (
            <img
              className="upload-preview"
              src={image}
              alt="Selected event cover"
            />
          )}
          <div className="actions form-footer">
            <Link className="button secondary" to="/manage/events">
              Cancel
            </Link>
            <button className="button" disabled={uploading}>
              {uploading
                ? "Reading image…"
                : id
                  ? "Save Changes"
                  : "Create Event"}
            </button>
          </div>
        </form>
      </section>
    </>
  );
}
export function Attendance() {
  const { data, user, saveAttendance } = useCampus();
  const events = data.events.filter((e) => e.clubId === user.clubId);
  const requested = new URLSearchParams(location.search).get("event");
  const [eventId, setEventId] = useState(
    events.find((e) => e.id === requested)?.id || events[0]?.id || "",
  );
  const [marks, setMarks] = useState(data.attendance[eventId] || {});
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState("");
  const rows = registeredFor(data, eventId);
  function select(id) {
    setEventId(id);
    setMarks(data.attendance[id] || {});
    setDirty(false);
    setError("");
  }
  return (
    <>
      <PageHeading
        title="Event Attendance"
        subtitle="Manually record attendance for registered participants."
      />
      <Field name="event" label="Select Event">
        <select
          id="event"
          value={eventId}
          onChange={(e) => {
            if (!dirty || window.confirm("Discard unsaved attendance changes?"))
              select(e.target.value);
          }}
        >
          {events.map((e) => (
            <option key={e.id} value={e.id}>
              {e.title}
            </option>
          ))}
        </select>
      </Field>
      <Alert>{error}</Alert>
      <div className="attendance-summary">
        <Badge>
          {dirty
            ? "Unsaved changes"
            : data.attendance[eventId]
              ? "Saved"
              : "Not recorded"}
        </Badge>
        <span>
          {rows.filter((r) => marks[r.id] === "Present").length} present
        </span>
        <span>
          {rows.filter((r) => marks[r.id] === "Absent").length} absent
        </span>
        <span>{rows.filter((r) => !marks[r.id]).length} unmarked</span>
      </div>
      {rows.length ? (
        <>
          <div className="card table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Participant</th>
                  <th>Registration Number</th>
                  <th>Attendance</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td>{data.users.find((u) => u.id === r.userId)?.name}</td>
                    <td>
                      <code>{r.number || r.id}</code>
                    </td>
                    <td>
                      <select
                        aria-label={`Attendance for ${data.users.find((u) => u.id === r.userId)?.name}`}
                        value={marks[r.id] || ""}
                        onChange={(e) => {
                          setMarks({ ...marks, [r.id]: e.target.value });
                          setDirty(true);
                        }}
                      >
                        <option value="">Not marked</option>
                        <option>Present</option>
                        <option>Absent</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button
            className="button attendance-save"
            disabled={!dirty}
            onClick={async () => {
              try {
                await saveAttendance(eventId, marks);
                setDirty(false);
                setError("");
              } catch (e) {
                setError(e.message);
              }
            }}
          >
            Save Attendance
          </button>
        </>
      ) : (
        <Empty title="No registered participants" />
      )}
    </>
  );
}
export function Admin({ view = "dashboard" }) {
  const { data, saveClub, assignManager } = useCampus();
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");
  const [selectedClub, setSelectedClub] = useState(data.clubs[0]?.id || "");
  const [selectedUser, setSelectedUser] = useState("");
  async function save(e) {
    e.preventDefault();
    try {
      await saveClub(Object.fromEntries(new FormData(e.currentTarget)), editing?.id);
      setEditing(null);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }
  return (
    <>
      <PageHeading
        title={
          view === "dashboard"
            ? "System Administrator Dashboard"
            : view === "clubs"
              ? "Club Management"
              : view === "users"
                ? "Users"
                : "Role Assignments"
        }
        subtitle="Manage university clubs and assign Club Managers."
      >
        {["dashboard", "clubs"].includes(view) && (
          <button className="button" onClick={() => setEditing({})}>
            <Plus size={18} />
            Create New Club
          </button>
        )}
      </PageHeading>
      <Alert>{error}</Alert>
      {view === "dashboard" && (
        <div className="stats-grid three">
          {[
            ["Total Clubs", data.clubs.length],
            ["Total Users", data.users.length],
            [
              "Club Managers",
              data.users.filter((u) => u.role === "manager").length,
            ],
          ].map(([label, value]) => (
            <div className="card stat" key={label}>
              <span>{label}</span>
              <strong>{value}</strong>
            </div>
          ))}
        </div>
      )}
      {editing && (
        <section className="card panel form-panel">
          <h2>{editing.id ? "Edit Club" : "Create New Club"}</h2>
          <form key={editing.id || "new"} onSubmit={save}>
            <Field
              name="name"
              label="Club Name"
              required
              defaultValue={editing.name}
            />
            <Field name="category" label="Category" required>
              <select
                id="category"
                name="category"
                defaultValue={editing.category || "Technology"}
              >
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </Field>
            <Field name="description" label="Description" required>
              <textarea
                id="description"
                name="description"
                required
                rows="3"
                defaultValue={editing.description}
              />
            </Field>
            <div className="actions">
              <button className="button">Save Club</button>
              <button
                className="button secondary"
                type="button"
                onClick={() => setEditing(null)}
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}
      {["dashboard", "clubs"].includes(view) && (
        <>
          <SectionTitle title="Club Management" />
          <div className="card table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Club Name</th>
                  <th>Club Manager</th>
                  <th>Members</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.clubs.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <strong>{c.name}</strong>
                      <small className="block">{c.category}</small>
                    </td>
                    <td>
                      {data.users.find((u) => u.id === c.managerId)?.name ||
                        "Not assigned"}
                    </td>
                    <td>{c.members}</td>
                    <td>
                      <button
                        className="text-button"
                        onClick={() => setEditing(c)}
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      {["dashboard", "users"].includes(view) && (
        <>
          <SectionTitle title="Users" />
          <div className="card table-wrap">
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>University Email</th>
                  <th>Assigned Role</th>
                </tr>
              </thead>
              <tbody>
                {data.users.map((u) => (
                  <tr key={u.id}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>
                      <Badge>{roles[u.role]}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      {["dashboard", "roles"].includes(view) && (
        <>
          <SectionTitle title="Assign a Club Manager" />
          <section className="card panel form-panel">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await assignManager(selectedClub, selectedUser);
                  setError("");
                } catch (err) {
                  setError(err.message);
                }
              }}
            >
              <Field name="club" label="Club">
                <select
                  id="club"
                  value={selectedClub}
                  onChange={(e) => setSelectedClub(e.target.value)}
                >
                  {data.clubs.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field name="manager" label="User" required>
                <select
                  id="manager"
                  required
                  value={selectedUser}
                  onChange={(e) => setSelectedUser(e.target.value)}
                >
                  <option value="">Select a user</option>
                  {data.users
                    .filter((u) => u.role !== "admin")
                    .map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.email})
                      </option>
                    ))}
                </select>
              </Field>
              <p className="help-text">
                The selected user becomes this club’s manager and the previous
                manager becomes a regular member. Clubs the user already manages
                stay assigned to them.
              </p>
              <button className="button">Assign Club Manager</button>
            </form>
          </section>
        </>
      )}
    </>
  );
}
