// Kshiraj Mahtani (261174170)


import { useEffect } from "react";
import "./EventCardPopup.css";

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



export default function EventCardPopup({ event, onClose }) {
  useEffect(() => {

    function handleKey(e) {
      if (e.key === "Escape") onClose();
    }

    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";


    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };

  }, [onClose]);

  if (!event) return null;
  return (

    <div className="popupbackdrop" onClick={onClose}>

      <div
        className="popupcard"
        role="dialog"
        aria-modal="true"
        aria-label={event.title}
        onClick={(e) => e.stopPropagation()}
      >

        <button className="popupclose" onClick={onClose} aria-label="Close">
          ×
        </button>


        {event.image_url && (
          <div className="popupmedia">
            <img src={event.image_url} alt="" />
          </div>
        )}


        <div className="popupbody">

          <p className="popupkicker">
            {event.category && <span>{event.category}</span>}
            {event.start_time && <span>{formatFullDate(event.start_time)}</span>}
          </p>


          <h2>{event.title}</h2>


          {event.description && (
            <p className="popupdescription">{event.description}</p>
          )}


          <dl className="popupfacts">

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

            {event.host_email && (
              <div>
                <dt>Hosted by</dt>
                <dd>{event.host_email}</dd>
              </div>
            )}
          </dl>
        </div>
      </div>
    </div>
  );
}