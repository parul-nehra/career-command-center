import { FormEvent, useEffect, useMemo, useState } from "react";

type Stage = "Applied" | "Screening" | "Interview" | "Offer" | "Rejected";

type Application = {
  id: number;
  company: string;
  role: string;
  stage: Stage;
  location: string;
  salary: string;
  source: string;
  appliedOn: string;
  priority: "High" | "Medium" | "Low";
  notes: string;
};

const storageKey = "career-command-center-applications";

const seedData: Application[] = [
  {
    id: 1,
    company: "Figma",
    role: "Product Designer",
    stage: "Interview",
    location: "Remote",
    salary: "$120k - $145k",
    source: "Referral",
    appliedOn: "2026-03-11",
    priority: "High",
    notes: "Portfolio review cleared. Prepare systems-thinking case study.",
  },
  {
    id: 2,
    company: "Razorpay",
    role: "Frontend Engineer",
    stage: "Screening",
    location: "Bengaluru",
    salary: "₹18L - ₹24L",
    source: "LinkedIn",
    appliedOn: "2026-03-15",
    priority: "High",
    notes: "Recruiter asked for availability and current notice period.",
  },
  {
    id: 3,
    company: "Notion",
    role: "Growth Analyst",
    stage: "Applied",
    location: "Hybrid",
    salary: "$90k - $110k",
    source: "Careers Page",
    appliedOn: "2026-03-20",
    priority: "Medium",
    notes: "Need a follow-up email if no reply within seven days.",
  },
  {
    id: 4,
    company: "CRED",
    role: "Operations Associate",
    stage: "Offer",
    location: "Bengaluru",
    salary: "₹11L - ₹14L",
    source: "Referral",
    appliedOn: "2026-03-01",
    priority: "High",
    notes: "Waiting on compensation details and joining date.",
  },
];

const stages: Stage[] = ["Applied", "Screening", "Interview", "Offer", "Rejected"];
const priorities: Application["priority"][] = ["High", "Medium", "Low"];

const emptyForm: Omit<Application, "id"> = {
  company: "",
  role: "",
  stage: "Applied",
  location: "",
  salary: "",
  source: "",
  appliedOn: new Date().toISOString().slice(0, 10),
  priority: "Medium",
  notes: "",
};

function App() {
  const [applications, setApplications] = useState<Application[]>(() => {
    const saved = localStorage.getItem(storageKey);
    return saved ? (JSON.parse(saved) as Application[]) : seedData;
  });
  const [form, setForm] = useState(emptyForm);
  const [selectedStage, setSelectedStage] = useState<Stage | "All">("All");
  const [search, setSearch] = useState("");

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(applications));
  }, [applications]);

  const metrics = useMemo(() => {
    const total = applications.length;
    const offers = applications.filter((item) => item.stage === "Offer").length;
    const interviews = applications.filter((item) => item.stage === "Interview").length;
    const active = applications.filter((item) => item.stage !== "Rejected").length;
    const conversion = total ? Math.round((offers / total) * 100) : 0;

    return { total, offers, interviews, active, conversion };
  }, [applications]);

  const filteredApplications = useMemo(() => {
    return applications.filter((item) => {
      const matchesStage = selectedStage === "All" || item.stage === selectedStage;
      const query = search.trim().toLowerCase();
      const matchesSearch =
        query.length === 0 ||
        `${item.company} ${item.role} ${item.location} ${item.source}`
          .toLowerCase()
          .includes(query);

      return matchesStage && matchesSearch;
    });
  }, [applications, search, selectedStage]);

  const stageSummary = useMemo(() => {
    return stages.map((stage) => ({
      stage,
      count: applications.filter((item) => item.stage === stage).length,
    }));
  }, [applications]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.company.trim() || !form.role.trim()) {
      return;
    }

    setApplications((current) => [
      {
        id: Date.now(),
        ...form,
        company: form.company.trim(),
        role: form.role.trim(),
      },
      ...current,
    ]);
    setForm(emptyForm);
  }

  function advanceStage(id: number) {
    setApplications((current) =>
      current.map((item) => {
        if (item.id !== id) {
          return item;
        }

        const currentIndex = stages.indexOf(item.stage);
        const nextStage = stages[Math.min(currentIndex + 1, stages.length - 1)];
        return { ...item, stage: nextStage };
      }),
    );
  }

  function removeApplication(id: number) {
    setApplications((current) => current.filter((item) => item.id !== id));
  }

  const topFocus = filteredApplications
    .filter((item) => item.priority === "High" && item.stage !== "Rejected")
    .slice(0, 3);

  return (
    <div className="page-shell">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Portfolio Project</p>
          <h1>Career Command Center</h1>
          <p className="hero-text">
            A focused dashboard for tracking job applications, measuring pipeline health,
            and deciding where to follow up next.
          </p>
        </div>
        <div className="hero-card">
          <p>Offer conversion</p>
          <strong>{metrics.conversion}%</strong>
          <span>{metrics.offers} offers from {metrics.total} applications</span>
        </div>
      </section>

      <section className="stats-grid">
        <MetricCard label="Applications" value={metrics.total} accent="sun" />
        <MetricCard label="Interviews" value={metrics.interviews} accent="sky" />
        <MetricCard label="Active Pipeline" value={metrics.active} accent="mint" />
        <MetricCard label="Offers" value={metrics.offers} accent="rose" />
      </section>

      <section className="content-grid">
        <div className="panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Add Opportunity</p>
              <h2>Track a new application</h2>
            </div>
          </div>

          <form className="application-form" onSubmit={handleSubmit}>
            <input
              placeholder="Company"
              value={form.company}
              onChange={(event) => setForm({ ...form, company: event.target.value })}
            />
            <input
              placeholder="Role"
              value={form.role}
              onChange={(event) => setForm({ ...form, role: event.target.value })}
            />
            <input
              placeholder="Location"
              value={form.location}
              onChange={(event) => setForm({ ...form, location: event.target.value })}
            />
            <input
              placeholder="Salary range"
              value={form.salary}
              onChange={(event) => setForm({ ...form, salary: event.target.value })}
            />
            <input
              placeholder="Source"
              value={form.source}
              onChange={(event) => setForm({ ...form, source: event.target.value })}
            />
            <input
              type="date"
              value={form.appliedOn}
              onChange={(event) => setForm({ ...form, appliedOn: event.target.value })}
            />
            <select
              value={form.stage}
              onChange={(event) => setForm({ ...form, stage: event.target.value as Stage })}
            >
              {stages.map((stage) => (
                <option key={stage} value={stage}>
                  {stage}
                </option>
              ))}
            </select>
            <select
              value={form.priority}
              onChange={(event) =>
                setForm({ ...form, priority: event.target.value as Application["priority"] })
              }
            >
              {priorities.map((priority) => (
                <option key={priority} value={priority}>
                  {priority} priority
                </option>
              ))}
            </select>
            <textarea
              rows={4}
              placeholder="Notes, interview prep, recruiter context..."
              value={form.notes}
              onChange={(event) => setForm({ ...form, notes: event.target.value })}
            />
            <button type="submit">Save application</button>
          </form>
        </div>

        <div className="panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Pipeline Snapshot</p>
              <h2>Stage distribution</h2>
            </div>
          </div>

          <div className="stage-list">
            {stageSummary.map((item) => {
              const width = applications.length ? (item.count / applications.length) * 100 : 0;
              return (
                <div key={item.stage} className="stage-row">
                  <div className="stage-meta">
                    <span>{item.stage}</span>
                    <strong>{item.count}</strong>
                  </div>
                  <div className="stage-bar">
                    <div style={{ width: `${width}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="focus-list">
            <p className="eyebrow">High Priority</p>
            {topFocus.length === 0 ? (
              <p className="muted">No urgent opportunities in the current filter.</p>
            ) : (
              topFocus.map((item) => (
                <article key={item.id} className="focus-card">
                  <strong>{item.company}</strong>
                  <span>{item.role}</span>
                  <p>{item.notes}</p>
                </article>
              ))
            )}
          </div>
        </div>
      </section>

      <section className="panel applications-panel">
        <div className="panel-header split">
          <div>
            <p className="eyebrow">Applications</p>
            <h2>Pipeline board</h2>
          </div>
          <div className="filters">
            <input
              placeholder="Search company or role"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <select
              value={selectedStage}
              onChange={(event) => setSelectedStage(event.target.value as Stage | "All")}
            >
              <option value="All">All stages</option>
              {stages.map((stage) => (
                <option key={stage} value={stage}>
                  {stage}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="application-grid">
          {filteredApplications.map((item) => (
            <article key={item.id} className="application-card">
              <div className="card-topline">
                <span className={`priority-badge ${item.priority.toLowerCase()}`}>
                  {item.priority}
                </span>
                <span className="stage-pill">{item.stage}</span>
              </div>
              <h3>{item.company}</h3>
              <p className="role">{item.role}</p>
              <dl>
                <div>
                  <dt>Location</dt>
                  <dd>{item.location || "Not set"}</dd>
                </div>
                <div>
                  <dt>Applied</dt>
                  <dd>{item.appliedOn}</dd>
                </div>
                <div>
                  <dt>Source</dt>
                  <dd>{item.source || "Direct"}</dd>
                </div>
                <div>
                  <dt>Salary</dt>
                  <dd>{item.salary || "TBD"}</dd>
                </div>
              </dl>
              <p className="notes">{item.notes || "No notes added yet."}</p>
              <div className="card-actions">
                <button type="button" onClick={() => advanceStage(item.id)}>
                  Advance stage
                </button>
                <button type="button" className="secondary" onClick={() => removeApplication(item.id)}>
                  Remove
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

type MetricCardProps = {
  label: string;
  value: number;
  accent: "sun" | "sky" | "mint" | "rose";
};

function MetricCard({ label, value, accent }: MetricCardProps) {
  return (
    <article className={`metric-card ${accent}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

export default App;
