import { useEffect, useMemo, useState } from "react";
import "./style.css";

const STORAGE_KEY = "campusflow.students.v1";

function readStudents() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function makeId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return `student-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function Icon({ name, size = 20 }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };
  const paths = {
    grid: <><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/></>,
    users: <><path d="M16 20v-1.5a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4V20"/><circle cx="9.5" cy="7" r="3.5"/><path d="M17 4.2a3.5 3.5 0 0 1 0 6.7M21 20v-1.5a4 4 0 0 0-2.8-3.8"/></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/></>,
    plus: <><path d="M12 5v14M5 12h14"/></>,
    download: <><path d="M12 3v12m0 0 4-4m-4 4-4-4"/><path d="M4 17v3h16v-3"/></>,
    chevron: <path d="m9 18 6-6-6-6"/>,
    close: <><path d="m18 6-12 12M6 6l12 12"/></>,
    edit: <><path d="m15 5 4 4M4 20l4.2-.8L19 8.4a2.1 2.1 0 0 0-3-3L5.2 16.2 4 20Z"/></>,
    trash: <><path d="M4 7h16M10 11v6m4-6v6M6.5 7l.8 13h9.4l.8-13M9 7V4h6v3"/></>,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21V5.5Z"/><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20"/></>,
    calendar: <><rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M7.5 3v4M16.5 3v4M3.5 10h17"/></>,
    check: <path d="m5 12 4.2 4.2L19 6.5"/>,
    filter: <><path d="M4 6h16M7 12h10m-7 6h4"/></>,
    cap: <><path d="m2.5 9 9.5-5 9.5 5-9.5 5-9.5-5Z"/><path d="M6 11v5.2c3.5 2.8 8.5 2.8 12 0V11M21.5 9v6"/></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16"/></>,
    info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></>,
  };
  return <svg {...common}>{paths[name] || paths.info}</svg>;
}

function initials(name = "") {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() || "").join("") || "ST";
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(date);
}

function StudentModal({ student, onClose, onSave }) {
  const [form, setForm] = useState({ name: student?.name || "", srCode: student?.srCode || "", program: student?.program || "" });
  const [formError, setFormError] = useState("");

  useEffect(() => {
    const onKeyDown = (event) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const submit = (event) => {
    event.preventDefault();
    const cleaned = {
      name: form.name.trim().replace(/\s+/g, " "),
      srCode: form.srCode.trim(),
      program: form.program.trim().replace(/\s+/g, " "),
    };
    if (!cleaned.name || !cleaned.srCode || !cleaned.program) {
      setFormError("Please complete all fields before saving.");
      return;
    }
    onSave(cleaned);
  };

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-heading">
          <div>
            <span className="eyebrow">STUDENT RECORD</span>
            <h2 id="modal-title">{student ? "Edit student" : "Add a student"}</h2>
            <p>{student ? "Update the details below." : "Enter the student's information to add them to your directory."}</p>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close dialog"><Icon name="close" /></button>
        </div>
        <form onSubmit={submit} className="student-form">
          <label>Student name<input autoFocus value={form.name} onChange={update("name")} placeholder="e.g. Alex Morgan" maxLength={120} /></label>
          <label>SR code<input value={form.srCode} onChange={update("srCode")} placeholder="e.g. 21-12345" maxLength={40} /></label>
          <label>Program<input value={form.program} onChange={update("program")} placeholder="e.g. BS Information Technology" maxLength={100} /></label>
          {formError && <p className="form-error" role="alert">{formError}</p>}
          <div className="modal-actions"><button className="button button-quiet" type="button" onClick={onClose}>Cancel</button><button className="button button-primary" type="submit">{student ? "Save changes" : "Add student"}</button></div>
        </form>
      </section>
    </div>
  );
}

function App() {
  const [students, setStudents] = useState(readStudents);
  const [query, setQuery] = useState("");
  const [programFilter, setProgramFilter] = useState("all");
  const [modalStudent, setModalStudent] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [activeNav, setActiveNav] = useState("overview");

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
    } catch {
      setToast("Could not save to browser storage. Check your browser settings.");
    }
  }, [students]);

  useEffect(() => {
    if (!toast) return undefined;
    const timeout = window.setTimeout(() => setToast(""), 3000);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const programs = useMemo(() => [...new Set(students.map((student) => student.program).filter(Boolean))].sort((a, b) => a.localeCompare(b)), [students]);
  const filteredStudents = useMemo(() => {
    const term = query.trim().toLowerCase();
    return students.filter((student) => {
      const matchesQuery = !term || [student.name, student.srCode, student.program].some((value) => String(value || "").toLowerCase().includes(term));
      const matchesProgram = programFilter === "all" || student.program === programFilter;
      return matchesQuery && matchesProgram;
    }).sort((a, b) => a.name.localeCompare(b.name));
  }, [students, query, programFilter]);

  const recentStudents = useMemo(() => [...students].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)).slice(0, 5), [students]);

  const recentlyAdded = students.filter((student) => {
    const date = new Date(student.createdAt || 0);
    const now = new Date();
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  }).length;

  const openAddModal = () => { setModalStudent(null); setModalOpen(true); };
  const openEditModal = (student) => { setModalStudent(student); setModalOpen(true); };
  const closeModal = () => { setModalOpen(false); setModalStudent(null); };

  const saveStudent = (details) => {
    const duplicate = students.some((student) => student.srCode.toLowerCase() === details.srCode.toLowerCase() && student.id !== modalStudent?.id);
    if (duplicate) {
      setToast("That SR code is already in the directory.");
      return;
    }
    if (modalStudent) {
      setStudents((current) => current.map((student) => student.id === modalStudent.id ? { ...student, ...details, updatedAt: new Date().toISOString() } : student));
      setToast("Student record updated.");
    } else {
      setStudents((current) => [...current, { id: makeId(), ...details, createdAt: new Date().toISOString() }]);
      setToast("Student added successfully.");
    }
    closeModal();
  };

  const deleteStudent = (student) => {
    const confirmed = window.confirm(`Delete ${student.name}'s record? This action cannot be undone.`);
    if (!confirmed) return;
    setStudents((current) => current.filter((item) => item.id !== student.id));
    setToast("Student record deleted.");
  };

  const exportCsv = () => {
    if (!students.length) { setToast("There are no student records to export yet."); return; }
    const rows = [["Student Name", "SR Code", "Program", "Date Added"], ...students.map((student) => [student.name, student.srCode, student.program, formatDate(student.createdAt)])];
    const csv = rows.map((row) => row.map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`).join(",")).join("\r\n");
    const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `student-directory-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setToast("Student list exported as CSV.");
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-lockup"><div className="brand-mark"><Icon name="cap" size={23} /></div><div><strong>Campus<span>Flow</span></strong><small>STUDENT PORTAL</small></div></div>
        <div className="nav-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          <button className={`nav-item ${activeNav === "overview" ? "active" : ""}`} onClick={() => setActiveNav("overview")}><Icon name="grid" /><span>Overview</span></button>
          <button className={`nav-item ${activeNav === "students" ? "active" : ""}`} onClick={() => setActiveNav("students")}><Icon name="users" /><span>Students</span><span className="nav-count">{students.length}</span></button>
        </nav>
        <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><Icon name="info" size={18} /></div><strong>Your records, in one place.</strong><p>Student information is saved locally in this browser.</p></div><div className="profile-row"><div className="profile-avatar">AD</div><div className="profile-copy"><strong>Administrator</strong><span>Workspace owner</span></div><span className="online-dot" /></div></div>
      </aside>

      <main className="main-area">
        <header className="topbar"><div className="breadcrumb"><span>Workspace</span><Icon name="chevron" size={14} /><strong>{activeNav === "overview" ? "Overview" : "Students"}</strong></div><div className="topbar-right"><span className="storage-status"><span className="status-dot" /> Saved on this device</span><div className="top-avatar">AD</div></div></header>

        <div className="page-content">
          <section className="welcome-row"><div><span className="eyebrow">STUDENT MANAGEMENT</span><h1>{activeNav === "overview" ? "Welcome to your workspace" : "Student directory"}</h1><p>Keep your student records organized, searchable, and up to date.</p></div><button className="button button-primary add-main" onClick={openAddModal}><Icon name="plus" size={18} /> Add student</button></section>

          <section className="stats-grid" aria-label="Student statistics">
            <article className="stat-card"><div className="stat-icon stat-icon-blue"><Icon name="users" /></div><div className="stat-label">Total students</div><div className="stat-value">{students.length}</div><div className="stat-foot">Student records in your directory</div></article>
            <article className="stat-card"><div className="stat-icon stat-icon-violet"><Icon name="book" /></div><div className="stat-label">Programs</div><div className="stat-value">{programs.length}</div><div className="stat-foot">Unique academic programs</div></article>
            <article className="stat-card"><div className="stat-icon stat-icon-green"><Icon name="calendar" /></div><div className="stat-label">Added this month</div><div className="stat-value">{recentlyAdded}</div><div className="stat-foot">New records this month</div></article>
            <article className="stat-card"><div className="stat-icon stat-icon-amber"><Icon name="check" /></div><div className="stat-label">Storage</div><div className="stat-value stat-value-label">Local device</div><div className="stat-foot">No backend connection needed</div></article>
          </section>

          {activeNav === "overview" ? (
            <section className="directory-panel">
              <div className="panel-heading"><div><h2>Recently added students</h2><p>A quick look at the latest student records in your directory.</p></div><button className="button button-outline export-button" onClick={() => setActiveNav("students")}>View directory <Icon name="chevron" size={15} /></button></div>
              <div className="table-wrap">
                {recentStudents.length ? <table className="student-table"><thead><tr><th>STUDENT</th><th>SR CODE</th><th>PROGRAM</th><th>DATE ADDED</th></tr></thead><tbody>
                  {recentStudents.map((student) => <tr key={student.id}><td><div className="student-identity"><div className="student-avatar">{initials(student.name)}</div><div><strong>{student.name}</strong><span>Student</span></div></div></td><td><span className="sr-code">{student.srCode}</span></td><td><span className="program-pill">{student.program}</span></td><td className="date-cell">{formatDate(student.createdAt)}</td></tr>)}
                </tbody></table> : <div className="empty-state"><div className="empty-icon"><Icon name="users" size={26} /></div><h3>Your workspace is ready</h3><p>Add your first student to see records and statistics appear on this dashboard.</p><button className="button button-primary" onClick={openAddModal}><Icon name="plus" size={17} /> Add your first student</button></div>}
              </div>
              <div className="table-footer"><span>Showing the latest <strong>{recentStudents.length}</strong> of <strong>{students.length}</strong> students</span><span className="local-note"><Icon name="check" size={14} /> Changes save automatically</span></div>
            </section>
          ) : (
          <section className="directory-panel">
            <div className="panel-heading"><div><h2>All students</h2><p>Manage the student information in your directory.</p></div><button className="button button-outline export-button" onClick={exportCsv}><Icon name="download" size={17} /> Export CSV</button></div>
            <div className="table-toolbar"><div className="search-box"><Icon name="search" size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by name, SR code, or program..." aria-label="Search students" />{query && <button className="clear-search" onClick={() => setQuery("")} aria-label="Clear search"><Icon name="close" size={15} /></button>}</div><label className="filter-select"><Icon name="filter" size={17} /><select value={programFilter} onChange={(event) => setProgramFilter(event.target.value)} aria-label="Filter by program"><option value="all">All programs</option>{programs.map((program) => <option key={program} value={program}>{program}</option>)}</select></label></div>
            <div className="table-wrap">
              <table className="student-table"><thead><tr><th>STUDENT</th><th>SR CODE</th><th>PROGRAM</th><th>DATE ADDED</th><th className="actions-heading">ACTIONS</th></tr></thead><tbody>
                {filteredStudents.map((student) => <tr key={student.id}><td><div className="student-identity"><div className="student-avatar">{initials(student.name)}</div><div><strong>{student.name}</strong><span>Student</span></div></div></td><td><span className="sr-code">{student.srCode}</span></td><td><span className="program-pill">{student.program}</span></td><td className="date-cell">{formatDate(student.createdAt)}</td><td><div className="row-actions"><button className="action-button edit-action" onClick={() => openEditModal(student)} aria-label={`Edit ${student.name}`} title="Edit"><Icon name="edit" size={17} /></button><button className="action-button delete-action" onClick={() => deleteStudent(student)} aria-label={`Delete ${student.name}`} title="Delete"><Icon name="trash" size={17} /></button></div></td></tr>)}
              </tbody></table>
              {filteredStudents.length === 0 && <div className="empty-state"><div className="empty-icon"><Icon name={students.length ? "search" : "users"} size={26} /></div><h3>{students.length ? "No matching students" : "Your directory is ready"}</h3><p>{students.length ? "Try a different name, SR code, or program filter." : "Add your first student to start building your directory."}</p>{students.length ? <button className="button button-quiet" onClick={() => { setQuery(""); setProgramFilter("all"); }}>Clear filters</button> : <button className="button button-primary" onClick={openAddModal}><Icon name="plus" size={17} /> Add your first student</button>}</div>}
            </div>
            <div className="table-footer"><span>Showing <strong>{filteredStudents.length}</strong> of <strong>{students.length}</strong> students</span><span className="local-note"><Icon name="check" size={14} /> Changes save automatically</span></div>
          </section>
          )}
          <footer className="page-footer"><span>CampusFlow Student Portal</span><span>Simple records. Better organization.</span></footer>
        </div>
      </main>

      {modalOpen && <StudentModal key={modalStudent?.id || "new"} student={modalStudent} onClose={closeModal} onSave={saveStudent} />}
      {toast && <div className="toast" role="status"><span className="toast-check"><Icon name="check" size={15} /></span>{toast}</div>}
    </div>
  );
}

export default App;
