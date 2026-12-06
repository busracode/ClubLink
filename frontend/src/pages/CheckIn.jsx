import React, { useCallback, useEffect, useRef, useState } from "react";
import { Camera, CameraOff, CheckCircle2, XCircle } from "lucide-react";
import { useCampus } from "../store";
import { registeredFor, resolveCheckInCode } from "../domain";
import { PageHeading, SectionTitle, Field, Alert, Badge, Empty, dateLabel } from "../components";

const SCAN_INTERVAL_MS = 250;
const REPEAT_IGNORE_MS = 3000;

// Camera scanner: native BarcodeDetector where available (Chrome, Edge, Android),
// otherwise jsQR, loaded only when needed (Safari, Firefox).
function useQrScanner(onCode) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const timerRef = useRef(null);
  const onCodeRef = useRef(onCode);
  const [active, setActive] = useState(false);
  const [error, setError] = useState("");
  onCodeRef.current = onCode;

  const stop = useCallback(() => {
    clearTimeout(timerRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setActive(false);
  }, []);

  useEffect(() => stop, [stop]);

  async function start() {
    setError("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("This browser cannot open the camera. Type the ticket code instead.");
      return;
    }
    let decode;
    try {
      let detector = null;
      if ("BarcodeDetector" in window) {
        const formats = await window.BarcodeDetector.getSupportedFormats?.().catch(() => []);
        if (!formats || formats.includes("qr_code"))
          detector = new window.BarcodeDetector({ formats: ["qr_code"] });
      }
      if (detector) {
        decode = async (video) => (await detector.detect(video))[0]?.rawValue;
      } else {
        const jsQR = (await import("jsqr")).default;
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        decode = async (video) => {
          const w = video.videoWidth;
          const h = video.videoHeight;
          if (!w || !h) return undefined;
          canvas.width = w;
          canvas.height = h;
          ctx.drawImage(video, 0, 0, w, h);
          return jsQR(ctx.getImageData(0, 0, w, h).data, w, h, {
            inversionAttempts: "dontInvert",
          })?.data;
        };
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      streamRef.current = stream;
      const video = videoRef.current;
      video.srcObject = stream;
      await video.play();
      setActive(true);
      const tick = async () => {
        if (!streamRef.current) return;
        try {
          if (video.readyState >= 2) {
            const value = await decode(video);
            if (value) await onCodeRef.current(value);
          }
        } catch {
          // A frame that cannot be decoded is simply skipped.
        }
        if (streamRef.current) timerRef.current = setTimeout(tick, SCAN_INTERVAL_MS);
      };
      tick();
    } catch (err) {
      stop();
      setError(
        err?.name === "NotAllowedError"
          ? "Camera access was denied. Allow it in the browser or type the ticket code."
          : `The camera could not be started (${err?.message || err}). Type the ticket code instead.`,
      );
    }
  }

  return { videoRef, active, error, start, stop };
}

export function CheckIn() {
  const { data, user, checkIn, completeEvent, cancelEvent } = useCampus();
  const events = data.events.filter((e) => e.clubId === user.clubId && e.status === "PUBLISHED");
  const requested = new URLSearchParams(window.location.search).get("event");
  const [eventId, setEventId] = useState(
    events.find((e) => e.id === requested)?.id || events[0]?.id || "",
  );
  const event = events.find((e) => e.id === eventId);
  const [code, setCode] = useState("");
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const lastScan = useRef({ value: "", at: 0 });

  const nameOf = (userId) => data.users.find((u) => u.id === userId)?.name || "Participant";

  async function submit(raw, source) {
    if (!event || busyRef.current) return;
    const resolved = resolveCheckInCode(data, event.id, raw);
    const label = String(raw).trim();
    let entry;
    if (resolved.error) {
      entry = { ok: false, message: resolved.error };
    } else {
      busyRef.current = true;
      setBusy(true);
      try {
        const ticket = await checkIn(event.id, resolved.token);
        const reg = data.registrations.find((r) => r.id === String(ticket.id));
        entry = {
          ok: true,
          message: `${nameOf(String(ticket.user_id))} checked in.`,
          number: reg?.number,
        };
        setCode("");
      } catch (err) {
        entry = {
          ok: false,
          message: err.message,
          number: resolved.registration?.number,
        };
      } finally {
        busyRef.current = false;
        setBusy(false);
      }
    }
    entry = { ...entry, code: label, source, at: new Date(), id: Date.now() + Math.random() };
    setResult(entry);
    setHistory((h) => [entry, ...h].slice(0, 8));
  }

  const scanner = useQrScanner(async (value) => {
    const now = Date.now();
    if (value === lastScan.current.value && now - lastScan.current.at < REPEAT_IGNORE_MS) return;
    lastScan.current = { value, at: now };
    await submit(value, "camera");
  });

  function select(id) {
    setEventId(id);
    setResult(null);
    setError("");
  }

  async function finish(kind) {
    const question =
      kind === "complete"
        ? `Complete "${event.title}"? Participants who have not checked in will be marked absent. This cannot be undone.`
        : `Cancel "${event.title}"? All registrations will be cancelled and participants notified. This cannot be undone.`;
    if (!window.confirm(question)) return;
    try {
      scanner.stop();
      if (kind === "complete") await completeEvent(event.id);
      else await cancelEvent(event.id);
      setError("");
      setResult(null);
      setEventId(events.find((e) => e.id !== event.id)?.id || "");
    } catch (err) {
      setError(err.message);
    }
  }

  if (!events.length)
    return (
      <>
        <PageHeading title="QR Check-in" subtitle="Check participants in at the entrance." />
        <Empty title="No published events">
          Publish an event to start checking participants in.
        </Empty>
      </>
    );

  const rows = registeredFor(data, eventId);
  const checkedIn = rows
    .filter((r) => r.ticketStatus === "CHECKED_IN")
    .sort((a, b) => String(b.checkedInAt).localeCompare(String(a.checkedInAt)));

  return (
    <>
      <PageHeading
        title="QR Check-in"
        subtitle="Scan a ticket QR code or type the ticket code or registration number."
      />
      <Field name="checkin-event" label="Select Event">
        <select
          id="checkin-event"
          value={eventId}
          onChange={(e) => select(e.target.value)}
        >
          {events.map((e) => (
            <option key={e.id} value={e.id}>
              {e.title} · {dateLabel(e.date)} {e.start}
            </option>
          ))}
        </select>
      </Field>
      <Alert>{error}</Alert>
      {event && (
        <>
          <div className="attendance-summary">
            <Badge>{`${checkedIn.length} / ${rows.length} checked in`}</Badge>
            <span>
              {dateLabel(event.date)} · {event.start}–{event.end} · {event.location}
            </span>
          </div>
          <div className="checkin-grid">
            <section className="card panel">
              <h2>Scan ticket</h2>
              <div className={`scanner ${scanner.active ? "active" : ""}`}>
                <video ref={scanner.videoRef} muted playsInline aria-label="Camera preview" />
                {!scanner.active && <p>Camera is off.</p>}
              </div>
              <Alert>{scanner.error}</Alert>
              <button
                className={`button ${scanner.active ? "secondary" : ""}`}
                type="button"
                onClick={scanner.active ? scanner.stop : scanner.start}
              >
                {scanner.active ? <CameraOff size={18} /> : <Camera size={18} />}
                {scanner.active ? "Stop Camera" : "Start Camera"}
              </button>
              <form
                className="checkin-manual"
                onSubmit={(e) => {
                  e.preventDefault();
                  submit(code, "manual");
                }}
              >
                <Field
                  name="checkin-code"
                  label="Ticket code or registration number"
                  placeholder="e.g. REG-2026-000012"
                  value={code}
                  autoComplete="off"
                  onChange={(e) => setCode(e.target.value)}
                />
                <button className="button" disabled={busy || !code.trim()}>
                  {busy ? "Checking…" : "Check In"}
                </button>
              </form>
            </section>
            <section className="card panel">
              <h2>Result</h2>
              {result ? (
                <div className={`checkin-result ${result.ok ? "ok" : "fail"}`} role="status">
                  {result.ok ? <CheckCircle2 size={28} /> : <XCircle size={28} />}
                  <div>
                    <strong>{result.message}</strong>
                    <small className="block">{result.number || result.code}</small>
                  </div>
                </div>
              ) : (
                <p>Scan a ticket or enter a code to see the result here.</p>
              )}
              {history.length > 0 && (
                <>
                  <h3>Recent scans</h3>
                  <ul className="checkin-history">
                    {history.map((h) => (
                      <li key={h.id} className={h.ok ? "ok" : "fail"}>
                        <span>{h.at.toLocaleTimeString()}</span>
                        <span>{h.number || h.code}</span>
                        <span>{h.message}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </section>
          </div>
          <SectionTitle title="Checked-in participants" />
          {checkedIn.length ? (
            <div className="card table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Participant</th>
                    <th>Registration Number</th>
                    <th>Checked in</th>
                  </tr>
                </thead>
                <tbody>
                  {checkedIn.map((r) => (
                    <tr key={r.id}>
                      <td>{nameOf(r.userId)}</td>
                      <td>
                        <code>{r.number}</code>
                      </td>
                      <td>
                        {r.checkedInAt ? new Date(r.checkedInAt).toLocaleTimeString() : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <Empty title="Nobody has checked in yet" />
          )}
          <section className="card panel checkin-close">
            <h2>Close the event</h2>
            <p>
              Complete the event when it is over: participants who did not check in are marked
              absent. Cancel it if it will not take place.
            </p>
            <div className="actions">
              <button className="button" type="button" onClick={() => finish("complete")}>
                Complete Event
              </button>
              <button
                className="button danger-outline"
                type="button"
                onClick={() => finish("cancel")}
              >
                Cancel Event
              </button>
            </div>
          </section>
        </>
      )}
    </>
  );
}
