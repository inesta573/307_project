// Kshiraj Mahtani (261174170)


import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Header from "../components/Header";
import "./eventDetail.css";

function eventDate(value) {
  return new Date(value.replace(" ", "T"));
}


function formatFullDate(value) {
  return eventDate(value).toLocaleDateString([], {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

}


function formatTime(value) {
  return eventDate(value).toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });

}



export default function EventDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [registered, setRegistered] = useState(false);
  const [attendees, setAttendees] = useState(0);
  const [saving, setSaving] = useState(false);
  const [rsvpError, setRsvpError] = useState("");

  useEffect(() => {
    const ticket = localStorage.getItem("ticket");
    if (!ticket) {
      navigate("/login", { replace: true });
      return;
    }

    async function fetchEvent() {
      try {
        const response = await fetch("/api/event.php", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({ ticket, id }),
        });

        const data = await response.json();
        if (!response.ok || !data.success) {
          setError(data.message || "Could not load this event");
          return;
        }

        setEvent(data.event);
        setRegistered(data.registered);
        setAttendees(data.attendees);
      } catch {
        setError("Could not reach the server.");
      } finally {
        setLoading(false);
      }

    }

    fetchEvent();

  }, [id, navigate]);


  async function handleRsvp() {
    const ticket = localStorage.getItem("ticket");
    setSaving(true);
    setRsvpError("");

    try {
      const response = await fetch("/api/register.php", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          ticket,
          id,
          action: registered ? "unregister" : "register",
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        setRsvpError(data.message || "Could not update your RSVP");
        return;
      }

      setRegistered(data.registered);
      setAttendees(data.attendees);
    } catch {
      setRsvpError("Could not reach the server.");
    } finally {
      setSaving(false);
    }

  }



  return (
    <div className="detail-page">
      <Header />
      <main className="detail-main">
        <Link to="/events" className="detail-back">← Back to feed</Link>

        {loading && <p className="detail-status">Loading this event.</p>}
        {error && <p className="detail-status detail-status-error">{error}</p>}
        {!loading && !error && event && (
          <>
            <div className="detail-hero">
              {event.image_url ? (
                <img src={event.image_url} alt="" />
              ) : (
                <div className="detail-hero-fallback" />
              )}
            </div>

            <div className="detail-columns">
              <div className="detail-content">
                {event.category && (
                  <span className="detail-pill">{event.category}</span>
                )}

                <h1>{event.title}</h1>
                <p className="detail-meta">
                  {formatFullDate(event.start_time)} at {formatTime(event.start_time)}
                  {event.location && ` · ${event.location}`}
                </p>

                {event.host_email && (
                  <p className="detail-host">Hosted by <strong>{event.host_email}</strong></p>
                )}

                <h2>About this event</h2>

                <p className="detail-description">
                  {event.description || "No description yet."}
                </p>

              </div>

              <aside className="detail-side">
                <div className="detail-box detail-signup">
                  <p className="detail-count">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <circle cx="9" cy="8" r="3.2" />
                      <path d="M3.5 19v-1.2A4.3 4.3 0 0 1 7.8 13.5h2.4a4.3 4.3 0 0 1 4.3 4.3V19" />
                      <path d="M16 5.2a3.2 3.2 0 0 1 0 5.6" />
                      <path d="M17.2 13.7a4.3 4.3 0 0 1 3.3 4.1V19" />
                    </svg>
                    {attendees} attending
                  </p>

                  <button
                    type="button"
                    className={registered ? "detail-register is-going" : "detail-register"}
                    onClick={handleRsvp}
                    disabled={saving}
                  >
                    {saving ? "Saving" : registered ? "You're going" : "RSVP"}
                  </button>

                  {rsvpError && <p className="detail-rsvp-error">{rsvpError}</p>}
                </div>

                <div className="detail-box">
                  <h3>When</h3>
                  <p>{formatFullDate(event.start_time)}</p>
                  <p>{formatTime(event.start_time)}</p>
                </div>

                {event.location && (

                  <div className="detail-box">
                    <h3>Where</h3>
                    <p>{event.location}</p>
                  </div>
                )}
              </aside>
            </div>
          </>
        )}
      </main>
    </div>
  );
}