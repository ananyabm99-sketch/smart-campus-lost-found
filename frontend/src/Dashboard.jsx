import { useMemo, useState } from "react";
import "./Dashboard.css";

const sampleItems = [
  { id: 1, name: "Black Wallet", category: "Accessories", location: "Library", date: "2026-12-05", status: "Lost", description: "Black leather wallet with college ID.", owner: "Rahul", ownerEmail: "rahul@college.edu" },
  { id: 2, name: "Blue Water Bottle", category: "Personal Items", location: "Canteen", date: "2026-12-04", status: "Found", description: "Blue bottle found near the canteen.", owner: "Ananya", ownerEmail: "ananya@college.edu" },
  { id: 3, name: "Scientific Calculator", category: "Electronics", location: "Block B", date: "2026-12-03", status: "Found", description: "Calculator found in classroom.", owner: "Kiran", ownerEmail: "kiran@college.edu" },
  { id: 4, name: "Wireless Earbuds", category: "Electronics", location: "Auditorium", date: "2026-12-02", status: "Lost", description: "White wireless earbuds in a case.", owner: "Priya", ownerEmail: "priya@college.edu" }
];

const categories = [
  "Electronics", "Accessories", "Books & Notes",
  "Personal Items", "Documents", "Other"
];

const initialNotifications = [
  { id: 1, title: "Welcome to TROVIO!", body: "Your campus lost-and-found workspace is ready.", read: false, date: new Date().toLocaleString() },
  { id: 2, title: "Explore campus items", body: "Browse reported lost and found items.", read: false, date: new Date().toLocaleString() }
];

export default function Dashboard({ user = "student@college.edu", onLogout }) {
  const firstName = user.split("@")[0] || "Student";

  const [activePage, setActivePage] = useState("overview");
  const [items, setItems] = useState(sampleItems);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [locationFilter, setLocationFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [selectedItem, setSelectedItem] = useState(null);
  const [editingItem, setEditingItem] = useState(null);

  const [notifications, setNotifications] = useState(initialNotifications);
  const [claims, setClaims] = useState([]);
  const [messages, setMessages] = useState([]);
  const [chatText, setChatText] = useState("");

  const [form, setForm] = useState({
    name: "",
    category: "Electronics",
    location: "",
    date: "",
    description: "",
    contact: "",
    privateClue: ""
  });

  const [profile, setProfile] = useState({
    name: firstName,
    email: user,
    studentId: "",
    department: "Computer Science",
    phone: "",
    campus: ""
  });

  const [imagePreview, setImagePreview] = useState("");
  const [message, setMessage] = useState("");
  const [claimAnswers, setClaimAnswers] = useState({
    identifyingDetails: "",
    approximateValue: "",
    proof: ""
  });

  const unreadCount = notifications.filter(n => !n.read).length;

  const addNotification = (title, body) => {
    setNotifications(previous => [{
      id: Date.now(),
      title,
      body,
      read: false,
      date: new Date().toLocaleString()
    }, ...previous]);
  };

  const updateForm = event => {
    const { name, value } = event.target;
    setForm(previous => ({ ...previous, [name]: value }));
  };

  const handleImageChange = event => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image must be smaller than 5 MB.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const resetForm = () => {
    setForm({
      name: "",
      category: "Electronics",
      location: "",
      date: "",
      description: "",
      contact: "",
      privateClue: ""
    });
    setImagePreview("");
    setEditingItem(null);
  };

  const submitReport = event => {
    event.preventDefault();

    const type = editingItem
      ? editingItem.status
      : activePage === "lost" ? "Lost" : "Found";

    if (editingItem) {
      setItems(previous => previous.map(item =>
        item.id === editingItem.id
          ? { ...item, ...form, image: imagePreview || item.image }
          : item
      ));
      setMessage("Your report has been updated.");
      addNotification("Report updated", `${form.name} was updated.`);
    } else {
      const newItem = {
        ...form,
        id: Date.now(),
        status: type,
        owner: profile.name,
        ownerEmail: user,
        image: imagePreview,
        createdAt: new Date().toISOString()
      };

      setItems(previous => [newItem, ...previous]);
      addNotification(
        `${type} report submitted`,
        `Your report for ${form.name} was submitted successfully.`
      );
      setMessage(`${type} item report submitted successfully!`);
    }

    resetForm();
    setActivePage("reports");
  };

  const startEdit = item => {
    setEditingItem(item);
    setForm({
      name: item.name,
      category: item.category,
      location: item.location,
      date: item.date,
      description: item.description,
      contact: item.contact || "",
      privateClue: item.privateClue || ""
    });
    setImagePreview(item.image || "");
    setActivePage(item.status === "Lost" ? "lost" : "found");
    setMessage("");
  };

  const deleteReport = item => {
    if (!window.confirm(`Delete your report for "${item.name}"?`)) return;
    setItems(previous => previous.filter(i => i.id !== item.id));
    addNotification("Report deleted", `${item.name} was removed.`);
  };

  const filteredItems = useMemo(() => items.filter(item => {
    const text = search.toLowerCase();
    const matchesText =
      item.name.toLowerCase().includes(text) ||
      item.location.toLowerCase().includes(text) ||
      item.category.toLowerCase().includes(text) ||
      item.description.toLowerCase().includes(text);

    return matchesText &&
      (statusFilter === "All" || item.status === statusFilter) &&
      (categoryFilter === "All" || item.category === categoryFilter) &&
      (!locationFilter || item.location.toLowerCase().includes(locationFilter.toLowerCase())) &&
      (!dateFilter || item.date === dateFilter);
  }), [items, search, statusFilter, categoryFilter, locationFilter, dateFilter]);

  const myReports = items.filter(item => item.ownerEmail === user);
  const myClaims = claims.filter(claim => claim.claimantEmail === user);

  const stats = [
    { label: "Total Items", value: items.length, icon: "▣" },
    { label: "Lost Items", value: items.filter(i => i.status === "Lost").length, icon: "−" },
    { label: "Found Items", value: items.filter(i => i.status === "Found").length, icon: "+" },
    { label: "Unread Notifications", value: unreadCount, icon: "♧" }
  ];

  const renderItems = list => (
    <div className="items-grid">
      {list.length === 0 ? (
        <div className="empty-state">
          <span>⌕</span>
          <h3>No items found</h3>
          <p>Try another search or check back later.</p>
        </div>
      ) : list.map(item => (
        <article className="item-card" key={item.id}>
          <div className="item-card-top">
            <span className={`status-pill ${item.status.toLowerCase()}`}>
              {item.status}
            </span>
            <span className="item-category">{item.category}</span>
          </div>

          {item.image
            ? <img src={item.image} alt={item.name} className="item-photo" />
            : <div className="item-placeholder">▣</div>
          }

          <h3>{item.name}</h3>
          <p>{item.description}</p>
          <div className="item-meta">
            <span>⌖ {item.location}</span>
            <span>◷ {item.date || "Date not given"}</span>
          </div>

          <button className="outline-btn" onClick={() => setSelectedItem(item)}>
            View Details
          </button>
        </article>
      ))}
    </div>
  );

  const renderOverview = () => (
    <>
      <div className="welcome-banner">
        <div>
          <span className="eyebrow">YOUR CAMPUS, CONNECTED</span>
          <h2>Welcome back, {profile.name}!</h2>
          <p>Let's make sure every lost item finds its way home.</p>
          <button className="banner-btn" onClick={() => setActivePage("lost")}>
            + Report an Item
          </button>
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
            <div><h2>Recent Campus Items</h2><p>Recently reported items</p></div>
            <button className="text-btn" onClick={() => setActivePage("browse")}>View all →</button>
          </div>
          {renderItems(items.slice(0, 3))}
        </section>

        <section className="tro-card quick-actions">
          <h2>Quick Actions</h2>
          <p>What would you like to do today?</p>
          <button onClick={() => setActivePage("lost")}>− Report Lost Item</button>
          <button onClick={() => setActivePage("found")}>+ Report Found Item</button>
          <button onClick={() => setActivePage("browse")}>⌕ Browse Items</button>
          <button onClick={() => setActivePage("matches")}>✧ View Smart Matches</button>
          <button onClick={() => setActivePage("claims")}>✓ My Claims</button>
        </section>
      </div>
    </>
  );

  const renderBrowse = () => (
    <section className="tro-card">
      <div className="section-heading">
        <div><h2>Browse Campus Items</h2><p>Search and filter reported items.</p></div>
      </div>

      <div className="search-toolbar">
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search name, description, category or location..."
        />
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option>All</option><option>Lost</option><option>Found</option>
        </select>
        <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
          <option>All</option>
          {categories.map(category => <option key={category}>{category}</option>)}
        </select>
        <input
          value={locationFilter}
          onChange={e => setLocationFilter(e.target.value)}
          placeholder="Filter location"
        />
        <input type="date" value={dateFilter} onChange={e => setDateFilter(e.target.value)} />
        <button className="outline-btn" onClick={() => {
          setSearch("");
          setStatusFilter("All");
          setCategoryFilter("All");
          setLocationFilter("");
          setDateFilter("");
        }}>Reset</button>
      </div>

      {renderItems(filteredItems)}
    </section>
  );

  const renderReportForm = () => (
    <section className="tro-card report-card">
      <div className="section-heading">
        <div>
          <h2>{editingItem ? "Edit Report" : activePage === "lost" ? "Report a Lost Item" : "Report a Found Item"}</h2>
          <p>Provide accurate details to help reunite items with their owners.</p>
        </div>
      </div>

      {message && <div className="success-message">{message}</div>}

      <form onSubmit={submitReport} className="report-form">
        <label>Item Name *
          <input name="name" value={form.name} onChange={updateForm} required maxLength="80" placeholder="e.g. Black wallet" />
        </label>

        <label>Category *
          <select name="category" value={form.category} onChange={updateForm} required>
            {categories.map(category => <option key={category}>{category}</option>)}
          </select>
        </label>

        <label>Location *
          <input name="location" value={form.location} onChange={updateForm} required maxLength="100" placeholder="Where was it lost or found?" />
        </label>

        <label>Date *
          <input type="date" name="date" value={form.date} onChange={updateForm} required max={new Date().toISOString().slice(0, 10)} />
        </label>

        <label className="full-field">Description *
          <textarea name="description" value={form.description} onChange={updateForm} required maxLength="1000" placeholder="Describe colour, brand and visible features..." rows="4" />
        </label>

        <label className="full-field">Private ownership clue (not shown publicly)
          <input name="privateClue" value={form.privateClue} onChange={updateForm} placeholder="A detail only the real owner would know" />
        </label>

        <label className="full-field">Contact Information
          <input name="contact" value={form.contact} onChange={updateForm} placeholder="College email or phone (optional)" />
        </label>

        <label className="full-field">Upload Item Photograph
          <input type="file" accept="image/*" onChange={handleImageChange} />
          {imagePreview && <img src={imagePreview} alt="Selected item" className="report-image-preview" />}
          <small>Maximum image size: 5 MB. Demo preview only.</small>
        </label>

        <button className="primary-btn" type="submit">
          {editingItem ? "Save Changes" : "Submit Report"}
        </button>
        {editingItem && <button type="button" className="outline-btn" onClick={resetForm}>Cancel Edit</button>}
      </form>
    </section>
  );

  const renderReports = () => (
    <section className="tro-card">
      <div className="section-heading">
        <div><h2>My Reports</h2><p>Reports submitted by your account in this session.</p></div>
      </div>
      {myReports.length === 0
        ? <div className="empty-state"><h3>No reports yet</h3><p>Your submitted reports will appear here.</p></div>
        : <div className="items-grid">
            {myReports.map(item => (
              <article className="item-card" key={item.id}>
                <span className={`status-pill ${item.status.toLowerCase()}`}>{item.status}</span>
                {item.image && <img src={item.image} alt={item.name} className="item-photo" />}
                <h3>{item.name}</h3>
                <p>{item.description}</p>
                <p>⌖ {item.location} · {item.date}</p>
                <button className="outline-btn" onClick={() => setSelectedItem(item)}>View</button>
                <button className="outline-btn" onClick={() => startEdit(item)}>Edit</button>
                <button className="outline-btn" onClick={() => deleteReport(item)}>Delete</button>
              </article>
            ))}
          </div>
      }
    </section>
  );
  const submitClaim = event => {
    event.preventDefault();

    if (!selectedItem || selectedItem.status !== "Found") return;

    const alreadyClaimed = claims.some(
      claim => claim.itemId === selectedItem.id &&
        claim.claimantEmail === user
    );

    if (alreadyClaimed) {
      alert("You have already submitted a claim for this item.");
      return;
    }

    const newClaim = {
      id: Date.now(),
      itemId: selectedItem.id,
      itemName: selectedItem.name,
      claimantEmail: user,
      claimantName: profile.name,
      answers: { ...claimAnswers },
      status: "Pending Verification",
      date: new Date().toLocaleString()
    };

    setClaims(previous => [newClaim, ...previous]);

    addNotification(
      "Claim submitted",
      `Your claim for ${selectedItem.name} is awaiting verification.`
    );

    setClaimAnswers({
      identifyingDetails: "",
      approximateValue: "",
      proof: ""
    });

    setSelectedItem(null);
    setActivePage("claims");
  };

  const renderMatches = () => {
    const lostItems = items.filter(item => item.status === "Lost");

    return (
      <section className="tro-card">
        <div className="section-heading">
          <div>
            <h2>Smart Matches</h2>
            <p>Possible matches between lost and found items.</p>
          </div>
          <span className="demo-tag">DEMO</span>
        </div>

        <div className="match-notice">
          These are preliminary suggestions based on category and location.
          Actual intelligent matching will be handled by your backend.
        </div>

        {lostItems.length === 0 ? (
          <div className="empty-state">
            <h3>No lost items available</h3>
            <p>Possible matches will appear when lost reports are submitted.</p>
          </div>
        ) : lostItems.map(lost => {
          const possibleMatches = items.filter(found =>
            found.status === "Found" &&
            found.category === lost.category &&
            found.id !== lost.id
          );

          return (
            <div className="match-card" key={lost.id}>
              <div>
                <span className="status-pill lost">LOST</span>
                <h3>{lost.name}</h3>
                <p>{lost.category}</p>
                <p>{lost.location}</p>
              </div>

              <div className="match-arrow">⇄</div>

              <div>
                {possibleMatches.length > 0 ? (
                  possibleMatches.map(found => (
                    <div key={found.id} className="match-result">
                      <span className="status-pill found">FOUND</span>
                      <h3>{found.name}</h3>
                      <p>{found.category}</p>
                      <p>{found.location}</p>
                      <button
                        className="outline-btn"
                        onClick={() => setSelectedItem(found)}
                      >
                        View Possible Match
                      </button>
                    </div>
                  ))
                ) : (
                  <>
                    <h3>No possible match yet</h3>
                    <p>Check again when new items are reported.</p>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </section>
    );
  };

  const renderClaims = () => (
    <section className="tro-card">
      <div className="section-heading">
        <div>
          <h2>My Claims</h2>
          <p>Track the items you have requested to claim.</p>
        </div>
      </div>

      {myClaims.length === 0 ? (
        <div className="empty-state">
          <span>✓</span>
          <h3>No claims submitted</h3>
          <p>Browse found items and submit a claim if an item belongs to you.</p>
          <button className="primary-btn" onClick={() => setActivePage("browse")}>
            Browse Found Items
          </button>
        </div>
      ) : (
        <div className="claims-list">
          {myClaims.map(claim => (
            <article className="claim-card" key={claim.id}>
              <h3>{claim.itemName}</h3>
              <span className="status-pill pending">{claim.status}</span>
              <p><strong>Claim ID:</strong> {claim.id}</p>
              <p><strong>Submitted:</strong> {claim.date}</p>
              <p><strong>Ownership details:</strong> {claim.answers.identifyingDetails}</p>
              <p><strong>Estimated value:</strong> {claim.answers.approximateValue || "Not provided"}</p>
              <p className="muted-text">
                Your claim is pending staff verification. Final approval
                and handover must be handled securely by the backend.
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );

  const markNotificationRead = id => {
    setNotifications(previous => previous.map(note =>
      note.id === id ? { ...note, read: true } : note
    ));
  };

  const renderNotifications = () => (
    <section className="tro-card">
      <div className="section-heading">
        <div>
          <h2>Notifications</h2>
          <p>Updates about your reports and claims.</p>
        </div>
        <button
          className="text-btn"
          onClick={() => setNotifications([])}
        >
          Clear All
        </button>
      </div>

      {notifications.length === 0 ? (
        <div className="empty-state">
          <h3>You're all caught up!</h3>
          <p>No notifications available.</p>
        </div>
      ) : (
        notifications.map(note => (
          <div
            className={`notification-row ${note.read ? "read" : "unread"}`}
            key={note.id}
          >
            <span>♧</span>
            <div className="notification-content">
              <strong>{note.title}</strong>
              <p>{note.body}</p>
              <small>{note.date}</small>
            </div>
            {!note.read && (
              <button
                className="text-btn"
                onClick={() => markNotificationRead(note.id)}
              >
                Mark Read
              </button>
            )}
          </div>
        ))
      )}
    </section>
  );

  const sendMessage = event => {
    event.preventDefault();

    if (!chatText.trim()) return;

    setMessages(previous => [
      ...previous,
      {
        id: Date.now(),
        sender: profile.name,
        text: chatText.trim(),
        date: new Date().toLocaleTimeString()
      }
    ]);

    setChatText("");
  };

  const renderMessages = () => (
    <section className="tro-card">
      <div className="section-heading">
        <div>
          <h2>Messages</h2>
          <p>Demo conversation interface for campus communication.</p>
        </div>
        <span className="demo-tag">DEMO</span>
      </div>

      <div className="match-notice">
        Messages are stored only in this browser session. Real-time
        messaging and secure communication require backend integration.
      </div>

      <div className="chat-window">
        {messages.length === 0 ? (
          <div className="empty-state">
            <h3>No messages yet</h3>
            <p>Your conversations will appear here.</p>
          </div>
        ) : messages.map(msg => (
          <div className="chat-message" key={msg.id}>
            <strong>{msg.sender}</strong>
            <p>{msg.text}</p>
            <small>{msg.date}</small>
          </div>
        ))}
      </div>

      <form className="chat-form" onSubmit={sendMessage}>
        <input
          value={chatText}
          onChange={event => setChatText(event.target.value)}
          placeholder="Type your message..."
          maxLength="500"
        />
        <button className="primary-btn" type="submit">Send</button>
      </form>
    </section>
  );
  const renderProfile = () => (
    <section className="tro-card profile-card">
      <div className="profile-avatar">
        {profile.name.charAt(0).toUpperCase()}
      </div>

      <h2>{profile.name}</h2>
      <p>{profile.email}</p>

      <form
        className="report-form profile-edit-form"
        onSubmit={event => {
          event.preventDefault();
          addNotification("Profile updated", "Your profile details were updated.");
          setMessage("Profile updated successfully!");
        }}
      >
        <label>Full Name
          <input
            value={profile.name}
            onChange={event => setProfile({ ...profile, name: event.target.value })}
            required
          />
        </label>

        <label>Student ID
          <input
            value={profile.studentId}
            onChange={event => setProfile({ ...profile, studentId: event.target.value })}
            placeholder="Enter your student ID"
          />
        </label>

        <label>Department
          <input
            value={profile.department}
            onChange={event => setProfile({ ...profile, department: event.target.value })}
          />
        </label>

        <label>Phone Number
          <input
            type="tel"
            value={profile.phone}
            onChange={event => setProfile({ ...profile, phone: event.target.value })}
            placeholder="Enter phone number"
          />
        </label>

        <label className="full-field">Campus
          <input
            value={profile.campus}
            onChange={event => setProfile({ ...profile, campus: event.target.value })}
            placeholder="Enter your college or campus"
          />
        </label>

        <label className="full-field">College Email
          <input value={profile.email} disabled />
        </label>

        <button type="submit" className="primary-btn">Save Profile</button>
      </form>

      {message && <div className="success-message">{message}</div>}
    </section>
  );

  const menu = [
    { id: "overview", label: "Overview", icon: "⌂" },
    { id: "browse", label: "Browse Items", icon: "⌕" },
    { id: "lost", label: "Report Lost", icon: "−" },
    { id: "found", label: "Report Found", icon: "+" },
    { id: "reports", label: "My Reports", icon: "▤" },
    { id: "matches", label: "Smart Matches", icon: "✧" },
    { id: "claims", label: "My Claims", icon: "✓" },
    { id: "notifications", label: "Notifications", icon: "♧" },
    { id: "messages", label: "Messages", icon: "✉" },
    { id: "profile", label: "My Profile", icon: "○" }
  ];

  const pageTitles = {
    overview: "Overview",
    browse: "Browse Items",
    lost: "Report Lost",
    found: "Report Found",
    reports: "My Reports",
    matches: "Smart Matches",
    claims: "My Claims",
    notifications: "Notifications",
    messages: "Messages",
    profile: "My Profile"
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
    messages: renderMessages,
    profile: renderProfile
  };

  return (
    <div className="tro-dashboard">

      <aside className="tro-sidebar">
        <div className="tro-brand">
          <div className="brand-mark">T</div>
          <div>
            <h2>TROVIO</h2>
            <small>CAMPUS LOST & FOUND</small>
          </div>
        </div>

        <div className="sidebar-user">
          <div className="user-avatar">
            {profile.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <strong>{profile.name}</strong>
            <small>Student Account</small>
          </div>
        </div>

        <nav className="tro-navigation">
          <span className="nav-label">WORKSPACE</span>

          {menu.map(item => (
            <button
              key={item.id}
              className={activePage === item.id ? "nav-item active" : "nav-item"}
              onClick={() => {
                setActivePage(item.id);
                setMessage("");
                setSelectedItem(null);
              }}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}

              {item.id === "notifications" && unreadCount > 0 && (
                <span className="nav-count">{unreadCount}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="help-box">
            <strong>Need help?</strong>
            <p>Contact your campus administrator.</p>
          </div>

          <button className="logout-btn" onClick={onLogout}>
            ↪ Sign Out
          </button>
        </div>
      </aside>

      <main className="tro-main">
        <header className="tro-topbar">
          <div>
            <span className="breadcrumb">TROVIO / </span>
            <strong>{pageTitles[activePage]}</strong>
          </div>

          <div className="topbar-actions">
            <button
              className="icon-btn"
              onClick={() => setActivePage("notifications")}
            >
              ♧
              {unreadCount > 0 && <span className="notification-dot" />}
            </button>

            <div className="top-user">
              <div className="user-avatar small">
                {profile.name.charAt(0).toUpperCase()}
              </div>
              <span>{profile.name}</span>
            </div>
          </div>
        </header>

        <div className="tro-page-content">
          <div className="page-heading">
            <div>
              <span className="eyebrow">STUDENT WORKSPACE</span>
              <h1>{pageTitles[activePage]}</h1>
            </div>
            <span className="campus-chip">● Campus Portal</span>
          </div>

          {pageContent[activePage]()}
        </div>
      </main>

      {selectedItem && (
        <div
          className="modal-backdrop"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="item-modal"
            onClick={event => event.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setSelectedItem(null)}
            >
              ×
            </button>

            <span className={`status-pill ${selectedItem.status.toLowerCase()}`}>
              {selectedItem.status}
            </span>

            {selectedItem.image && (
              <img
                src={selectedItem.image}
                alt={selectedItem.name}
                className="item-photo"
              />
            )}

            <h2>{selectedItem.name}</h2>
            <p>{selectedItem.description}</p>

            <div className="modal-details">
              <p><strong>Category:</strong> {selectedItem.category}</p>
              <p><strong>Location:</strong> {selectedItem.location}</p>
              <p><strong>Date:</strong> {selectedItem.date}</p>
              <p><strong>Reported by:</strong> {selectedItem.owner}</p>
            </div>

            {selectedItem.status === "Found" &&
              selectedItem.ownerEmail !== user && (
                <form className="claim-form" onSubmit={submitClaim}>
                  <h3>Claim This Item</h3>
                  <p>Answer these questions to help verify ownership.</p>

                  <label>Describe a unique identifying detail *
                    <textarea
                      required
                      value={claimAnswers.identifyingDetails}
                      onChange={event => setClaimAnswers({
                        ...claimAnswers,
                        identifyingDetails: event.target.value
                      })}
                      placeholder="Describe a detail only the owner would know"
                    />
                  </label>

                  <label>Approximate value (optional)
                    <input
                      value={claimAnswers.approximateValue}
                      onChange={event => setClaimAnswers({
                        ...claimAnswers,
                        approximateValue: event.target.value
                      })}
                      placeholder="Example: ₹500"
                    />
                  </label>

                  <label>Additional ownership proof (optional)
                    <textarea
                      value={claimAnswers.proof}
                      onChange={event => setClaimAnswers({
                        ...claimAnswers,
                        proof: event.target.value
                      })}
                      placeholder="Mention any additional proof"
                    />
                  </label>

                  <button type="submit" className="primary-btn">
                    Submit Claim
                  </button>
                </form>
              )}

            {selectedItem.status === "Lost" && (
              <p className="muted-text">
                This item has been reported as lost. Check Smart Matches
                for possible found-item reports.
              </p>
            )}

            {selectedItem.ownerEmail === user && (
              <p className="muted-text">
                This is your own report.
              </p>
            )}
          </div>
        </div>
      )}

    </div>
  );
}