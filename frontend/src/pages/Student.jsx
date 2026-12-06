import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Users,
  CalendarDays,
  ClipboardList,
  CheckSquare,
  MapPin,
  CheckCircle2,
  Code2,
} from "lucide-react";
import { useCampus } from "../store";
import { categories } from "../data";
import { registrationIssue, registeredFor, cancellationIssue } from "../domain";
import {
  PageHeading,
  SectionTitle,
  EventCard,
  ClubCard,
  Badge,
  Empty,
  Field,
  Alert,
  Photo,
  dateLabel,
} from "../components";
export function Dashboard() {
  const { data, user } = useCampus();
  const counts = [
    [Users, "Available Clubs", data.clubs.length, "Active organizations"],
    [
      CalendarDays,
      "Upcoming Events",
      data.events.filter((e) => new Date(`${e.date}T${e.start}`) > new Date())
        .length,
      "On your campus",
    ],
    [
      CheckSquare,
      "My Registered Events",
      data.registrations.filter(
        (r) => r.userId === user.id && r.status === "Confirmed",
      ).length,
      "Confirmed registrations",
    ],
    [
      ClipboardList,
      "Pending Applications",
      data.applications.filter(
        (a) => a.userId === user.id && a.status === "Pending",
      ).length,
      "Under club review",
    ],
  ];
  return (
    <>
      <PageHeading
        title={`Welcome back, ${user.name.split(" ")[0]}!`}
        subtitle="Discover clubs and events happening at your university."
      >
        <Link className="button" to="/clubs">
          <Users size={18} />
          Explore Clubs
        </Link>
      </PageHeading>
      <div className="stats-grid">
        {counts.map(([Icon, label, count, caption]) => (
          <div className="stat card" key={label}>
            <span className="stat-icon">
              <Icon size={22} />
            </span>
            <span>{label}</span>
            <strong>{count}</strong>
            <small>{caption}</small>
          </div>
        ))}
      </div>
      <SectionTitle
        title="Featured Events"
        to="/events"
        action="View all events"
      />
      <div className="card-grid">
        {data.events
          .filter((e) => e.featured)
          .map((e) => (
            <EventCard key={e.id} event={e} />
          ))}
      </div>
      <SectionTitle title="Popular Clubs" to="/clubs" action="Browse all" />
      <div className="popular-grid">
        {data.clubs.slice(0, 4).map((c) => (
          <article className="card popular-club" key={c.id}>
            <div className="row between">
              <span className="stat-icon">
                <Code2 size={22} />
              </span>
              <small>{c.members} members</small>
            </div>
            <h3>{c.name}</h3>
            <p>{c.description}</p>
            <Link className="text-link" to={`/clubs/${c.id}`}>
              Explore Club
            </Link>
          </article>
        ))}
      </div>
    </>
  );
}
export function Browse({ type }) {
  const { data } = useCampus();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("default");
  const [date, setDate] = useState("all");
  const clubs = type === "clubs";
  let rows = [...(clubs ? data.clubs : data.events)].filter(
    (x) =>
      `${x.name || x.title} ${x.description}`
        .toLowerCase()
        .includes(query.toLowerCase()) &&
      (category === "All" || x.category === category),
  );
  if (!clubs && date !== "all") {
    const now = new Date();
    const until = new Date(now);
    until.setDate(now.getDate() + (date === "week" ? 7 : 30));
    rows = rows.filter(
      (e) =>
        new Date(`${e.date}T${e.start}`) >= now &&
        new Date(`${e.date}T${e.start}`) <= until,
    );
  }
  rows.sort((a, b) =>
    sort === "az"
      ? (a.name || a.title).localeCompare(b.name || b.title)
      : clubs
        ? b.members - a.members
        : new Date(`${a.date}T${a.start}`) - new Date(`${b.date}T${b.start}`),
  );
  return (
    <>
      <PageHeading
        title={clubs ? "Explore Clubs" : "Events"}
        subtitle={
          clubs
            ? "Discover communities and find your interests."
            : "Browse upcoming campus workshops, summits, and social gatherings."
        }
      />
      <div className="filter-bar">
        <input
          aria-label={clubs ? "Search clubs" : "Search events"}
          type="search"
          placeholder={
            clubs ? "Search clubs by name or interest…" : "Search events…"
          }
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {!clubs && (
          <select
            aria-label="Filter by date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          >
            <option value="all">All Dates</option>
            <option value="week">Next 7 Days</option>
            <option value="month">Next 30 Days</option>
          </select>
        )}
        <select
          aria-label="Sort results"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="default">{clubs ? "Most Popular" : "Upcoming"}</option>
          <option value="az">A–Z</option>
        </select>
      </div>
      <div className="chips" aria-label="Filter by category">
        {["All", ...categories].map((c) => (
          <button
            key={c}
            aria-pressed={category === c}
            className={category === c ? "active" : ""}
            onClick={() => setCategory(c)}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="results-summary">
        {rows.length} {clubs ? "clubs" : "events"} to explore
      </div>
      {rows.length ? (
        <div className="card-grid">
          {rows.map((x) =>
            clubs ? (
              <ClubCard key={x.id} club={x} />
            ) : (
              <EventCard key={x.id} event={x} />
            ),
          )}
        </div>
      ) : (
        <Empty title={`No matching ${type} found`}>
          Try adjusting your search or selecting a different category.
        </Empty>
      )}
    </>
  );
}
export function ClubDetails() {
  const { id } = useParams();
  const { data, user, apply } = useCampus();
  const [error, setError] = useState("");
  const club = data.clubs.find((c) => c.id === id);
  const application = data.applications.find(
    (a) => a.userId === user.id && a.clubId === id && a.status !== "Rejected",
  );
  if (!club) return <Empty title="Club not found" />;
  async function submit(e) {
    e.preventDefault();
    try {
      await apply(id, Object.fromEntries(new FormData(e.currentTarget)));
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }
  return (
    <>
      <Link className="back-link" to="/clubs">
        Back to Explore Clubs
      </Link>
      <Photo className="detail-cover" src={club.image} alt={club.name} />
      <PageHeading
        title={club.name}
        subtitle={`${club.category} · ${club.members} members`}
        leading={
          club.logo && (
            <img
              className="club-logo"
              src={club.logo}
              alt={`${club.name} emblem logo`}
            />
          )
        }
      >
        <Badge>{club.category}</Badge>
      </PageHeading>
      <div className="detail-grid">
        <div>
          <section className="card panel">
            <h2>About & Mission</h2>
            <p>{club.description}</p>
            <h3>Our Mission</h3>
            <p>
              Bring students together through practical activities, shared
              interests and an inclusive campus community.
            </p>
            <h3>Activities & Interests</h3>
            <div className="interest-grid">
              {[
                "Student-led workshops",
                "Collaborative projects",
                "Campus gatherings",
                "Peer learning",
              ].map((x) => (
                <div key={x}>
                  <CheckCircle2 size={20} />
                  {x}
                </div>
              ))}
            </div>
          </section>
          <SectionTitle title="Upcoming Club Events" />
          {data.events
            .filter((e) => e.clubId === id)
            .map((e) => (
              <Link
                className="card event-row"
                key={e.id}
                to={`/events/${e.id}`}
              >
                <CalendarDays />
                <div>
                  <strong>{e.title}</strong>
                  <p>
                    {dateLabel(e.date)} · {e.start} · {e.location}
                  </p>
                </div>
              </Link>
            ))}
        </div>
        <section className="card panel">
          <h2>Membership Application</h2>
          <p>Submit a request to join {club.name}.</p>
          {application ? (
            <div className="status-block">
              <Badge>{application.status}</Badge>
              <p>Your application is {application.status.toLowerCase()}.</p>
              <Link to="/applications">View My Applications</Link>
            </div>
          ) : (
            <form onSubmit={submit}>
              <Alert>{error}</Alert>
              <Field name="interest" label="Primary Interest Area" required>
                <select id="interest" name="interest" required defaultValue="">
                  <option value="" disabled>
                    Select your interest
                  </option>
                  <option>Workshops & Learning</option>
                  <option>Community Projects</option>
                  <option>Events & Activities</option>
                  <option>Other</option>
                </select>
              </Field>
              <Field name="introduction" label="Short Introduction">
                <textarea
                  id="introduction"
                  name="introduction"
                  rows="4"
                  placeholder="Tell the club a little about yourself…"
                />
              </Field>
              <button className="button full">Submit Request</button>
            </form>
          )}
        </section>
      </div>
    </>
  );
}
export function EventDetails() {
  const { id } = useParams();
  const { data, user, register } = useCampus();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const event = data.events.find((e) => e.id === id);
  if (!event) return <Empty title="Event not found" />;
  const club = data.clubs.find((c) => c.id === event.clubId);
  const rows = registeredFor(data, id);
  const mine = rows.find((r) => r.userId === user.id);
  const issue = registrationIssue(data, user, event);
  const taken = event.taken ?? rows.length;
  async function join() {
    setBusy(true);
    try {
      navigate(`/confirmation/${await register(id)}`);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Link className="back-link" to="/events">
        Back to Events
      </Link>
      <Photo className="detail-cover" src={event.image} alt={event.title} />
      <PageHeading
        title={event.title}
        subtitle={`${dateLabel(event.date)} · ${event.start}–${event.end}`}
      >
        <Badge>{event.category}</Badge>
      </PageHeading>
      <p className="meta">
        <MapPin size={19} />
        {event.location}
      </p>
      <div className="detail-grid">
        <section className="card panel">
          <h2>About This Event</h2>
          <p className="preserve-lines">{event.description}</p>
          <h3>Event Schedule</h3>
          <div className="schedule-line">
            <CalendarDays />
            <div>
              <strong>{dateLabel(event.date)}</strong>
              <p>
                {event.start}–{event.end}
              </p>
            </div>
          </div>
          <p>
            Meet your campus community and take part in an event organized by{" "}
            {club?.name}.
          </p>
        </section>
        <div>
          <section className="card panel">
            <h2>Registration & Seats</h2>
            <strong className="seat-count">
              {Math.max(0, event.capacity - taken)} seats available
            </strong>
            <progress max={event.capacity} value={taken} />
            <p>
              Capacity: {event.capacity} ({taken} filled)
            </p>
            <p>Open to all signed-in students. No club membership required.</p>
            <Alert>{error}</Alert>
            {mine ? (
              <>
                <Badge>Confirmed</Badge>
                <p>Your seat has been reserved.</p>
                <Link className="button full" to={`/confirmation/${mine.id}`}>
                  Open Confirmation
                </Link>
              </>
            ) : (
              <>
                <button
                  className="button full"
                  disabled={!!issue || busy}
                  onClick={join}
                >
                  Register for Event
                </button>
                {issue && <p className="help-text">{issue}</p>}
              </>
            )}
          </section>
          <section className="card panel organizer">
            <h3>Organizing Club</h3>
            <div className="organizer-club">
              {club?.logo && (
                <img
                  className="club-logo small"
                  src={club.logo}
                  alt={`${club.name} logo`}
                />
              )}
              <p>{club?.name}</p>
            </div>
            <Link to={`/clubs/${event.clubId}`}>View Club Profile</Link>
          </section>
        </div>
      </div>
    </>
  );
}
export function Applications() {
  const { data, user } = useCampus();
  const [filter, setFilter] = useState("All");
  const rows = data.applications.filter(
    (a) => a.userId === user.id && (filter === "All" || a.status === filter),
  );
  return (
    <>
      <PageHeading
        title="My Applications"
        subtitle="Keep track of your club membership requests."
      />
      <div className="chips">
        {["All", "Pending", "Approved", "Rejected"].map((s) => (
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
        <div className="card table-wrap">
          <table>
            <thead>
              <tr>
                <th>Club</th>
                <th>Interest</th>
                <th>Applied</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((a) => (
                <tr key={a.id}>
                  <td>
                    <Link to={`/clubs/${a.clubId}`}>
                      {data.clubs.find((c) => c.id === a.clubId)?.name}
                    </Link>
                  </td>
                  <td>{a.interest}</td>
                  <td>{dateLabel(a.date)}</td>
                  <td>
                    <Badge>{a.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty title="No applications to show">
          <Link to="/clubs">Explore clubs to find your community.</Link>
        </Empty>
      )}
    </>
  );
}
export function Registrations({ confirmation = false }) {
  const { id } = useParams();
  const { data, user, cancel } = useCampus();
  const [error, setError] = useState("");
  const [confirmId, setConfirmId] = useState("");
  const rows = data.registrations.filter(
    (r) => r.userId === user.id && (!confirmation || r.id === id),
  );
  return (
    <>
      <PageHeading
        title={confirmation ? "Registration Confirmation" : "My Registrations"}
        subtitle="Your campus events, all in one place."
      />
      <Alert>{error}</Alert>
      {rows.length ? (
        rows.map((r) => {
          const e = data.events.find((e) => e.id === r.eventId);
          if (!e) return null;
          const issue = cancellationIssue(user, r, e);
          return (
            <section className="card registration-card" key={r.id}>
              <div className="confirmation-icon">
                <CheckCircle2 size={30} />
              </div>
              <Badge>{r.status}</Badge>
              <h2>{e.title}</h2>
              <p>
                {dateLabel(e.date)} · {e.start}–{e.end}
              </p>
              <p>{e.location}</p>
              <div className="registration-number">
                <small>Registration Number</small>
                <strong>{r.number || r.id}</strong>
              </div>
              {r.status === "Confirmed" && <TicketQr ticketId={r.id} />}
              <p>Attendee: {user.name}</p>
              <div className="actions">
                <Link className="button secondary" to={`/events/${e.id}`}>
                  View Event
                </Link>
                {r.status === "Confirmed" && (
                  <button
                    className="button danger-outline"
                    disabled={!!issue}
                    onClick={() => setConfirmId(r.id)}
                  >
                    Cancel Registration
                  </button>
                )}
              </div>
              {issue && r.status === "Confirmed" && <p>{issue}</p>}
              {confirmId === r.id && (
                <div className="inline-confirm" role="alert">
                  <p>
                    Cancel your registration? Your seat will become available to
                    another student.
                  </p>
                  <div className="actions">
                    <button
                      className="button danger"
                      onClick={async () => {
                        try {
                          await cancel(r.id);
                          setConfirmId("");
                          setError("");
                        } catch (e) {
                          setError(e.message);
                        }
                      }}
                    >
                      Yes, Cancel Registration
                    </button>
                    <button
                      className="button secondary"
                      onClick={() => setConfirmId("")}
                    >
                      Keep Registration
                    </button>
                  </div>
                </div>
              )}
            </section>
          );
        })
      ) : (
        <Empty title="No registrations found">
          <Link to="/events">Browse upcoming events.</Link>
        </Empty>
      )}
    </>
  );
}
function TicketQr({ ticketId }) {
  const { ticketQr } = useCampus();
  const [src, setSrc] = useState("");
  useEffect(() => {
    let url = "";
    let active = true;
    ticketQr(ticketId)
      .then((u) => {
        url = u;
        if (active) setSrc(u);
      })
      .catch(() => {});
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [ticketId]);
  return src ? (
    <div className="ticket-qr">
      <img src={src} alt="Ticket QR code for event check-in" width="160" height="160" />
      <small>Show this QR code at the entrance for check-in.</small>
    </div>
  ) : null;
}
export function Profile() {
  const { user, saveProfile } = useCampus();
  const [error, setError] = useState("");
  return (
    <>
      <PageHeading
        title="My Profile"
        subtitle="Your university profile and personal details."
      />
      <section className="card panel form-panel">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              await saveProfile(Object.fromEntries(new FormData(e.currentTarget)));
              setError("");
            } catch (err) {
              setError(err.message);
            }
          }}
        >
          <Alert>{error}</Alert>
          <Field
            name="name"
            label="Full Name"
            required
            defaultValue={user.name}
          />
          <Field
            name="email"
            label="University Email"
            type="email"
            value={user.email}
            disabled
          />
          <div className="form-grid">
            <Field
              name="department"
              label="Department"
              defaultValue={user.department}
            />
            <Field
              name="year"
              label="Year of Study"
              defaultValue={user.year}
              type="number"
              min="1"
              max="8"
            />
          </div>
          <Field name="bio" label="About Me">
            <textarea id="bio" name="bio" rows="4" defaultValue={user.bio} />
          </Field>
          <button className="button">Save Changes</button>
        </form>
      </section>
    </>
  );
}
