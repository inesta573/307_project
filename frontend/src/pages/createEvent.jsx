// Kshiraj Mahtani (261174170)


import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header";
import "./createEvent.css";

const categories = ["Sports", "Clubs", "Study", "Music", "Arts", "Food"];


export default function CreateEvent() {
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [startTime, setStartTime] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  useEffect(() => {
    if (!localStorage.getItem("ticket")) {
      navigate("/login", { replace: true });
    }
  }, [navigate]);


  return (
    <div className="create-page">
      <Header />
      <main className="create-main">
        <p className="create-label">Montréal / Campus life</p>
        <h1>Create an event.</h1>
        <p className="create-intro">Tell the rest of campus what you are putting on.</p>

        <form className="create-form">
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
            <label htmlFor="image">Image</label>
            <input
              id="image"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="/images/open-mic.jpg"
              maxLength={500}
            />
            <p className="create-hint">Path to an image in the repo, or a full https:// link.</p>
          </div>

          <div className="create-actions">
            <button type="submit" className="create-submit">Create event</button>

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