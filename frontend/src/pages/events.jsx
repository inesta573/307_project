/* Ines Taleb 261148681*/
// Finn Denton 261134745
// Kshiraj Mahtani 261174170
import { useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import Header from "../components/Header";
import "./events.css";

function eventDate(date) {
  return new Date(date.replace(" ", "T"));
}

function formatKickerDate(date) {
  return eventDate(date).toLocaleDateString([], {
    month: "short",
    day: "numeric",
  });
}

function formatTime(date) {
  return eventDate(date).toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
}

function isSameDay(date, day) {
  const eventDay = eventDate(date);
  return eventDay.getFullYear() === day.getFullYear()
    && eventDay.getMonth() === day.getMonth()
    && eventDay.getDate() === day.getDate();
}

function EventArrow() {
  return (
    <svg className="event-arrow" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M2.5 8h11M9 3.5 13.5 8 9 12.5" />
    </svg>
  );
}

export function EventCard({ event }) {
  const navigate = useNavigate();
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = event.image_url && !imageFailed;

  function openEvent() {
    navigate(`/events/${event.id}`);
  }

  return (
    <article
      className="event-card"
      role="button"
      tabIndex={0}
      onClick={openEvent}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openEvent();
        }
      }}
    >
      <div className="event-media">
        {showImage ? (
          <img
            src={event.image_url}
            alt=""
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="event-media-fallback" />
        )}
      </div>

      <div className="event-body">
        <p className="event-kicker">
          {event.start_time && <span>{formatKickerDate(event.start_time)}</span>}
          {event.category && <span>{event.category}</span>}
        </p>
        <div className="event-title-row">
          <h3>{event.title}</h3>
          <EventArrow />
        </div>
        {event.description && <p className="event-description">{event.description}</p>}
        <dl className="event-facts">
          {event.location && (
            <div>
              <dt>Location</dt>
              <dd>{event.location}</dd>
            </div>
          )}
          {event.start_time && (
            <div>
              <dt>Time</dt>
              <dd>{formatTime(event.start_time)}</dd>
            </div>
          )}
        </dl>
      </div>
    </article>
  );
}

function EventCarousel({ title, events }) {
  const scrollerRef = useRef(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  function updateArrows() {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    setCanPrev(scroller.scrollLeft > 4);
    setCanNext(scroller.scrollLeft + scroller.clientWidth < scroller.scrollWidth - 4);
  }

  useEffect(() => {
    updateArrows();
    const scroller = scrollerRef.current;
    if (!scroller) return;

    scroller.addEventListener("scroll", updateArrows, { passive: true });
    const observer = new ResizeObserver(updateArrows);
    observer.observe(scroller);

    return () => {
      scroller.removeEventListener("scroll", updateArrows);
      observer.disconnect();
    };
  }, [events]);

  function scrollByCard(direction) {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const card = scroller.querySelector(".event-card");
    const distance = card
      ? card.getBoundingClientRect().width + 28
      : scroller.clientWidth * 0.8;
    scroller.scrollBy({ left: direction * distance, behavior: "smooth" });
  }

  return (
    <section className="event-category">
      <div className="event-category-head">
        <h2>{title}</h2>
        <div className="event-category-nav">
          <button
            type="button"
            aria-label={`Previous ${title} events`}
            onClick={() => scrollByCard(-1)}
            disabled={!canPrev}
          >
            <EventArrow />
          </button>
          <button
            type="button"
            aria-label={`Next ${title} events`}
            onClick={() => scrollByCard(1)}
            disabled={!canNext}
          >
            <EventArrow />
          </button>
        </div>
      </div>

      <div className="event-carousel" ref={scrollerRef}>
        {events.map((event) => (
          <EventCard key={event.id} event={event} />
        ))}
      </div>
    </section>
    );
}

function Events() {
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("All");
  const [today] = useState(() => new Date());

  useEffect(() => {
    const ticket = localStorage.getItem("ticket");

    if (!ticket) {
      navigate("/login", { replace: true });
      return;
    }

    async function fetchEvents() {
      try {
        const response = await fetch("/api/events.php");
        const body = await response.json();
        if (!response.ok || !Array.isArray(body.events)) {
          setError(body.message || "Could not retrieve events");
          return;
        }
        setEvents(body.events);
      } catch (fetchError) {
        setError(fetchError.message || "Could not retrieve events");
      } finally {
        setLoading(false);
      }
    }

  fetchEvents();
  }, [navigate]);

  const todayEvents = events.filter((event) => isSameDay(event.start_time, today));
  const highlightTitle = todayEvents.length > 0 ? "Today" : "Upcoming";
  const highlightEvents = todayEvents.length > 0 ? todayEvents : events.slice(0, 6);

  const groupedEvents = events.reduce((groups, event) => {
    if (!groups[event.category]) {
      groups[event.category] = [];
    }

    groups[event.category].push(event);
    return groups;
  }, {});

  const preferredFilters = ["Sports", "Clubs", "Study", "Music", "Arts", "Food"];
  const filterNames = [
    "All",
    ...preferredFilters.filter((name) => groupedEvents[name]),
    ...Object.keys(groupedEvents).filter((name) => !preferredFilters.includes(name)),
  ];
  const visibleGroups = filter === "All"
    ? groupedEvents
    : Object.fromEntries(
        Object.entries(groupedEvents).filter(([category]) => category === filter),
      );

  return (
    <div className="events-page">
        <Header />

        <main className="events-main">
        <p className="events-label">Montréal / Campus life</p>
        <h1>What's happening on campus.</h1>
        <p className="events-intro">Your guide to life beyond the lecture hall.</p>

        {!loading && !error && events.length > 0 && (
          <div className="event-filters" role="tablist" aria-label="Event categories">
            {filterNames.map((name) => (
              <button
                key={name}
                type="button"
                role="tab"
                className={filter === name ? "event-filter is-selected" : "event-filter"}
                aria-selected={filter === name}
                onClick={() => setFilter(name)}
              >
                {name}
              </button>
            ))}
          </div>
        )}

        {loading && <p className="events-status">Events are loading.</p>}
        {error && <p className="events-status events-status-error">{error}</p>}
        {!loading && !error && events.length === 0 && (
          <p className="events-status">There are no upcoming events.</p>
        )}

        {!loading && !error && filter === "All" && highlightEvents.length > 0 && (
          <EventCarousel title={highlightTitle} events={highlightEvents} />
        )}

        {!loading && !error && Object.entries(visibleGroups).map(
          ([category, categoryEvents]) => (
            <EventCarousel key={category} title={category} events={categoryEvents} />
          )
        )}
      </main>
    </div>
  );
}

export default Events;