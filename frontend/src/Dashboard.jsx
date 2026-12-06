import { useMemo, useState } from "react";
import "./Dashboard.css";
import StaffAdminDashboard from "./StaffAdminDashboard";

const sampleItems = [
  {
    id: 1,
    name: "Black Wallet",
    category: "Accessories",
    location: "Library",
    date: "2026-12-05",
    time: "10:30",
    status: "Lost",
    description: "Black leather wallet with college ID.",
    owner: "Rahul",
    ownerEmail: "rahul@college.edu"
  },
  {
    id: 2,
    name: "Blue Water Bottle",
    category: "Personal Items",
    location: "Canteen",
    date: "2026-12-04",
    time: "12:15",
    status: "Found",
    description: "Blue bottle found near the canteen.",
    owner: "Ananya",
    ownerEmail: "ananya@college.edu"
  },
  {
    id: 3,
    name: "Scientific Calculator",
    category: "Electronics",
    location: "Block B",
    date: "2026-12-03",
    time: "09:45",
    status: "Found",
    description: "Calculator found in classroom.",
    owner: "Kiran",
    ownerEmail: "kiran@college.edu"
  },
  {
    id: 4,
    name: "Wireless Earbuds",
    category: "Electronics",
    location: "Auditorium",
    date: "2026-12-02",
    time: "14:20",
    status: "Lost",
    description: "White wireless earbuds in a case.",
    owner: "Priya",
    ownerEmail: "priya@college.edu"
  }
];

const categories = [
  "Electronics",
  "Accessories",
  "Books & Notes",
  "Personal Items",
  "Documents",
  "Other"
];

const initialNotifications = [
  {
    id: 1,
    title: "Welcome to TROVIO!",
    body: "Your campus lost-and-found workspace is ready.",
    read: false,
    date: new Date().toLocaleString()
  },
  {
    id: 2,
    title: "Explore campus items",
    body: "Browse reported lost and found items.",
    read: false,
    date: new Date().toLocaleString()
  }
];

export default function Dashboard({
  user = "",studentId="",
  onLogout
}) {

  const [activePage, setActivePage] = useState("overview");
  const [items, setItems] = useState(sampleItems);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [locationFilter, setLocationFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");

  const [selectedItem, setSelectedItem] = useState(null);
  const [editingItem, setEditingItem] = useState(null);

  const [notifications, setNotifications] =
    useState(initialNotifications);

  const [claims, setClaims] = useState([]);
  const [messages, setMessages] = useState([]);
  const [chatText, setChatText] = useState("");

  const [form, setForm] = useState({
    name: "",
    category: "Electronics",
    location: "",
    date: "",
    time: "",
    description: "",
    contact: "",
    privateClue: ""
  });

  const [profile, setProfile] = useState({
    name: "",
    email: user,
    studentId: studentId,
    department: "",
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

  const unreadCount = notifications.filter(
    n => !n.read
  ).length;

  const addNotification = (title, body) => {
    setNotifications(previous => [
      {
        id: Date.now(),
        title,
        body,
        read: false,
        date: new Date().toLocaleString()
      },
      ...previous
    ]);
  };

  const updateForm = event => {
    const { name, value } = event.target;

    setForm(previous => ({
      ...previous,
      [name]: value
    }));
  };

  // Handle image selection and camera capture
  const handleImageChange = event => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image must be smaller than 5 MB.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setImagePreview(reader.result);
    };

    reader.readAsDataURL(file);
  };

  const resetForm = () => {
    setForm({
      name: "",
      category: "Electronics",
      location: "",
      date: "",
      time: "",
      description: "",
      contact: "",
      privateClue: ""
    });

    setImagePreview("");
    setEditingItem(null);
    setMessage("");
  };

  const submitReport = event => {
    event.preventDefault();

    const type = editingItem
      ? editingItem.status
      : activePage === "lost"
        ? "Lost"
        : "Found";

    if (editingItem) {
      setItems(previous =>
        previous.map(item =>
          item.id === editingItem.id
            ? {
                ...item,
                ...form,
                image: imagePreview || item.image
              }
            : item
        )
      );

      setMessage("Your report has been updated.");

      addNotification(
        "Report updated",
        `${form.name} was updated successfully.`
      );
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

      setItems(previous => [
        newItem,
        ...previous
      ]);

      addNotification(
        `${type} report submitted`,
        `Your report for ${form.name} was submitted successfully.`
      );

      setMessage(
        `${type} item report submitted successfully!`
      );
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
      time: item.time || "",
      description: item.description,
      contact: item.contact || "",
      privateClue: item.privateClue || ""
    });

    setImagePreview(item.image || "");

    setActivePage(
      item.status === "Lost" ? "lost" : "found"
    );

    setMessage("");
  };

  const deleteReport = item => {
    if (
      !window.confirm(
        `Delete your report for "${item.name}"?`
      )
    ) {
      return;
    }

    setItems(previous =>
      previous.filter(i => i.id !== item.id)
    );

    addNotification(
      "Report deleted",
      `${item.name} was removed.`
    );
  };

  const filteredItems = useMemo(
    () =>
      items.filter(item => {
        const name = String(item.name ?? "").toLowerCase();
        const location = String(item.location ?? "").toLowerCase();
        const category = String(item.category ?? "").toLowerCase();
        const description = String(item.description ?? "").toLowerCase();
        const status = String(item.status ?? "");
        const date = String(item.date ?? "");

        const text = search.toLowerCase();

        const matchesText =
          name.includes(text) ||
          location.includes(text) ||
          category.includes(text) ||
          description.includes(text);

        return (
          matchesText &&
          (statusFilter === "All" || status === statusFilter) &&
          (categoryFilter === "All" ||
            category === categoryFilter.toLowerCase()) &&
          (!locationFilter ||
            location.includes(locationFilter.toLowerCase())) &&
          (!dateFilter || date === dateFilter)
        );
      }),
    [
      items,
      search,
      statusFilter,
      categoryFilter,
      locationFilter,
      dateFilter
    ]
  );

  const myReports = items.filter(
    item => item.ownerEmail === user
  );

  const myClaims = claims.filter(
    claim => claim.claimantEmail === user
  );

  const stats = [
    {
      label: "Total Items",
      value: items.length,
      icon: "▣"
    },
    {
      label: "Lost Items",
      value: items.filter(i => i.status === "Lost").length,
      icon: "−"
    },
    {
      label: "Found Items",
      value: items.filter(i => i.status === "Found").length,
      icon: "+"
    },
    {
      label: "Unread Notifications",
      value: unreadCount,
      icon: "♧"
    }
  ];
  const renderItems = list => (
    <div className="items-grid">
      {list.length === 0 ? (
        <div className="empty-state">
          <span>⌕</span>
          <h3>No items found</h3>
          <p>Try another search or check back later.</p>
        </div>
      ) : (
        list.map(item => (
          <article className="item-card" key={item.id}>
            <div className="item-card-top">
              <span
                className={`status-pill ${String(
                  item.status ?? "unknown"
                ).toLowerCase()}`}
              >
                {item.status ?? "Unknown"}
              </span>

              <span className="item-category">
                {item.category}
              </span>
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

            <button
              className="outline-btn"
              onClick={() => setSelectedItem(item)}
            >
              View Details
            </button>
          </article>
        ))
      )}
    </div>
  );

  const renderOverview = () => (
    <>
      <div className="welcome-banner">
        <div>
          <span className="eyebrow">
            YOUR CAMPUS, CONNECTED
          </span>

          <h2>Welcome back, {profile.name}!</h2>

          <p>
            Let's make sure every lost item finds its way home.
          </p>

          <button
            className="banner-btn"
            onClick={() => setActivePage("lost")}
          >
            + Report an Item
          </button>
        </div>

        <div className="banner-art">⌕</div>
      </div>

      <div className="stats-grid">
        {stats.map(stat => (
          <div className="stat-card" key={stat.label}>
            <div className="stat-icon">
              {stat.icon}
            </div>

            <div>
              <p>{stat.label}</p>
              <h2>{stat.value}</h2>
            </div>
          </div>
        ))}
      </div>

      <div className="content-two-column">
        <section className="tro-card claims-page-card">
          <div className="section-heading">
            <div>
              <h2>Recent Campus Items</h2>
              <p>Recently reported items</p>
            </div>

            <button
              className="text-btn"
              onClick={() => setActivePage("browse")}
            >
              View all →
            </button>
          </div>

          {renderItems(items.slice(0, 3))}
        </section>

        <section className="tro-card quick-actions">
          <h2>Quick Actions</h2>

          <p>What would you like to do today?</p>

          <button onClick={() => setActivePage("lost")}>
            − Report Lost Item
          </button>

          <button onClick={() => setActivePage("found")}>
            + Report Found Item
          </button>

          <button onClick={() => setActivePage("browse")}>
            ⌕ Browse Items
          </button>

          <button onClick={() => setActivePage("claims")}>
            ✓ My Claims
          </button>
        </section>
      </div>
    </>
  );

  const renderBrowse = () => (
    <section className="tro-card">
      <div className="section-heading">
        <div>
          <h2>Browse Campus Items</h2>
          <p>Search and filter reported items.</p>
        </div>
      </div>

      <div className="search-toolbar">
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search name, description, category or location..."
        />

        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
        >
          <option>All</option>
          <option>Lost</option>
          <option>Found</option>
        </select>

        <select
          value={categoryFilter}
          onChange={e => setCategoryFilter(e.target.value)}
        >
          <option>All</option>

          {categories.map(category => (
            <option key={category}>{category}</option>
          ))}
        </select>

        <input
          value={locationFilter}
          onChange={e => setLocationFilter(e.target.value)}
          placeholder="Filter location"
        />

        <input
          type="date"
          value={dateFilter}
          onChange={e => setDateFilter(e.target.value)}
        />

        <button
          className="outline-btn"
          onClick={() => {
            setSearch("");
            setStatusFilter("All");
            setCategoryFilter("All");
            setLocationFilter("");
            setDateFilter("");
          }}
        >
          Reset
        </button>
      </div>

      {renderItems(filteredItems)}
    </section>
  );
  const renderReportForm = () => (
    <section className="tro-card report-card">
      <div className="section-heading">
        <div>
          <h2>
            {editingItem
              ? "Edit Report"
              : activePage === "lost"
                ? "Report a Lost Item"
                : "Report a Found Item"}
          </h2>

          <p>
            Provide accurate details to help reunite items
            with their owners.
          </p>
        </div>
      </div>

      {message && (
        <div className="success-message">
          {message}
        </div>
      )}

      <form
        onSubmit={submitReport}
        className="report-form"
      >
        <label>
          Item Name *
          <input
            name="name"
            value={form.name}
            onChange={updateForm}
            required
            maxLength="80"
            placeholder="e.g. Black wallet"
          />
        </label>

        <label>
          Category *
          <select
            name="category"
            value={form.category}
            onChange={updateForm}
            required
          >
            {categories.map(category => (
              <option key={category}>
                {category}
              </option>
            ))}
          </select>
        </label>

        <label>
          Location *
          <input
            name="location"
            value={form.location}
            onChange={updateForm}
            required
            maxLength="100"
            placeholder="Where was it lost or found?"
          />
        </label>

        <label>
          Date *
          <input
            type="date"
            name="date"
            value={form.date}
            onChange={updateForm}
            required
            max={new Date().toISOString().slice(0, 10)}
          />
        </label>

        <label>
          Exact Time *
          <input
            type="time"
            name="time"
            value={form.time}
            onChange={updateForm}
            required
          />
        </label>

        <label className="full-field">
          Description *
          <textarea
            name="description"
            value={form.description}
            onChange={updateForm}
            required
            maxLength="1000"
            placeholder="Describe colour, brand and visible features..."
            rows="4"
          />
        </label>

        <label className="full-field">
          Private Ownership Clue
          <small>
            This information will not be shown publicly.
          </small>

          <input
            name="privateClue"
            value={form.privateClue}
            onChange={updateForm}
            placeholder="A detail only the real owner would know"
          />
        </label>

        <label className="full-field">
          Contact Information

          <input
            name="contact"
            value={form.contact}
            onChange={updateForm}
            placeholder="College email or phone (optional)"
          />
        </label>

        <div className="full-field image-upload-section">
          <h3>Item Photograph</h3>

          <p>
            Upload an existing image or take a new photograph
            using your camera.
          </p>

          <div className="image-upload-actions">
            <label className="outline-btn image-action-btn">
              <span>▧ Choose Image</span>

              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                hidden
              />
            </label>

            <label className="outline-btn image-action-btn">
              <span>📷 Take Photo</span>

              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleImageChange}
                hidden
              />
            </label>
          </div>

          {imagePreview && (
            <div className="image-preview-container">
              <img
                src={imagePreview}
                alt="Selected item"
                className="report-image-preview"
              />

              <button
                type="button"
                className="outline-btn"
                onClick={() => setImagePreview("")}
              >
                Remove Image
              </button>
            </div>
          )}

          <small>
            Maximum image size: 5 MB.
          </small>
        </div>

        <button
          className="primary-btn"
          type="submit"
        >
          {editingItem
            ? "Save Changes"
            : "Submit Report"}
        </button>

        {editingItem && (
          <button
            type="button"
            className="outline-btn"
            onClick={resetForm}
          >
            Cancel Edit
          </button>
        )}
      </form>
    </section>
  );
  const renderReports = () => (
    <section className="tro-card">
      <div className="section-heading">
        <div>
          <h2>My Reports</h2>
          <p>
            Reports submitted by your account in this session.
          </p>
        </div>
      </div>

      {myReports.length === 0 ? (
        <div className="empty-state">
          <h3>No reports yet</h3>
          <p>
            Your submitted reports will appear here.
          </p>
        </div>
      ) : (
        <div className="items-grid">
          {myReports.map(item => (
            <article className="item-card" key={item.id}>
              <span
                className={`status-pill ${item.status.toLowerCase()}`}
              >
                {item.status}
              </span>

              {item.image && (
                <img
                  src={item.image}
                  alt={item.name}
                  className="item-photo"
                />
              )}

              <h3>{item.name}</h3>
              <p>{item.description}</p>

              <p>
                ⌖ {item.location}
              </p>

              <p>
                ◷ {item.date} at {item.time || "Not specified"}
              </p>

              <button
                className="outline-btn"
                onClick={() => setSelectedItem(item)}
              >
                View
              </button>

              <button
                className="outline-btn"
                onClick={() => startEdit(item)}
              >
                Edit
              </button>

              <button
                className="outline-btn"
                onClick={() => deleteReport(item)}
              >
                Delete
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );

  const submitClaim = event => {
    event.preventDefault();

    if (!selectedItem || selectedItem.status !== "Found") {
      return;
    }

    const alreadyClaimed = claims.some(
      claim =>
        claim.itemId === selectedItem.id &&
        claim.claimantEmail === user
    );

    if (alreadyClaimed) {
      alert(
        "You have already submitted a claim for this item."
      );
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

    setClaims(previous => [
      newClaim,
      ...previous
    ]);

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

  const renderClaims = () => (
    <section className="tro-card">
      <div className="section-heading">
        <div>
          <h2>My Claims</h2>
          <p>
            Track the items you have requested to claim.
          </p>
        </div>
      </div>

      {myClaims.length === 0 ? (
        <div className="empty-state">
          <span>✓</span>

          <h3>No claims submitted</h3>

          <p>
            Browse found items and submit a claim
            if an item belongs to you.
          </p>

          <button
            className="primary-btn"
            onClick={() => setActivePage("browse")}
          >
            Browse Found Items
          </button>
        </div>
      ) : (
        <div className="claims-list">
          {myClaims.map(claim => (
            <article
              className="claim-card"
              key={claim.id}
            >
              <h3>{claim.itemName}</h3>

              <span className="status-pill pending">
                {claim.status}
              </span>

              <p>
                <strong>Claim ID:</strong> {claim.id}
              </p>

              <p>
                <strong>Submitted:</strong> {claim.date}
              </p>

              <p>
                <strong>Ownership details:</strong>{" "}
                {claim.answers.identifyingDetails}
              </p>

              <p>
                <strong>Estimated value:</strong>{" "}
                {claim.answers.approximateValue || "Not provided"}
              </p>

              <p>
                <strong>Proof:</strong>{" "}
                {claim.answers.proof || "Not provided"}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
  const markNotificationRead = id => {
    setNotifications(previous =>
      previous.map(note =>
        note.id === id
          ? { ...note, read: true }
          : note
      )
    );
  };

  const markAllNotificationsRead = () => {
    setNotifications(previous =>
      previous.map(note => ({
        ...note,
        read: true
      }))
    );
  };

  const deleteNotification = id => {
    setNotifications(previous =>
      previous.filter(note => note.id !== id)
    );
  };

  const renderNotifications = () => (
    <section className="tro-card">
      <div className="section-heading">
        <div>
          <h2>Notifications</h2>
          <p>
            Stay updated about your reports and claims.
          </p>
        </div>

        <button
          className="outline-btn"
          onClick={markAllNotificationsRead}
        >
          Mark All Read
        </button>
      </div>

      {notifications.length === 0 ? (
        <div className="empty-state">
          <h3>No notifications</h3>
          <p>
            You are all caught up!
          </p>
        </div>
      ) : (
        <div className="notifications-list">
          {notifications.map(note => (
            <article
              className={`notification-card ${
                note.read ? "read" : "unread"
              }`}
              key={note.id}
            >
              <div>
                <h3>{note.title}</h3>
                <p>{note.body}</p>

                <small>{note.date}</small>
              </div>

              <div className="notification-actions">
                {!note.read && (
                  <button
                    className="outline-btn"
                    onClick={() => markNotificationRead(note.id)}
                  >
                    Mark Read
                  </button>
                )}

                <button
                  className="outline-btn"
                  onClick={() => deleteNotification(note.id)}
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );

  const sendMessage = event => {
    event.preventDefault();

    if (!chatText.trim()) return;

    const newMessage = {
      id: Date.now(),
      sender: profile.name,
      senderEmail: user,
      text: chatText.trim(),
      date: new Date().toLocaleString()
    };

    setMessages(previous => [
      ...previous,
      newMessage
    ]);

    setChatText("");
  };

  const renderMessages = () => (
    <section className="tro-card">
      <div className="section-heading">
        <div>
          <h2>Messages</h2>
          <p>
            Your campus communication space.
          </p>
        </div>
      </div>

      <div className="messages-container">
        {messages.length === 0 ? (
          <div className="empty-state">
            <h3>No messages yet</h3>
            <p>
              Your messages will appear here.
            </p>
          </div>
        ) : (
          messages.map(msg => (
            <article
              className="message-card"
              key={msg.id}
            >
              <h4>{msg.sender}</h4>
              <p>{msg.text}</p>
              <small>{msg.date}</small>
            </article>
          ))
        )}
      </div>

      <form
        className="message-form"
        onSubmit={sendMessage}
      >
        <input
          type="text"
          value={chatText}
          onChange={event => setChatText(event.target.value)}
          placeholder="Write a message..."
          required
        />

        <button
          className="primary-btn"
          type="submit"
        >
          Send
        </button>
      </form>
    </section>
  );
  const updateProfile = event => {
    const { name, value } = event.target;

    setProfile(previous => ({
      ...previous,
      [name]: value
    }));
  };

  const saveProfile = event => {
    event.preventDefault();

    addNotification(
      "Profile updated",
      "Your profile details have been updated."
    );

    setMessage("Profile updated successfully!");
  };

  const renderProfile = () => (
    <section className="tro-card profile-page-card">
      <div className="section-heading">
        <div>
          <h2>My Profile</h2>
          <p>
            Manage your personal and college information.
          </p>
        </div>
      </div>

      {message && (
        <div className="success-message">
          {message}
        </div>
      )}

      <form
        className="report-form"
        onSubmit={saveProfile}
      >
        <label>
          Full Name *
          <input
          type="text"
            name="name"
            value={profile.name}
            onChange={updateProfile}
            placeholder="Enter your full name"
          />
        </label>

        <label>
          Email Address
          <input
            type="email"
            value={user}
            disabled
          />
        </label>

        <label>
          Student ID
          <input
          type="text"
            value={studentId}
            disabled
          />
        </label>

        <label>
          Department
          <input
            name="department"
            value={profile.department}
            onChange={updateProfile}
          />
        </label>

        <label>
          Phone Number
          <input
            type="tel"
            name="phone"
            value={profile.phone}
            onChange={updateProfile}
            placeholder="Enter phone number"
          />
        </label>

        <label>
          Campus
          <input
            name="campus"
            value={profile.campus}
            onChange={updateProfile}
            placeholder="Enter your campus"
          />
        </label>

        <button
          type="submit"
          className="primary-btn"
        >
          Save Profile
        </button>
      </form>
    </section>
  );

  const renderItemDetails = () => {
    if (!selectedItem) return null;

    const isFound = selectedItem.status === "Found";

    return (
      <div className="modal-overlay">
        <div className="modal-content">
          <button
            className="modal-close"
            onClick={() => setSelectedItem(null)}
          >
            ×
          </button>

          <h2>{selectedItem.name}</h2>

          <span
            className={`status-pill ${selectedItem.status.toLowerCase()}`}
          >
            {selectedItem.status}
          </span>

          {selectedItem.image && (
            <img
              src={selectedItem.image}
              alt={selectedItem.name}
              className="item-photo"
            />
          )}

          <p>
            <strong>Category:</strong>{" "}
            {selectedItem.category}
          </p>

          <p>
            <strong>Location:</strong>{" "}
            {selectedItem.location}
          </p>

          <p>
            <strong>Date:</strong>{" "}
            {selectedItem.date}
          </p>

          <p>
            <strong>Time:</strong>{" "}
            {selectedItem.time || "Not specified"}
          </p>

          <p>
            <strong>Description:</strong>{" "}
            {selectedItem.description}
          </p>

          <p>
            <strong>Reported by:</strong>{" "}
            {selectedItem.owner || "Student"}
          </p>

          {selectedItem.ownerEmail !== user && isFound && (
            <form
              className="claim-form"
              onSubmit={submitClaim}
            >
              <h3>Claim This Item</h3>

              <label>
                Identifying Details *
                <textarea
                  value={claimAnswers.identifyingDetails}
                  onChange={event =>
                    setClaimAnswers(previous => ({
                      ...previous,
                      identifyingDetails: event.target.value
                    }))
                  }
                  required
                  placeholder="Describe details that prove ownership"
                />
              </label>

              <label>
                Approximate Value
                <input
                  value={claimAnswers.approximateValue}
                  onChange={event =>
                    setClaimAnswers(previous => ({
                      ...previous,
                      approximateValue: event.target.value
                    }))
                  }
                  placeholder="Approximate value"
                />
              </label>

              <label>
                Additional Proof
                <textarea
                  value={claimAnswers.proof}
                  onChange={event =>
                    setClaimAnswers(previous => ({
                      ...previous,
                      proof: event.target.value
                    }))
                  }
                  placeholder="Any additional ownership proof"
                />
              </label>

              <button
                className="primary-btn"
                type="submit"
              >
                Submit Claim
              </button>
            </form>
          )}

          <button
            className="outline-btn"
            onClick={() => setSelectedItem(null)}
          >
            Close
          </button>
        </div>
      </div>
    );
  };
  const navigation = [
    { id: "overview", label: "Overview", icon: "⌂" },
    { id: "browse", label: "Browse Items", icon: "⌕" },
    { id: "lost", label: "Report Lost", icon: "−" },
    { id: "found", label: "Report Found", icon: "+" },
    { id: "reports", label: "My Reports", icon: "▣" },
    { id: "claims", label: "My Claims", icon: "✓" },
    { id: "notifications", label: "Notifications", icon: "♧" },
    { id: "messages", label: "Messages", icon: "✉" },
    { id: "profile", label: "My Profile", icon: "♙" }
  ];

  if (activePage === "staff") {
    return (
      <StaffAdminDashboard
        onLogout={() => setActivePage("overview")}
      />
    );
  }

  const renderActivePage = () => {
    switch (activePage) {
      case "overview":
        return renderOverview();

      case "browse":
        return renderBrowse();

      case "lost":
      case "found":
        return renderReportForm();

      case "reports":
        return renderReports();

      case "claims":
        return renderClaims();

      case "notifications":
        return renderNotifications();

      case "messages":
        return renderMessages();

      case "profile":
        return renderProfile();

      default:
        return renderOverview();
    }
  };

  return (
    <div className="dashboard-layout">

      <aside className="tro-sidebar">
  <div className="tro-brand">
    <div className="brand-mark">T</div>
    <div>
      <h2>TROVIO</h2>
      <p>CAMPUS LOST & FOUND</p>
    </div>
  </div>

  <button
  type="button"
  className="sidebar-user"
  onClick={() => setActivePage("profile")}
  aria-label="Open My Profile"
>
  <div className="user-avatar">
    {profile.name.charAt(0).toUpperCase()}
  </div>

  <div className="sidebar-user-info">
    <h3>{profile.name}</h3>
    <small>Student Account</small>
  </div>
</button>

  <nav className="tro-navigation">
    <p className="nav-label">WORKSPACE</p>

    {navigation.map(nav => (
      <button
        key={nav.id}
        className={
          activePage === nav.id
            ? "nav-item active"
            : "nav-item"
        }
        onClick={() => {
          setActivePage(nav.id);
          setMessage("");
        }}
      >
        <span className="nav-icon">{nav.icon}</span>
        <span>{nav.label}</span>

        {nav.id === "notifications" && unreadCount > 0 && (
          <span className="notification-count">
            {unreadCount}
          </span>
        )}
      </button>
    ))}

    <p className="nav-label account-label">ACCOUNT</p>

    <button
      className={
        activePage === "staff"
          ? "nav-item active"
          : "nav-item"
      }
      onClick={() => setActivePage("staff")}
    >
      <span className="nav-icon">♙</span>
      <span>Staff & Admin Portal</span>
    </button>
  </nav>

  <div className="sidebar-bottom">
    <div className="help-box">
      <h4>Need Help?</h4>
      <p>Have questions about a lost or found item?</p>
      <button onClick={() => setActivePage("messages")}>
        Contact Support →
      </button>
    </div>

    <button
      className="logout-btn"
      onClick={onLogout}
    >
      <span>↪</span>
      Sign Out
    </button>

    <div className="sidebar-footer">
      <small>© 2026 TROVIO</small>
      <small>Campus Lost & Found System</small>
    </div>
  </div>
</aside>

      <main className="dashboard-main">

        <header className="dashboard-topbar">
          <div>
            <h1>
              {navigation.find(
                nav => nav.id === activePage
              )?.label || "Dashboard"}
            </h1>

            <p>
              Welcome to your campus workspace.
            </p>
          </div>

          <div className="topbar-actions">
            <button
              className="notification-button"
              onClick={() => setActivePage("notifications")}
            >
              ♧
              {unreadCount > 0 && (
                <span>{unreadCount}</span>
              )}
            </button>

            <button
              className="topbar-profile"
              onClick={() => setActivePage("profile")}
            >
              <span className="user-avatar">
                {profile.name.charAt(0).toUpperCase()}
              </span>

              {profile.name}
            </button>
          </div>
        </header>

        <div className="dashboard-content">
          {renderActivePage()}
        </div>

        <footer className="dashboard-footer">
          <p>
            © 2026 TROVIO | Campus Lost & Found
          </p>
        </footer>

      </main>

      {renderItemDetails()}

    </div>
  );
}