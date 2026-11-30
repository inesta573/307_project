// Kshiraj Mahtani (261174170)


import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header";
import "./createEvent.css";

const categories = ["Sports", "Clubs", "Study", "Music", "Arts", "Food"];


export default function CreateEvent() {
  const navigate = useNavigate();
  const fileInput = useRef(null);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [startTime, setStartTime] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [dragging, setDragging] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!localStorage.getItem("ticket")) {
      navigate("/login", { replace: true });
    }
  }, [navigate]);


  function readImage(file) {
    if (!file) {
      return;
    }
    if (!file.type.startsWith("image/")) {
      setError("Choose an image file");
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      const maxWidth = 800;
      const scale = Math.min(1, maxWidth / image.width);
      const width = Math.round(image.width * scale);
      const height = Math.round(image.height * scale);

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      canvas.getContext("2d").drawImage(image, 0, 0, width, height);

      URL.revokeObjectURL(objectUrl);
      setImageUrl(canvas.toDataURL("image/jpeg", 0.7));
      setError("");
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      setError("Could not read that image");
    };

    image.src = objectUrl;
  }


  async function handleSubmit(e) {
    e.preventDefault();
    const ticket = localStorage.getItem("ticket");
    setSaving(true);
    setError("");

    try {
      const response = await fetch("/api/create_event.php", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          ticket,
          title,
          category,
          start_time: startTime,
          location,
          description,
          image_url: imageUrl,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        setError(data.message || "Could not create the event");
        return;
      }

      navigate(`/events/${data.id}`);
    } catch {
      setError("Could not reach the server.");
    } finally {
      setSaving(false);
    }

  }


  return (
    <div className="create-page">
      <Header />
      <main className="create-main">
        <p className="create-label">Montréal / Campus life</p>
        <h1>Create an event.</h1>
        <p className="create-intro">Tell the rest of campus what you are putting on.</p>

        <form className="create-form" onSubmit={handleSubmit}>
          <div className="create-field">
            <label htmlFor="title">Title</label>
            <input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Open Mic Night"
              maxLength={255}
              required
            />
          </div>

          <div className="create-row">
            <div className="create-field">
              <label htmlFor="category">Category</label>
              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
              >
                <option value="">Choose one</option>
                {categories.map((name) => (
                  <option key={name} value={name}>{name}</option>
                ))}
              </select>
            </div>

            <div className="create-field">
              <label htmlFor="start">Date and time</label>
              <input
                id="start"
                type="datetime-local"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="create-field">
            <label htmlFor="location">Location</label>
            <input
              id="location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Student Union Building"
              maxLength={255}
              required
            />
          </div>

          <div className="create-field">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="A sentence or two about what is happening."
              required
            />
          </div>

          <div className="create-field">
            <label>Image</label>

            {imageUrl ? (
              <div className="create-preview">
                <img src={imageUrl} alt="" />
                <button
                  type="button"
                  className="create-remove"
                  onClick={() => setImageUrl("")}
                >
                  Remove image
                </button>
              </div>
            ) : (
              <div
                className={dragging ? "create-drop is-dragging" : "create-drop"}
                onClick={() => fileInput.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  readImage(e.dataTransfer.files?.[0]);
                }}
              >
                <p>Drag an image here, or click to choose one</p>
                <span>Optional. Resized automatically before upload.</span>
              </div>
            )}

            <input
              ref={fileInput}
              className="create-file"
              type="file"
              accept="image/*"
              onChange={(e) => {
                readImage(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </div>

          {error && <p className="create-error">{error}</p>}

          <div className="create-actions">
            <button type="submit" className="create-submit" disabled={saving}>
              {saving ? "Creating" : "Create event"}
            </button>

            <button
              type="button"
              className="create-cancel"
              onClick={() => navigate("/events")}
            >
              Cancel
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}