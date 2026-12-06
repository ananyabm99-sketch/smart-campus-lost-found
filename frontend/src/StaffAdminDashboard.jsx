import { useState } from "react";
import "./StaffAdminDashboard.css";

const initialReports = [
  { id: 101, item: "Black Wallet", type: "Lost", owner: "Rahul", location: "Library", status: "Pending Review" },
  { id: 102, item: "Blue Water Bottle", type: "Found", owner: "Ananya", location: "Canteen", status: "Pending Review" },
  { id: 103, item: "Scientific Calculator", type: "Found", owner: "Kiran", location: "Block B", status: "Flagged" }
];

const initialClaims = [
  { id: 201, item: "Blue Water Bottle", claimant: "Ananya", detail: "Small sticker of a star on the bottom", status: "Pending" },
  { id: 202, item: "Scientific Calculator", claimant: "Kiran", detail: "Has my initials written on the back", status: "Pending" }
];

export default function StaffAdminDashboard({ onLogout, onBackHome }) {
  const [reports, setReports] = useState(initialReports);
  const [claims, setClaims] = useState(initialClaims);

  const [disputes, setDisputes] = useState([
    { id: 301, subject: "Ownership disagreement", item: "Black Wallet", status: "Open" },
    { id: 302, subject: "Incorrect item description", item: "Blue Water Bottle", status: "Open" }
  ]);

  const [custody, setCustody] = useState([
    { id: 401, item: "Blue Water Bottle", location: "Security Office", receivedBy: "Officer Kumar", status: "In Custody" },
    { id: 402, item: "Scientific Calculator", location: "Block B Office", receivedBy: "Officer Ravi", status: "In Custody" }
  ]);

  const [campuses, setCampuses] = useState([
    { id: 1, name: "Main Campus", city: "Mandya", status: "Active" },
    { id: 2, name: "North Campus", city: "Mysuru", status: "Active" },
    { id: 3, name: "South Campus", city: "Bengaluru", status: "Active" }
  ]);

  const [users, setUsers] = useState([
    { id: 1, name: "Rahul", email: "rahul@college.edu", role: "Student", status: "Active" },
    { id: 2, name: "Ananya", email: "ananya@college.edu", role: "Faculty", status: "Active" },
    { id: 3, name: "Kumar", email: "kumar@college.edu", role: "Security", status: "Active" }
  ]);

  const [audit, setAudit] = useState([
    "A report was reviewed",
    "A claim was submitted for verification",
    "An item was recorded in custody"
  ]);

  const [categories, setCategories] = useState([
    "Electronics",
    "Accessories",
    "Books & Notes",
    "Personal Items",
    "Documents",
    "Other"
  ]);

  const [category, setCategory] = useState("");
  const [newCampus, setNewCampus] = useState("");
  const [newCity, setNewCity] = useState("");
  const [newUser, setNewUser] = useState("");
  const [newCustodyItem, setNewCustodyItem] = useState("");
  const [handoverPin, setHandoverPin] = useState("");
  const [handoverMessage, setHandoverMessage] = useState("");
  const [activeTab, setActiveTab] = useState("overview");

  const logAction = action => {
    setAudit(previous => [
      `${new Date().toLocaleString()} — ${action}`,
      ...previous
    ]);
  };

  const updateReport = (id, status) => {
    setReports(previous =>
      previous.map(report =>
        report.id === id ? { ...report, status } : report
      )
    );

    logAction(`Report ${id} marked ${status}`);
  };

  const updateClaim = (id, status) => {
    setClaims(previous =>
      previous.map(claim =>
        claim.id === id ? { ...claim, status } : claim
      )
    );

    logAction(`Claim ${id} ${status.toLowerCase()}`);
  };

  const updateDispute = id => {
    setDisputes(previous =>
      previous.map(dispute =>
        dispute.id === id
          ? { ...dispute, status: "Resolved" }
          : dispute
      )
    );

    logAction(`Dispute ${id} resolved`);
  };

  const addCustody = event => {
    event.preventDefault();

    if (!newCustodyItem.trim()) return;

    setCustody(previous => [
      {
        id: Date.now(),
        item: newCustodyItem.trim(),
        location: "Security Office",
        receivedBy: "Admin",
        status: "In Custody"
      },
      ...previous
    ]);

    logAction(`Item ${newCustodyItem} received`);
    setNewCustodyItem("");
  };

  const completeHandover = id => {
    if (handoverPin !== "2468") {
      setHandoverMessage("Incorrect demo PIN. Try 2468.");
      return;
    }

    setCustody(previous =>
      previous.map(item =>
        item.id === id
          ? { ...item, status: "Handed Over" }
          : item
      )
    );

    setHandoverMessage("Handover completed successfully.");
    logAction(`Item ${id} handed over`);
    setHandoverPin("");
  };

  const addCategory = event => {
    event.preventDefault();

    if (!category.trim()) return;

    if (
      categories.some(
        value => value.toLowerCase() === category.trim().toLowerCase()
      )
    ) {
      alert("This category already exists.");
      return;
    }

    setCategories(previous => [...previous, category.trim()]);
    logAction(`Category ${category} added`);
    setCategory("");
  };

  const addCampus = event => {
    event.preventDefault();

    if (!newCampus.trim() || !newCity.trim()) return;

    setCampuses(previous => [
      ...previous,
      {
        id: Date.now(),
        name: newCampus.trim(),
        city: newCity.trim(),
        status: "Active"
      }
    ]);

    logAction(`Campus ${newCampus} added`);
    setNewCampus("");
    setNewCity("");
  };

  const addAdmin = event => {
    event.preventDefault();

    if (!newUser.trim()) return;

    setUsers(previous => [
      ...previous,
      {
        id: Date.now(),
        name: newUser.trim(),
        email: `${newUser.trim().toLowerCase().replace(/\s+/g, ".")}@college.edu`,
        role: "Admin",
        status: "Active"
      }
    ]);

    logAction(`Administrator ${newUser} added`);
    setNewUser("");
  };

  const toggleUser = id => {
    setUsers(previous =>
      previous.map(user =>
        user.id === id
          ? {
              ...user,
              status: user.status === "Active" ? "Suspended" : "Active"
            }
          : user
      )
    );

    logAction(`User ${id} status changed`);
  };

  const count = status =>
    reports.filter(report => report.status === status).length;

  const tabs = [
    ["overview", "Overview"],
    ["reports", "Review Reports"],
    ["claims", "Verify Claims"],
    ["flags", "Flagged Reports"],
    ["custody", "Item Custody"],
    ["handover", "Handover Desk"],
    ["users", "Manage Users"],
    ["disputes", "Disputes"],
    ["categories", "Categories"],
    ["campuses", "Manage Campuses"],
    ["admins", "Administrators"],
    ["analytics", "Analytics"],
    ["activity", "Audit Logs"]
  ];

  const overview = () => (
    <>
      <div className="sa-stats">
        <div>
          <span>Total Reports</span>
          <strong>{reports.length}</strong>
        </div>

        <div>
          <span>Pending Reports</span>
          <strong>{count("Pending Review")}</strong>
        </div>

        <div>
          <span>Pending Claims</span>
          <strong>{claims.filter(c => c.status === "Pending").length}</strong>
        </div>

        <div>
          <span>Resolved Disputes</span>
          <strong>{disputes.filter(d => d.status === "Resolved").length}</strong>
        </div>
      </div>

      <div className="sa-panel">
        <h3>Administration Overview</h3>
        <p>
          Manage lost-and-found reports, verify ownership claims,
          monitor item custody, manage users and oversee campus operations.
        </p>
      </div>

      <div className="sa-panel">
        <h3>Recent Activity</h3>

        {audit.slice(0, 5).map((entry, index) => (
          <p className="sa-activity" key={index}>
            {entry}
          </p>
        ))}
      </div>
    </>
  );

  const reportsPage = () => (
    <div className="sa-panel">
      <h3>Report Review Queue</h3>

      {reports.map(report => (
        <div className="sa-record" key={report.id}>
          <div>
            <strong>{report.item}</strong>
            <p>{report.type} · {report.owner} · {report.location}</p>
            <span className="sa-status">{report.status}</span>
          </div>

          <div className="sa-actions">
            <button onClick={() => updateReport(report.id, "Approved")}>
              Approve
            </button>

            <button
              className="sa-danger"
              onClick={() => updateReport(report.id, "Rejected")}
            >
              Reject
            </button>

            <button
              className="sa-warning"
              onClick={() => updateReport(report.id, "Flagged")}
            >
              Flag
            </button>
          </div>
        </div>
      ))}
    </div>
  );

  const claimsPage = () => (
    <div className="sa-panel">
      <h3>Ownership Claim Verification</h3>

      {claims.map(claim => (
        <div className="sa-record" key={claim.id}>
          <div>
            <strong>{claim.item}</strong>
            <p>Claimant: {claim.claimant}</p>
            <p>Ownership clue: {claim.detail}</p>
            <span className="sa-status">{claim.status}</span>
          </div>

          <div className="sa-actions">
            <button onClick={() => updateClaim(claim.id, "Approved")}>
              Approve
            </button>

            <button
              className="sa-danger"
              onClick={() => updateClaim(claim.id, "Rejected")}
            >
              Reject
            </button>
          </div>
        </div>
      ))}
    </div>
  );

  const flaggedPage = () => {
    const flagged = reports.filter(report => report.status === "Flagged");

    return (
      <div className="sa-panel">
        <h3>Flagged Reports</h3>

        {flagged.length === 0 ? (
          <p>No flagged reports at present.</p>
        ) : (
          flagged.map(report => (
            <div className="sa-record" key={report.id}>
              <div>
                <strong>{report.item}</strong>
                <p>{report.owner} · {report.location}</p>
              </div>

              <button
                onClick={() =>
                  updateReport(report.id, "Under Investigation")
                }
              >
                Investigate
              </button>
            </div>
          ))
        )}
      </div>
    );
  };

  const custodyPage = () => (
    <>
      <div className="sa-panel">
        <h3>Receive an Item</h3>

        <form className="sa-inline-form" onSubmit={addCustody}>
          <input
            value={newCustodyItem}
            onChange={e => setNewCustodyItem(e.target.value)}
            placeholder="Enter item name"
            required
          />

          <button type="submit">Record Check-in</button>
        </form>
      </div>

      <div className="sa-panel">
        <h3>Custody Register</h3>

        {custody.map(item => (
          <div className="sa-record" key={item.id}>
            <div>
              <strong>{item.item}</strong>
              <p>{item.location} · Received by {item.receivedBy}</p>
              <span className="sa-status">{item.status}</span>
            </div>
          </div>
        ))}
      </div>
    </>
  );

  const handoverPage = () => (
    <div className="sa-panel">
      <h3>Verified Item Handover Desk</h3>

      <p>
        Demo PIN for this frontend preview: <strong>2468</strong>
      </p>

      <input
        value={handoverPin}
        onChange={e => {
          setHandoverPin(e.target.value);
          setHandoverMessage("");
        }}
        placeholder="Enter handover PIN"
        maxLength="8"
      />

      {custody
        .filter(item => item.status === "In Custody")
        .map(item => (
          <div className="sa-record" key={item.id}>
            <div>
              <strong>{item.item}</strong>
              <p>{item.location}</p>
            </div>

            <button onClick={() => completeHandover(item.id)}>
              Complete Handover
            </button>
          </div>
        ))}

      {handoverMessage && (
        <p className="sa-feedback">{handoverMessage}</p>
      )}

      <p className="sa-demo-note">
        Real handover verification must be handled securely by the backend.
      </p>
    </div>
  );

  const usersPage = () => (
    <div className="sa-panel">
      <h3>Campus User Management</h3>

      {users.map(user => (
        <div className="sa-record" key={user.id}>
          <div>
            <strong>{user.name}</strong>
            <p>{user.email} · {user.role}</p>
            <span className="sa-status">{user.status}</span>
          </div>

          <button
            className={user.status === "Active" ? "sa-danger" : ""}
            onClick={() => toggleUser(user.id)}
          >
            {user.status === "Active" ? "Suspend" : "Activate"}
          </button>
        </div>
      ))}
    </div>
  );

  const disputesPage = () => (
    <div className="sa-panel">
      <h3>Dispute Resolution</h3>

      {disputes.map(dispute => (
        <div className="sa-record" key={dispute.id}>
          <div>
            <strong>{dispute.subject}</strong>
            <p>Related item: {dispute.item}</p>
            <span className="sa-status">{dispute.status}</span>
          </div>

          {dispute.status === "Open" && (
            <button onClick={() => updateDispute(dispute.id)}>
              Mark Resolved
            </button>
          )}
        </div>
      ))}
    </div>
  );

  const categoriesPage = () => (
    <div className="sa-panel">
      <h3>Manage Item Categories</h3>

      <form className="sa-inline-form" onSubmit={addCategory}>
        <input
          value={category}
          onChange={e => setCategory(e.target.value)}
          placeholder="New category name"
          required
        />

        <button type="submit">Add Category</button>
      </form>

      <div className="sa-chip-list">
        {categories.map(value => (
          <span key={value}>{value}</span>
        ))}
      </div>
    </div>
  );

  const campusesPage = () => (
    <>
      <div className="sa-panel">
        <h3>Add a Campus</h3>

        <form className="sa-inline-form" onSubmit={addCampus}>
          <input
            value={newCampus}
            onChange={e => setNewCampus(e.target.value)}
            placeholder="Campus name"
            required
          />

          <input
            value={newCity}
            onChange={e => setNewCity(e.target.value)}
            placeholder="City"
            required
          />

          <button type="submit">Add Campus</button>
        </form>
      </div>

      <div className="sa-panel">
        <h3>Campus Directory</h3>

        {campuses.map(campus => (
          <div className="sa-record" key={campus.id}>
            <div>
              <strong>{campus.name}</strong>
              <p>{campus.city}</p>
            </div>

            <span className="sa-status">{campus.status}</span>
          </div>
        ))}
      </div>
    </>
  );

  const adminsPage = () => (
    <div className="sa-panel">
      <h3>Administrator Management</h3>

      <form className="sa-inline-form" onSubmit={addAdmin}>
        <input
          value={newUser}
          onChange={e => setNewUser(e.target.value)}
          placeholder="Administrator name"
          required
        />

        <button type="submit">Add Admin</button>
      </form>

      {users
        .filter(user => user.role === "Admin")
        .map(user => (
          <div className="sa-record" key={user.id}>
            <div>
              <strong>{user.name}</strong>
              <p>{user.email}</p>
            </div>

            <span className="sa-status">{user.status}</span>
          </div>
        ))}
    </div>
  );

  const analyticsPage = () => (
    <div className="sa-stats">
      <div>
        <span>Total Campuses</span>
        <strong>{campuses.length}</strong>
      </div>

      <div>
        <span>Registered Users</span>
        <strong>{users.length}</strong>
      </div>

      <div>
        <span>Total Reports</span>
        <strong>{reports.length}</strong>
      </div>

      <div>
        <span>Items in Custody</span>
        <strong>{custody.filter(item => item.status === "In Custody").length}</strong>
      </div>
    </div>
  );

  const activityPage = () => (
    <div className="sa-panel">
      <h3>System Audit Log</h3>

      {audit.map((entry, index) => (
        <p className="sa-activity" key={index}>
          {entry}
        </p>
      ))}
    </div>
  );

  const pages = {
    overview,
    reports: reportsPage,
    claims: claimsPage,
    flags: flaggedPage,
    custody: custodyPage,
    handover: handoverPage,
    users: usersPage,
    disputes: disputesPage,
    categories: categoriesPage,
    campuses: campusesPage,
    admins: adminsPage,
    analytics: analyticsPage,
    activity: activityPage
  };

  return (
    <section className="sa-workspace">
      <div className="sa-header">
        <div>
          <span className="sa-eyebrow">TROVIO MANAGEMENT PORTAL</span>
          <h2>Admin Portal</h2>
          <p>Manage all campus lost-and-found operations.</p>
        </div>

        <div className="sa-header-actions">
          <button
            type="button"
            onClick={onBackHome || onLogout}
          >
            Back to Home
          </button>

          <button
            type="button"
            className="sa-logout-btn"
            onClick={onLogout}
          >
            Logout
          </button>
        </div>
      </div>

      <nav className="sa-tabs">
        {tabs.map(([id, label]) => (
          <button
            type="button"
            key={id}
            className={activeTab === id ? "selected" : ""}
            onClick={() => {
              setActiveTab(id);
              setHandoverMessage("");
            }}
          >
            {label}
          </button>
        ))}
      </nav>

      <div className="sa-content">
        {pages[activeTab] ? pages[activeTab]() : overview()}
      </div>
    </section>
  );
}