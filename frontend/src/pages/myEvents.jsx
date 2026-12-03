import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header";
import { EventCard } from "./events";
import "./events.css";
import "./myEvents.css";

const tabs = [
  { key: "upcoming", label: "Upcoming", empty: "You have not registered for any upcoming events." },
  { key: "attended", label: "Attended", empty: "Events you have attended will show up here." },
  { key: "hosted", label: "Hosted by me", empty: "Create an event and connect with people!" }
];

function eventDate(date) {
  return new Date(date.replace(" ", "T"));
}

export default function MyEvents() {
  const navigate = useNavigate();

  const [registered, setRegistered] = useState([]);
  const [hosted, setHosted] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("upcoming");

  useEffect(() => {
    const ticket = localStorage.getItem("ticket");

    if (!ticket) {
      navigate("/login", { replace: true });
      return;
    }

    async function fetchMyEvents() {
      try {
        const response = await fetch("/api/my_events.php", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({ ticket })
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          setError(result.message || "Could not retrieve your events");
          return;
        }

        setRegistered(result.registered || []);
        setHosted(result.hosted || []);
      } catch (err) {
        console.error("my_events failed:", err);
        setError("Could not reach the server.");
      } finally {
        setLoading(false);
      }
    }

    fetchMyEvents();
  }, [navigate]);

  // Registered events split into past and upcoming (resets at midnight)
  const lists = useMemo(() => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const byStart = (a, b) => eventDate(a.start_time) - eventDate(b.start_time);
    const upcoming = registered
      .filter((e) => eventDate(e.start_time) >= startOfToday)
      .sort(byStart);
    const attended = registered
      .filter((e) => eventDate(e.start_time) < startOfToday)
      .sort((a, b) => byStart(b, a));
    return { upcoming, attended, hosted };
  }, [registered, hosted]);

  const activeTab = tabs.find((t) => t.key === tab);
  const visibleEvents = lists[tab];

  return (
    <div className="events-page">
      <Header/>
      <main className="events-main">
        <p className="events-label">Montréal / Campus life</p>
        <h1>My events</h1>
        <p className="events-intro">What you are going to, what you have been to, and what you are putting on.</p>

        <div className="event-filters" role="tablist" aria-label="My events">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              className={tab === t.key ? "event-filter is-selected" : "event-filter"}
              aria-selected={tab === t.key}
              onClick={() => setTab(t.key)}
            >
              {t.label}
              {!loading && !error && <span className="my-events-count">{lists[t.key].length}</span>}
            </button>
          ))}
        </div>

        {loading && <p className="events-status">Your events are loading.</p>}
        {error && <p className="events-status events-status-error">{error}</p>}

        {!loading && !error && visibleEvents.length === 0 && (
          <div className="my-events-empty">
            <p className="events-status">{activeTab.empty}</p>
            {tab === "upcoming" && (
              <button type="button" className="my-events-action" onClick={() => navigate("/events")}>
                Browse events
              </button>
            )}
          </div>
        )}

        {!loading && !error && visibleEvents.length > 0 && (
          <div className="my-events-grid" role="tabpanel">
            {visibleEvents.map((event) => (
              <div key={event.id} className="my-events-item">
                <EventCard event={event} />
                {tab === "hosted" && (
                  <p className="my-events-attendees">
                    {Number(event.attendees)} {Number(event.attendees) === 1 ? "person" : "people"} registered
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
