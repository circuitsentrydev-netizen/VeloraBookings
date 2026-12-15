import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, CalendarDays, ChevronDown, Compass, Heart, Menu, Search, ShieldCheck, Sparkles, Users, X, CircleUserRound, LayoutDashboard } from "lucide-react";

type Listing = {
  id: string; title: string; slug: string; description: string; property_type: string;
  city: string; province: string; nightly_rate: string | number; weekly_rate?: string | number | null;
  monthly_rate?: string | number | null; max_guests: number;
  images?: { image_url: string; alt_text?: string | null }[];
};
type User = { id: string; first_name: string; last_name: string; email: string; role: "customer" | "admin" };
const API = (import.meta.env.VITE_API_URL || "http://localhost:3002").replace(/\/$/, "");
const money = (value: string | number) => new Intl.NumberFormat("en-ZA", { style: "currency", currency: "ZAR", maximumFractionDigits: 0 }).format(Number(value));

function App() {
  const [destination, setDestination] = useState("");
  const [stayType, setStayType] = useState("Any stay");
  const [menuOpen, setMenuOpen] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  const [listings, setListings] = useState<Listing[]>([]);
  const [loadingListings, setLoadingListings] = useState(true);
  const [authOpen, setAuthOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [adminDashboardOpen, setAdminDashboardOpen] = useState(false);
  const [adminListings, setAdminListings] = useState<any[]>([]);
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState("");
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [busy, setBusy] = useState(false);
  const [authError, setAuthError] = useState("");
  const [user, setUser] = useState<User | null>(() => {
    try { return JSON.parse(localStorage.getItem("velora_user") || "null"); } catch { return null; }
  });
  const [form, setForm] = useState({ firstName: "", lastName: "", phone: "", email: "", password: "" });

  const loadListings = async (city = "") => {
    setLoadingListings(true);
    try {
      const params = new URLSearchParams({ guests: "1" });
      if (city.trim()) params.set("city", city.trim());
      const response = await fetch(`${API}/api/listings?${params.toString()}`);
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || "Unable to load stays.");
      setListings(data.listings || []);
      setNotice(data.listings?.length ? "" : "No published stays match yet. New accommodation listings will appear here.");
    } catch {
      setListings([]);
      setNotice("Could not connect to the accommodation service. Check that the backend is running and Neon is configured.");
    } finally { setLoadingListings(false); }
  };

  useEffect(() => { void loadListings(); }, []);

  const searchStays = () => { void loadListings(destination); };
  const toggleSaved = (slug: string) => setSaved((items) => items.includes(slug) ? items.filter((item) => item !== slug) : [...items, slug]);

  const submitAuth = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setBusy(true); setAuthError("");
    try {
      const endpoint = authMode === "login" ? "login" : "register";
      const payload = authMode === "login"
        ? { email: form.email, password: form.password }
        : { firstName: form.firstName, lastName: form.lastName, phone: form.phone, email: form.email, password: form.password };
      const response = await fetch(`${API}/api/auth/${endpoint}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || "Authentication failed.");
      localStorage.setItem("velora_token", data.token);
      localStorage.setItem("velora_user", JSON.stringify(data.user));
      setUser(data.user); setAuthOpen(false); setNotice(`Welcome, ${data.user.first_name}.`);
      setForm({ firstName: "", lastName: "", phone: "", email: "", password: "" });
    } catch (error) { setAuthError(error instanceof Error ? error.message : "Something went wrong."); }
    finally { setBusy(false); }
  };

  const logout = () => { localStorage.removeItem("velora_token"); localStorage.removeItem("velora_user"); setUser(null); setProfileOpen(false); setProfileModalOpen(false); setAdminDashboardOpen(false); setNotice("You have signed out."); };

  const openAdminDashboard = async () => { setProfileOpen(false); setAdminDashboardOpen(true); setAdminLoading(true); setAdminError(""); try { const response = await fetch(`${API}/api/admin/listings`, { headers: { Authorization: `Bearer ${localStorage.getItem("velora_token")}` } }); const data = await response.json(); if (!response.ok || !data.success) throw new Error(data.message || "Could not load dashboard."); setAdminListings(data.listings || []); } catch (error) { setAdminError(error instanceof Error ? error.message : "Could not load dashboard."); } finally { setAdminLoading(false); } };

  const updateAdminListingStatus = async (id: string, status: "draft" | "published" | "unlisted") => { try { const response = await fetch(`${API}/api/admin/listings/${id}/status`, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("velora_token")}` }, body: JSON.stringify({ status }) }); const data = await response.json(); if (!response.ok || !data.success) throw new Error(data.message || "Status update failed."); setAdminListings((items) => items.map((item) => item.id === id ? { ...item, status } : item)); } catch (error) { setAdminError(error instanceof Error ? error.message : "Status update failed."); } };

  return <div className="site-shell">
    <div className="announcement"><Sparkles size={14} /> A better way to find your next stay <span className="announcement-link">Discover Velora <ArrowRight size={13} /></span></div>
    <header className="nav-wrap"><a className="brand" href="#"><span className="brand-mark">V</span><span>velora<span className="brand-light">bookings</span></span></a>
      <nav className={menuOpen ? "nav-links open" : "nav-links"}><a href="#stays">Explore stays</a><a href="#experience">Our promise</a><a href="#long-stays">Long stays</a></nav>
      <div className="nav-actions">{user ? <div className="account-menu-wrap"><button className="account-trigger" aria-expanded={profileOpen} onClick={() => setProfileOpen(!profileOpen}><span className="account-avatar"><CircleUserRound size={21}/></span><span className="account-trigger-text"><strong>{user.first_name}</strong><small>{user.role === "admin" ? "Administrator" : "My account"}</small></span><ChevronDown size={15}/></button>{profileOpen && <div className="account-dropdown"><div className="account-dropdown-head"><span className="account-avatar large">{user.first_name?.charAt(0)?.toUpperCase() || "U"}</span><span><strong>{user.first_name} {user.last_name}</strong><small>{user.email}</small><small className="account-role">{user.role === "admin" ? "ADMIN ACCOUNT" : "CUSTOMER ACCOUNT"}</small></span></div><div className="account-dropdown-divider"/><button onClick={() => { setProfileOpen(false); setNotice(""); setProfileOpen(false); setProfileOpen(false); }}> <span>⌂</span> Home / Explore stays</button><button onClick={() => { setProfileOpen(false); setProfileModalOpen(true); }}><span>♙</span> My profile</button>{user.role === "admin" && <button onClick={openAdminDashboard}><span><LayoutDashboard size={16}/></span> Admin dashboard</button>}<div className="account-dropdown-divider"/><button className="logout-menu-item" onClick={() => { setProfileOpen(false); logout(); }}><span>↪</span> Log out</button></div>}</div> : <><button className="text-button" onClick={() => { setAuthMode("login"); setAuthOpen(true); }}>Log in</button><button className="nav-cta" onClick={() => { setAuthMode("register"); setAuthOpen(true); }}>Create account <ArrowUpRight size={15}/></button></>}</div>
      <button className="mobile-menu" aria-label="Toggle menu" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</button>
    </header>

    <main><section className="hero"><div className="hero-copy"><div className="eyebrow"><span className="eyebrow-line"/><span>STAYS THAT STAY WITH YOU</span></div><h1>Find your place.<br/><em>Feel at home.</em></h1><p className="hero-description">Thoughtfully chosen spaces for the moments that matter. From weekend escapes to a place to call yours for a while.</p>
      <div className="search-panel"><label className="search-field destination-field"><Compass size={18}/><span><small>WHERE TO?</small><input value={destination} onChange={(e) => setDestination(e.target.value)} placeholder="Explore South Africa"/></span></label><div className="search-divider"/><label className="search-field"><CalendarDays size={18}/><span><small>WHEN?</small><select value={stayType} onChange={(e) => setStayType(e.target.value)}><option>Any stay</option><option>Nightly</option><option>Weekly</option><option>Monthly</option></select></span><ChevronDown size={14}/></label><button className="search-submit" aria-label="Search stays" onClick={searchStays}><Search size={20}/></button></div>{notice && <p className="notice">{notice}</p>}
      <div className="hero-trust"><div className="trust-avatars"><span>V</span><span>✦</span><span>⌂</span></div><span><strong>Spaces with soul.</strong> Stays with care.</span></div>
    </div><div className="hero-visual"><div className="hero-photo" role="img" aria-label="Beautiful contemporary South African home overlooking nature" style={{backgroundImage:"url(https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=90)"}}/><div className="photo-note"><span className="note-icon"><Sparkles size={16}/></span><span><strong>Somewhere special</strong><small>Curated with intention</small></span></div><div className="photo-index">01 <span/> 03</div></div></section>

    <section className="benefits" id="experience"><div className="benefit"><span className="benefit-icon"><Heart size={18}/></span><div><strong>Places with personality</strong><p>Stay somewhere that feels like you.</p></div></div><div className="benefit"><span className="benefit-icon"><ShieldCheck size={18}/></span><div><strong>Booking with confidence</strong><p>Clear details, thoughtful service.</p></div></div><div className="benefit"><span className="benefit-icon"><Users size={18}/></span><div><strong>For every kind of stay</strong><p>Short breaks or settling in longer.</p></div></div></section>

    <section className="featured" id="stays"><div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line"/><span>THE VELORA EDIT</span></div><h2>Stays worth <em>staying for.</em></h2><p>Published accommodations from the Velora collection.</p></div><button className="outline-button" onClick={searchStays}>Refresh stays <ArrowRight size={16}/></button></div>
      {loadingListings ? <div className="listing-state">Loading available accommodations…</div> : listings.length ? <div className="stay-grid">{listings.map((stay) => { const image = stay.images?.[0]?.image_url; return <article className="stay-card" key={stay.id}><div className="stay-image" style={{backgroundImage:image ? `url("${image}")` : "linear-gradient(135deg,#d9e1d5,#b9c8ba)"}}><span className="stay-tag">{stay.property_type}</span><button className={saved.includes(stay.slug) ? "save-button saved" : "save-button"} aria-label={`Save ${stay.title}`} onClick={() => toggleSaved(stay.slug)}><Heart size={17} fill={saved.includes(stay.slug) ? "currentColor" : "none"}/></button></div><div className="stay-meta"><span>{stay.max_guests} guests</span><span className="dot"/><span>{stay.city}, {stay.province}</span></div><h3>{stay.title}</h3><p className="stay-description">{stay.description}</p><div className="stay-price"><strong>{money(stayType === "Weekly" && stay.weekly_rate ? stay.weekly_rate : stayType === "Monthly" && stay.monthly_rate ? stay.monthly_rate : stay.nightly_rate)}</strong><span> / {stayType === "Weekly" ? "week" : stayType === "Monthly" ? "month" : "night"}</span><button aria-label={`View ${stay.title}`} onClick={() => setNotice(`Accommodation: ${stay.title} · ${stay.city}. Booking flow is the next phase.`)}><ArrowUpRight size={17}/></button></div></article>; })}</div> : <div className="listing-state">{notice || "No published accommodations are available at the moment."}</div>}
    </section>

    <section className="long-stay-banner" id="long-stays"><div><div className="eyebrow light"><span className="eyebrow-line"/><span>MAKING ROOM FOR MORE</span></div><h2>A little longer.<br/><em>A lot more living.</em></h2><p>Need a month, a season, or a new chapter? Find flexible stays that make settling in feel simple.</p><button className="banner-button" onClick={() => { setStayType("Monthly"); document.getElementById("stays")?.scrollIntoView({ behavior: "smooth" }); }}>Explore long stays <ArrowRight size={16}/></button></div><div className="banner-art"><div className="art-circle circle-one"/><div className="art-circle circle-two"/><div className="art-label"><span>YOUR NEXT CHAPTER</span><strong>starts here.</strong><ArrowUpRight size={20}/></div></div></section>
    </main>
    <footer><a className="brand footer-brand" href="#"><span className="brand-mark">V</span><span>velora<span className="brand-light">bookings</span></span></a><span>Find Your Place. Feel at Home.</span><span>© {new Date().getFullYear()} VeloraBookings</span></footer>

    <>{adminDashboardOpen && user?.role === "admin" && <div className="auth-backdrop" onClick={() => setAdminDashboardOpen(false)}><section className="admin-dashboard-modal" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}><button className="auth-close" aria-label="Close dashboard" onClick={() => setAdminDashboardOpen(false)}><X size={20}/></button><div className="eyebrow"><span className="eyebrow-line"/><span>VELORA MANAGEMENT</span></div><h2>Admin dashboard</h2><p className="admin-intro">Manage accommodation listings and publication status.</p><div className="admin-stat-row"><div><small>All listings</small><strong>{adminListings.length}</strong></div><div><small>Published</small><strong>{adminListings.filter((x) => x.status === "published").length}</strong></div><div><small>Drafts</small><strong>{adminListings.filter((x) => x.status === "draft").length}</strong></div></div>{adminError && <p className="auth-error">{adminError}</p>}{adminLoading ? <div className="listing-state">Loading dashboard…</div> : <div className="admin-listing-list">{adminListings.map((item) => <article className="admin-listing-row" key={item.id}><div className="admin-listing-image" style={{backgroundImage: item.image_urls?.[0] ? `url("${item.image_urls[0]}")` : "url(https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=500&q=80)"}}/><div className="admin-listing-info"><strong>{item.title}</strong><small>{item.city}, {item.province} · {money(item.nightly_rate)} / night</small></div><select value={item.status} aria-label={`Status for ${item.title}`} onChange={(e) => updateAdminListingStatus(item.id, e.target.value as "draft" | "published" | "unlisted")}><option value="draft">Draft</option><option value="published">Published</option><option value="unlisted">Unlisted</option></select></article>)}</div>}{!adminLoading && !adminListings.length && !adminError && <div className="listing-state">No accommodation listings have been created yet.</div>}<button className="auth-submit" onClick={() => setAdminDashboardOpen(false)}>Close dashboard</button></section></div>}</>\n    {profileModalOpen && user && <div className="auth-backdrop" role="presentation" onClick={() => setProfileModalOpen(false)}><section className="profile-modal" role="dialog" aria-modal="true" aria-labelledby="profile-title" onClick={(event) => event.stopPropagation()}><button className="auth-close" aria-label="Close profile" onClick={() => setProfileModalOpen(false)}><X size={20}/></button><div className="profile-modal-top"><span className="account-avatar profile-avatar">{user.first_name?.charAt(0)?.toUpperCase() || "U"}</span><div><div className="eyebrow"><span className="eyebrow-line"/><span>YOUR VELORA ACCOUNT</span></div><h2 id="profile-title">My profile</h2><p>Account details and access level.</p></div></div><div className="profile-details"><div><small>First name</small><strong>{user.first_name || "—"}</strong></div><div><small>Last name</small><strong>{user.last_name || "—"}</strong></div><div className="profile-detail-wide"><small>Email address</small><strong>{user.email}</strong></div><div className="profile-detail-wide"><small>Account role</small><strong className="profile-role-label">{user.role === "admin" ? "Administrator" : "Customer"}</strong></div></div><button className="auth-submit profile-logout" onClick={() => { setProfileModalOpen(false); logout(); }}>Log out <ArrowRight size={16}/></button></section></div>}
    {authOpen && <div className="auth-backdrop" role="presentation" onClick={() => setAuthOpen(false)}><section className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title" onClick={(event) => event.stopPropagation()}><button className="auth-close" aria-label="Close" onClick={() => setAuthOpen(false)}><X size={20}/></button><div className="eyebrow"><span className="eyebrow-line"/><span>WELCOME TO VELORA</span></div><h2 id="auth-title">{authMode === "login" ? "Welcome back." : "Find your place."}</h2><p className="auth-subtitle">{authMode === "login" ? "Sign in to your Velora account." : "Create an account to begin your stay journey."}</p><form onSubmit={submitAuth}>{authMode === "register" && <div className="auth-name-row"><label>First name<input required maxLength={80} value={form.firstName} onChange={(e) => setForm({...form, firstName:e.target.value})} /></label><label>Last name<input required maxLength={80} value={form.lastName} onChange={(e) => setForm({...form, lastName:e.target.value})} /></label></div>}{authMode === "register" && <label>Phone number <span className="optional">(optional)</span><input type="tel" maxLength={30} value={form.phone} onChange={(e) => setForm({...form, phone:e.target.value})} /></label>}<label>Email address<input type="email" required maxLength={255} autoComplete="email" value={form.email} onChange={(e) => setForm({...form, email:e.target.value})} /></label><label>Password<input type="password" required minLength={authMode === "register" ? 8 : 1} maxLength={72} autoComplete={authMode === "login" ? "current-password" : "new-password"} value={form.password} onChange={(e) => setForm({...form, password:e.target.value})} />{authMode === "register" && <span className="field-hint">Use at least 8 characters.</span>}</label>{authError && <p className="auth-error">{authError}</p>}<button className="auth-submit" disabled={busy}>{busy ? "Please wait…" : authMode === "login" ? "Sign in" : "Create account"} <ArrowRight size={16}/></button></form><p className="auth-switch">{authMode === "login" ? "New to Velora?" : "Already have an account?"} <button onClick={() => { setAuthMode(authMode === "login" ? "register" : "login"); setAuthError(""); }}> {authMode === "login" ? "Create account" : "Sign in"}</button></p></section></div>}
  </div>;
}

export default App;
