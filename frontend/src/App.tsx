import { useState } from "react";
import { ArrowRight, ArrowUpRight, CalendarDays, ChevronDown, Compass, Heart, Menu, Search, ShieldCheck, Sparkles, Users, X } from "lucide-react";

const heroImage = "https://images.unsplash.com/photo-160021 rent-placeholder";
const stays = [
  { name: "The Coastal Hideaway", place: "Umhlanga, KwaZulu-Natal", price: "R2,450", period: "night", tag: "Guest favourite", image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=85", type: "Villa" },
  { name: "The Olive House", place: "Cape Town, Western Cape", price: "R1,890", period: "night", tag: "Design-led stay", image: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1000&q=85", type: "House" },
  { name: "The Garden Suite", place: "Ballito, KwaZulu-Natal", price: "R980", period: "night", tag: "Quiet escape", image: "https://images.unsplash.com/photo-1613490493576-7jg-placeholder?auto=format&fit=crop&w=1000&q=85", type: "Suite" },
];

function App() {
  const [destination, setDestination] = useState("");
  const [stayType, setStayType] = useState("Any stay");
  const [menuOpen, setMenuOpen] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  const [notice, setNotice] = useState("");

  const searchStays = () => {
    setNotice(destination.trim() ? `Search experience for ${destination.trim()} is coming soon.` : "Enter a destination to begin your search.");
  };
  const toggleSaved = (name: string) => setSaved((items) => items.includes(name) ? items.filter((item) => item !== name) : [...items, name]);

  return <div className="site-shell">
    <div className="announcement"><Sparkles size={14} /> A better way to find your next stay <span className="announcement-link">Discover Velora <ArrowRight size={13} /></span></div>
    <header className="nav-wrap"><a className="brand" href="#"><span className="brand-mark">V</span><span>velora<span className="brand-light">bookings</span></span></a>
      <nav className={menuOpen ? "nav-links open" : "nav-links"}><a href="#stays">Explore stays</a><a href="#experience">Our promise</a><a href="#long-stays">Long stays</a></nav>
      <div className="nav-actions"><button className="text-button" onClick={() => setNotice("Guest sign-in will be available when accounts are connected.")}>Log in</button><button className="nav-cta" onClick={() => setNotice("Host onboarding is coming soon.")}>Become a host <ArrowUpRight size={15}/></button></div>
      <button className="mobile-menu" aria-label="Toggle menu" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</button>
    </header>

    <main><section className="hero"><div className="hero-copy"><div className="eyebrow"><span className="eyebrow-line"/><span>STAYS THAT STAY WITH YOU</span></div><h1>Find your place.<br/><em>Feel at home.</em></h1><p className="hero-description">Thoughtfully chosen spaces for the moments that matter. From weekend escapes to a place to call yours for a while.</p>
      <div className="search-panel"><label className="search-field destination-field"><Compass size={18}/><span><small>WHERE TO?</small><input value={destination} onChange={(e) => setDestination(e.target.value)} placeholder="Explore South Africa"/></span></label><div className="search-divider"/><label className="search-field"><CalendarDays size={18}/><span><small>WHEN?</small><select value={stayType} onChange={(e) => setStayType(e.target.value)}><option>Any stay</option><option>Nightly</option><option>Weekly</option><option>Monthly</option></select></span><ChevronDown size={14}/></label><button className="search-submit" aria-label="Search stays" onClick={searchStays}><Search size={20}/></button></div>{notice && <p className="notice">{notice}</p>}
      <div className="hero-trust"><div className="trust-avatars"><span>V</span><span>✦</span><span>⌂</span></div><span><strong>Spaces with soul.</strong> Stays with care.</span></div>
    </div><div className="hero-visual"><div className="hero-photo" role="img" aria-label="Beautiful contemporary South African home overlooking nature" style={{backgroundImage:"url(https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=90)"}}/><div className="photo-note"><span className="note-icon"><Sparkles size={16}/></span><span><strong>Somewhere special</strong><small>Curated with intention</small></span></div><div className="photo-index">01 <span/> 03</div></div></section>

    <section className="benefits" id="experience"><div className="benefit"><span className="benefit-icon"><Heart size={18}/></span><div><strong>Places with personality</strong><p>Stay somewhere that feels like you.</p></div></div><div className="benefit"><span className="benefit-icon"><ShieldCheck size={18}/></span><div><strong>Booking with confidence</strong><p>Clear details, thoughtful service.</p></div></div><div className="benefit"><span className="benefit-icon"><Users size={18}/></span><div><strong>For every kind of stay</strong><p>Short breaks or settling in longer.</p></div></div></section>

    <section className="featured" id="stays"><div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line"/><span>THE VELORA EDIT</span></div><h2>Stays worth <em>staying for.</em></h2><p>A few places we think you’ll love.</p></div><button className="outline-button" onClick={() => setNotice("The full accommodation collection is coming soon.")}>Explore all stays <ArrowRight size={16}/></button></div>
      <div className="stay-grid">{stays.map((stay) => <article className="stay-card" key={stay.name}><div className="stay-image" style={{backgroundImage:`url(${stay.image})`}}><span className="stay-tag">{stay.tag}</span><button className={saved.includes(stay.name) ? "save-button saved" : "save-button"} aria-label={`Save ${stay.name}`} onClick={() => toggleSaved(stay.name)}><Heart size={17} fill={saved.includes(stay.name) ? "currentColor" : "none"}/></button></div><div className="stay-meta"><span>{stay.type}</span><span className="dot"/><span>{stay.place}</span></div><h3>{stay.name}</h3><div className="stay-price"><strong>{stay.price}</strong><span> / {stay.period}</span><button aria-label={`View ${stay.name}`} onClick={() => setNotice(`${stay.name} details will be available once listings are connected.`)}><ArrowUpRight size={17}/></button></div></article>)}</div>
    </section>

    <section className="long-stay-banner" id="long-stays"><div><div className="eyebrow light"><span className="eyebrow-line"/><span>MAKING ROOM FOR MORE</span></div><h2>A little longer.<br/><em>A lot more living.</em></h2><p>Need a month, a season, or a new chapter? Find flexible stays that make settling in feel simple.</p><button className="banner-button" onClick={() => setNotice("Flexible monthly and extended stays will be available soon.")}>Explore long stays <ArrowRight size={16}/></button></div><div className="banner-art"><div className="art-circle circle-one"/><div className="art-circle circle-two"/><div className="art-label"><span>YOUR NEXT CHAPTER</span><strong>starts here.</strong><ArrowUpRight size={20}/></div></div></section>
    </main>
    <footer><a className="brand footer-brand" href="#"><span className="brand-mark">V</span><span>velora<span className="brand-light">bookings</span></span></a><span>Find Your Place. Feel at Home.</span><span>© {new Date().getFullYear()} VeloraBookings</span></footer>
  </div>;
}

export default App;
