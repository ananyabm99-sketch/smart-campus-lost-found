import { useState } from "react";
import "./Dashboard.css";

const initialItems = [
  { id: 1, name: "Black Wallet", category: "Accessories", location: "Library", date: "2026-12-05", status: "Lost", description: "Black leather wallet with college ID.", owner: "Rahul" },
  { id: 2, name: "Blue Water Bottle", category: "Personal Items", location: "Canteen", date: "2026-12-04", status: "Found", description: "Blue bottle found near the canteen.", owner: "Ananya" },
  { id: 3, name: "Scientific Calculator", category: "Electronics", location: "Block B", date: "2026-12-03", status: "Found", description: "Calculator found in classroom.", owner: "Kiran" },
  { id: 4, name: "Wireless Earbuds", category: "Electronics", location: "Auditorium", date: "2026-12-02", status: "Lost", description: "White wireless earbuds in a case.", owner: "Priya" }
];

const menuItems = [
  { id: "overview", label: "Overview", icon: "⌂" },
  { id: "browse", label: "Browse Items", icon: "⌕" },
  { id: "lost", label: "Report Lost", icon: "−" },
  { id: "found", label: "Report Found", icon: "+" },
  { id: "reports", label: "My Reports", icon: "▤" },
  { id: "matches", label: "Smart Matches", icon: "✧" },
  { id: "claims", label: "My Claims", icon: "✓" },
  { id: "notifications", label: "Notifications", icon: "♧" },
  { id: "profile", label: "My Profile", icon: "○" }
];

export default function Dashboard({ user = "student@college.edu", onLogout }) {
  const [activePage, setActivePage] = useState("overview");
  const [items, setItems] = useState(initialItems);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [notifications, setNotifications] = useState([
    "Welcome to TROVIO!",
    "Your campus lost-and-found dashboard is ready."
  ]);
  const [form, setForm] = useState({
    name: "", category: "Electronics", location: "", date: "",
    description: "", contact: ""
  });
  const [message, setMessage] = useState("");
  const [selectedItem, setSelectedItem] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [imageFile, setImageFile] = useState(null);

  const firstName = user.split("@")[0] || "Student";

  const updateForm = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };
  const handleImageChange = (e) => {
  const file = e.target.files[0];

  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert("Please select an image file.");
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    alert("Image size must be less than 5 MB.");
    return;
  }

  setImageFile(file);
  setImagePreview(URL.createObjectURL(file));
};

  const submitReport = (e) => {
    e.preventDefault();
    const type = activePage === "lost" ? "Lost" : "Found";
    const newItem = {
      ...form,
      id: items.length + 1,
      status: type,
      owner: firstName,
      image: imagePreview,
      imageFile: imageFile
    };
    setItems([newItem, ...items]);
    setNotifications([`${type} item report submitted: ${form.name}`, ...notifications]);
    setForm({
      name: "", category: "Electronics", location: "",
      date: "", description: "", contact: "", image: "", imageFile: null
    });
    setMessage(`${type} item report submitted successfully!`);
    setActivePage("reports");
  };

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.location.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === "All" || item.status === filter;
    return matchesSearch && matchesFilter;
  });

  const stats = [
    { label: "Total Items", value: items.length, icon: "▣" },
    { label: "Lost Items", value: items.filter(i => i.status === "Lost").length, icon: "−" },
    { label: "Found Items", value: items.filter(i => i.status === "Found").length, icon: "+" },
    { label: "Notifications", value: notifications.length, icon: "♧" }
  ];

  const renderReportForm = () => (
    <section className="tro-card report-card">
      <div className="section-heading">
        <div>
          <h2>{activePage === "lost" ? "Report a Lost Item" : "Report a Found Item"}</h2>
          <p>Provide accurate details to help reunite items with their owners.</p>
        </div>
      </div>
      {message && <div className="success-message">{message}</div>}
      <form onSubmit={submitReport} className="report-form">
        <label>Item Name *
          <input name="name" value={form.name} onChange={updateForm} required placeholder="e.g. Black wallet" />
        </label>
        <label>Category *
          <select name="category" value={form.category} onChange={updateForm}>
            <option>Electronics</option>
            <option>Accessories</option>
            <option>Books & Notes</option>
            <option>Personal Items</option>
            <option>Documents</option>
            <option>Other</option>
          </select>
        </label>
        <label>Location *
          <input name="location" value={form.location} onChange={updateForm} required placeholder="Where was it lost or found?" />
        </label>
        <label>Date *
          <input type="date" name="date" value={form.date} onChange={updateForm} required />
        </label>
        <label className="full-field">Description *
          <textarea name="description" value={form.description} onChange={updateForm} required placeholder="Describe the item's colour, brand, unique marks..." rows="4" />
        </label>
        <label className="full-field">Contact Information
          <input name="contact" value={form.contact} onChange={updateForm} placeholder="College email or phone (optional)" />
        </label>
        <label className="full-field">
  Upload Item Photograph
  <input
    type="file"
    accept="image/*"
    onChange={handleImageChange}
  />
  {imagePreview && (
    <img
      src={imagePreview}
      alt="Selected item"
      className="report-image-preview"
    />
  )}
  <small>Maximum image size: 5 MB</small>
</label>
        <button className="primary-btn" type="submit">Submit Report</button>
      </form>
    </section>
  );

  const renderItems = (list) => (
    <div className="items-grid">
      {list.length === 0 ? (
        <div className="empty-state">
          <span>⌕</span>
          <h3>No items found</h3>
          <p>Try another search or filter.</p>
        </div>
      ) : list.map(item => (
        <article className="item-card" key={item.id}>
          <div className="item-card-top">
            <span className={`status-pill ${item.status.toLowerCase()}`}>{item.status}</span>
            <span className="item-category">{item.category}</span>
          </div>
          {item.image ? (
  <img
    src={item.image}
    alt={item.name}
    className="item-photo"
  />
) : (
  <div className="item-placeholder">▣</div>
)}
          <h3>{item.name}</h3>
          <p>{item.description}</p>
          <div className="item-meta">
            <span>⌖ {item.location}</span>
            <span>◷ {item.date || "Date not given"}</span>
          </div>
          <button className="outline-btn" onClick={() => setSelectedItem(item)}>View Details</button>
        </article>
      ))}
    </div>
  );

  const renderOverview = () => (
    <>
      <div className="welcome-banner">
        <div>
          <span className="eyebrow">YOUR CAMPUS, CONNECTED</span>
          <h2>Welcome back, {firstName}!</h2>
          <p>Let's make sure every lost item finds its way home.</p>
          <button className="banner-btn" onClick={() => setActivePage("lost")}>＋ Report an Item</button>
        </div>
        <div className="banner-art">⌕</div>
      </div>
      <div className="stats-grid">
        {stats.map(stat => (
          <div className="stat-card" key={stat.label}>
            <div className="stat-icon">{stat.icon}</div>
            <div><p>{stat.label}</p><h2>{stat.value}</h2></div>
          </div>
        ))}
      </div>
      <div className="content-two-column">
        <section className="tro-card">
          <div className="section-heading">
            <div><h2>Recent Campus Items</h2><p>Recently reported lost and found items</p></div>
            <button className="text-btn" onClick={() => setActivePage("browse")}>View all →</button>
          </div>
          {renderItems(items.slice(0, 3))}
        </section>
        <section className="tro-card quick-actions">
          <h2>Quick Actions</h2>
          <p>What would you like to do today?</p>
          <button onClick={() => setActivePage("lost")}>− Report Lost Item</button>
          <button onClick={() => setActivePage("found")}>＋ Report Found Item</button>
          <button onClick={() => setActivePage("browse")}>⌕ Browse Items</button>
          <button onClick={() => setActivePage("matches")}>✧ View Smart Matches</button>
        </section>
      </div>
    </>
  );

  const renderBrowse = () => (
    <section className="tro-card">
      <div className="section-heading">
        <div><h2>Browse Campus Items</h2><p>Search through reported lost and found items.</p></div>
      </div>
      <div className="search-toolbar">
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search item, category or location..." />
        <select value={filter} onChange={e => setFilter(e.target.value)}>
          <option>All</option><option>Lost</option><option>Found</option>
        </select>
      </div>
      {renderItems(filteredItems)}
    </section>
  );

  const renderReports = () => (
    <section className="tro-card">
      <div className="section-heading">
        <div><h2>My Reports</h2><p>Items you have reported in this session.</p></div>
      </div>
      {renderItems(items.filter(i => i.owner === firstName))}
    </section>
  );

  const renderMatches = () => (
    <section className="tro-card">
      <div className="section-heading">
        <div><h2>Smart Matches</h2><p>Potential matches based on item category and location.</p></div>
        <span className="demo-tag">DEMO</span>
      </div>
      <div className="match-notice">✧ Matching suggestions are sample results for the frontend demo. Your backend can later provide real matching results.</div>
      {items.filter(i => i.status === "Lost").map(lost => {
        const match = items.find(found => found.status === "Found" && found.category === lost.category);
        return (
          <div className="match-card" key={lost.id}>
            <div><span className="status-pill lost">LOST</span><h3>{lost.name}</h3><p>{lost.location}</p></div>
            <div className="match-arrow">⇄</div>
            <div>{match ? <><span className="status-pill found">FOUND</span><h3>{match.name}</h3><p>{match.location}</p></> : <><h3>No match yet</h3><p>We'll show possible matches here.</p></>}</div>
          </div>
        );
      })}
    </section>
  );

  const renderClaims = () => (
    <section className="tro-card">
      <h2>My Claims</h2>
      <p className="muted-text">Claims and ownership verification will appear here when connected to the backend.</p>
      <div className="empty-state"><span>✓</span><h3>No active claims</h3><p>When you claim a found item, its progress will be displayed here.</p></div>
    </section>
  );

  const renderNotifications = () => (
    <section className="tro-card">
      <div className="section-heading"><div><h2>Notifications</h2><p>Stay updated about your reports and activity.</p></div><button className="text-btn" onClick={() => setNotifications([])}>Clear all</button></div>
      {notifications.length ? notifications.map((note, index) => (
        <div className="notification-row" key={index}><span>♧</span><div><p>{note}</p><small>Just now</small></div></div>
      )) : <div className="empty-state"><h3>You're all caught up!</h3><p>No new notifications.</p></div>}
    </section>
  );

  const renderProfile = () => (
    <section className="tro-card profile-card">
      <div className="profile-avatar">{firstName.charAt(0).toUpperCase()}</div>
      <h2>{firstName}</h2><p>{user}</p>
      <div className="profile-details"><div><span>Account type</span><strong>Student</strong></div><div><span>Email</span><strong>{user}</strong></div><div><span>Platform</span><strong>TROVIO Campus</strong></div></div>
      <p className="muted-text">Your verified student profile will be loaded from the backend after integration.</p>
    </section>
  );

  const pageTitles = {
    overview: "Overview", browse: "Browse Items", lost: "Report Lost",
    found: "Report Found", reports: "My Reports", matches: "Smart Matches",
    claims: "My Claims", notifications: "Notifications", profile: "My Profile"
  };

  const pageContent = {
    overview: renderOverview,
    browse: renderBrowse,
    lost: renderReportForm,
    found: renderReportForm,
    reports: renderReports,
    matches: renderMatches,
    claims: renderClaims,
    notifications: renderNotifications,
    profile: renderProfile
  };

  return (
    <div className="tro-dashboard">
      <aside className="tro-sidebar">
        <div className="tro-brand"><div className="brand-mark">T</div><div><h2>TROVIO</h2><small>CAMPUS LOST & FOUND</small></div></div>
        <div className="sidebar-user"><div className="user-avatar">{firstName.charAt(0).toUpperCase()}</div><div><strong>{firstName}</strong><small>Student Account</small></div></div>
        <nav className="tro-navigation">
          <span className="nav-label">WORKSPACE</span>
          {menuItems.map(item => (
            <button key={item.id} className={activePage === item.id ? "nav-item active" : "nav-item"} onClick={() => { setActivePage(item.id); setMessage(""); }}>
              <span className="nav-icon">{item.icon}</span>{item.label}
              {item.id === "notifications" && notifications.length > 0 && <span className="nav-count">{notifications.length}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom"><div className="help-box"><strong>Need help?</strong><p>Contact your campus administrator.</p></div><button className="logout-btn" onClick={onLogout}>↪ Sign Out</button></div>
      </aside>

      <main className="tro-main">
        <header className="tro-topbar">
          <div><span className="breadcrumb">TROVIO / </span><strong>{pageTitles[activePage]}</strong></div>
          <div className="topbar-actions"><button className="icon-btn" onClick={() => setActivePage("notifications")}>♧<span className="notification-dot"></span></button><div className="top-user"><div className="user-avatar small">{firstName.charAt(0).toUpperCase()}</div><span>{firstName}</span></div></div>
        </header>
        <div className="tro-page-content">
          <div className="page-heading"><div><span className="eyebrow">STUDENT WORKSPACE</span><h1>{pageTitles[activePage]}</h1></div><span className="campus-chip">● Campus Portal</span></div>
          {pageContent[activePage]()}
        </div>
      </main>

      {selectedItem && (
        <div className="modal-backdrop" onClick={() => setSelectedItem(null)}>
          <div className="item-modal" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedItem(null)}>×</button>
            <span className={`status-pill ${selectedItem.status.toLowerCase()}`}>{selectedItem.status}</span>
            <h2>{selectedItem.name}</h2><p>{selectedItem.description}</p>
            <div className="modal-details"><p><strong>Category:</strong> {selectedItem.category}</p><p><strong>Location:</strong> {selectedItem.location}</p><p><strong>Date:</strong> {selectedItem.date}</p><p><strong>Reported by:</strong> {selectedItem.owner}</p></div>
            <button className="primary-btn" onClick={() => { setNotifications([`You showed interest in ${selectedItem.name}`, ...notifications]); setSelectedItem(null); }}>I'm interested</button>
          </div>
        </div>
      )}
    </div>
  );
}