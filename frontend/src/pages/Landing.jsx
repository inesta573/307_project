// Kshiraj Mahtani (261174170)
// Finn Denton (261134745)
// Ines Taleb (261148681)

import { Link } from "react-router-dom";
import "../components/Header.css";
import "./Landing.css";

const highlights = [
    {
        title: "Discover",
        text: "See what's on across campus across sports, clubs, study, music, arts and food.",
    },
    {
        title: "RSVP",
        text: "Register for an event in one click.",
    },
    {
        title: "Host",
        text: "Post your own events, add a photo, and see who is coming.",
    },
];


export default function Landing() {
    return (
        <div className="landing-page">
            <header className="site-header">
                <div className="site-header-inner">
                    <Link to="/landing" className="site-logo">CampusConnect</Link>
                    <nav className="site-nav">
                        <Link to="/login">Log in</Link>
                        <Link to="/signup" className="site-nav-create">Sign up</Link>
                    </nav>
                </div>
            </header>

            <main className="landing-main">
                <section className="landing-hero">
                    <p className="landing-label">Montréal / Campus life</p>
                    <h1>What&apos;s happening on campus.</h1>
                    <p className="landing-intro">
                        CampusConnect lets McGill students find out what's happening around campus, sign up
                        for activities, and post their own events. One place for everything beyond
                        the lecture hall.
                    </p>

                    <div className="landing-actions">
                        <Link to="/signup" className="landing-primary">Get started</Link>
                        <Link to="/login" className="landing-secondary">I already have an account</Link>
                    </div>
                </section>

                <section className="landing-highlights">
                    {highlights.map((item) => (
                        <article className="landing-card" key={item.title}>
                            <h2>{item.title}</h2>
                            <p>{item.text}</p>
                        </article>
                    ))}
                </section>
            </main>
        </div>
    );
}