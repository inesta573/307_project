import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header";
import "./profile.css";

const years = ["U0", "U1", "U2", "U3", "U4", "Masters", "PhD"];
const faculties = [
  "Arts",
  "Science",
  "Engineering",
  "Management",
  "Law",
  "Medicine and Health Sciences",
  "Education",
  "Agricultural and Environmental Sciences",
  "Music",
  "Dental Medicine",
];

const emptyProfile = {
  program: "",
  studyYear: "",
  faculty: "",
  pronouns: "",
  bio: "",
  interests: [],
  avatar: "",
};

// Sends a request to profile.php with the user's ticket and returns the parsed response
async function profileRequest(fields) {
  const response = await fetch("/api/profile.php", {
    method: "POST",
    body: new URLSearchParams({ ticket: localStorage.getItem("ticket"), ...fields }),
  });
  const data = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.message);
  }
  return data.profile;
}

function Profile() {
  const navigate = useNavigate();
  const name = localStorage.getItem("name") || "Student";
  const email = localStorage.getItem("email") || "";
  const [saved, setSaved] = useState(emptyProfile);
  const [draft, setDraft] = useState(emptyProfile);
  const [editing, setEditing] = useState(false);
  const [interestDraft, setInterestDraft] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const photoInput = useRef(null);

  useEffect(() => {
    if (!localStorage.getItem("ticket")) {
      navigate("/login", { replace: true });
      return;
    }
    profileRequest({ action: "get" })
      .then((profile) => {
        setSaved(profile);
        setDraft(profile);
      })
      .catch((err) => setError(err.message || "Could not load your profile"));
  }, [navigate]);

  function updateField(field, value) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  // Crops the chosen picture to a 256x256 square and stores it as a JPEG data URL
  function choosePhoto(event) {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) {
      return;
    }
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      const size = 256;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const scale = Math.max(size / image.width, size / image.height);
      const width = image.width * scale;
      const height = image.height * scale;
      canvas.getContext("2d").drawImage(image, (size - width) / 2, (size - height) / 2, width, height);
      URL.revokeObjectURL(url);
      updateField("avatar", canvas.toDataURL("image/jpeg", 0.85));
      setError("");
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      setError("Could not read that image");
    };
    image.src = url;
  }

  function addInterest() {
    const next = interestDraft.trim();
    if (next && !draft.interests.includes(next) && draft.interests.length < 12) {
      updateField("interests", [...draft.interests, next]);
    }
    setInterestDraft("");
  }

  function startEditing() {
    setError("");
    setNotice("");
    setEditing(true);
  }

  function cancelEditing() {
    setDraft(saved);
    setInterestDraft("");
    setError("");
    setEditing(false);
  }

  async function saveProfile(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const profile = await profileRequest({
        ...draft,
        action: "save",
        interests: JSON.stringify(draft.interests),
      });
      setSaved(profile);
      setDraft(profile);
      setEditing(false);
      setNotice("Profile saved.");
    } catch (err) {
      setError(err.message || "Could not save your profile");
    } finally {
      setSaving(false);
    }
  }

  function handleLogout() {
    localStorage.clear();
    navigate("/login", { replace: true });
  }

  const avatar = draft.avatar ? <img src={draft.avatar} alt="" /> : name.charAt(0).toUpperCase();
  const headline = [draft.studyYear, draft.program, draft.faculty].filter(Boolean).join(" · ") || "McGill student";

  return (
    <div className="profile-page">
      <Header />
      <main className="profile-main">
        <h1>My Profile</h1>
        <section className="profile-card">
          <div className="profile-head">
            <div className="profile-photo">
              {editing ? (
                <>
                  <button
                    type="button"
                    className="profile-avatar"
                    onClick={() => photoInput.current.click()}
                    aria-label="Add profile picture"
                  >
                    {avatar}
                  </button>
                  <div className="profile-photo-actions">
                    <button type="button" className="profile-photo-action" onClick={() => photoInput.current.click()}>
                      {draft.avatar ? "Change" : "Add photo"}
                    </button>
                    {draft.avatar && (
                      <button type="button" className="profile-photo-action" onClick={() => updateField("avatar", "")}>
                        Remove
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <div className="profile-avatar" aria-hidden="true">{avatar}</div>
              )}
              <input
                ref={photoInput}
                className="profile-photo-input"
                type="file"
                accept="image/*"
                onChange={choosePhoto}
              />
            </div>
            <div className="profile-identity">
              <h2>{name}{draft.pronouns ? ` · ${draft.pronouns}` : ""}</h2>
              <p>{headline}</p>
            </div>
            <div className="profile-actions">
              <button type="button" className="profile-cancel" onClick={handleLogout}>
                Logout
              </button>
              {editing ? (
                <>
                  <button type="button" className="profile-cancel" onClick={cancelEditing}>
                    Cancel
                  </button>
                  <button type="submit" form="profile-form" className="profile-edit" disabled={saving}>
                    {saving ? "Saving" : "Save"}
                  </button>
                </>
              ) : (
                <button type="button" className="profile-edit" onClick={startEditing}>
                  Edit Profile
                </button>
              )}
            </div>
          </div>

          {!editing ? (
            <div className="profile-read">
              <div className="profile-stats">
                <div><strong>0</strong><span>Hosted</span></div>
                <div><strong>0</strong><span>Attended</span></div>
              </div>
              <div>
                <h3>About</h3>
                <p>{draft.bio || "No bio yet."}</p>
              </div>
              <div>
                <h3>Interests</h3>
                <div className="profile-chips">
                  {(draft.interests.length ? draft.interests : ["No interests yet."]).map((interest) => (
                    <span className="profile-chip" key={interest}>{interest}</span>
                  ))}
                </div>
              </div>
              <div>
                <h3>Contact</h3>
                <p>{email}</p>
              </div>
            </div>
          ) : (
            <form id="profile-form" className="profile-form" onSubmit={saveProfile}>
              <div className="profile-field">
                <label htmlFor="profile-email">Email</label>
                <input id="profile-email" value={email} disabled />
              </div>

              <div className="profile-field">
                <label htmlFor="profile-program">Program</label>
                <input
                  id="profile-program"
                  value={draft.program}
                  onChange={(event) => updateField("program", event.target.value)}
                  placeholder="e.g. Computer Science"
                  maxLength={80}
                />
              </div>

              <div className="profile-field">
                <label htmlFor="profile-year">Year</label>
                <select
                  id="profile-year"
                  value={draft.studyYear}
                  onChange={(event) => updateField("studyYear", event.target.value)}
                >
                  <option value="">Select year</option>
                  {years.map((year) => (
                    <option key={year} value={year}>{year}</option>
                  ))}
                </select>
              </div>

              <div className="profile-field">
                <label htmlFor="profile-faculty">Faculty</label>
                <select
                  id="profile-faculty"
                  value={draft.faculty}
                  onChange={(event) => updateField("faculty", event.target.value)}
                >
                  <option value="">Select faculty</option>
                  {faculties.map((faculty) => (
                    <option key={faculty} value={faculty}>{faculty}</option>
                  ))}
                </select>
              </div>

              <div className="profile-field">
                <label htmlFor="profile-pronouns">Pronouns</label>
                <input
                  id="profile-pronouns"
                  value={draft.pronouns}
                  onChange={(event) => updateField("pronouns", event.target.value)}
                  placeholder="e.g. she/her"
                  maxLength={40}
                />
              </div>

              <div className="profile-field">
                <label htmlFor="profile-bio">Bio</label>
                <input
                  id="profile-bio"
                  value={draft.bio}
                  onChange={(event) => updateField("bio", event.target.value)}
                  placeholder="Tell other students about yourself"
                  maxLength={500}
                />
              </div>

              <div className="profile-field">
                <label htmlFor="profile-interest">Interests</label>
                {draft.interests.length > 0 && (
                  <div className="profile-chips">
                    {draft.interests.map((interest) => (
                      <span className="profile-chip" key={interest}>
                        {interest}
                        <button
                          type="button"
                          aria-label={`Remove ${interest}`}
                          onClick={() => updateField("interests", draft.interests.filter((item) => item !== interest))}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
                <input
                  id="profile-interest"
                  value={interestDraft}
                  onChange={(event) => setInterestDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      addInterest();
                    }
                  }}
                  placeholder="Add an interest"
                  maxLength={40}
                />
              </div>
            </form>
          )}

          {error && <p className="profile-message error">{error}</p>}
          {notice && <p className="profile-message saved">{notice}</p>}
        </section>
      </main>
    </div>
  );
}

export default Profile;
