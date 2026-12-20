
import { useState } from "react";
import api from "../api";

function Production({ onResultsChange }) {
  const [jobs, setJobs] = useState([
    { name: "Steel Frame", processing_hours: 8, priority: 5, deadline_days: 2 },
    { name: "Metal Panel", processing_hours: 5, priority: 4, deadline_days: 3 },
    { name: "Machine Cover", processing_hours: 6, priority: 3, deadline_days: 2 }
  ]);

  const [machines, setMachines] = useState([
    { name: "Machine A" },
    { name: "Machine B" }
  ]);

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const updateJob = (index, field, value) => {
    const updated = [...jobs];
    updated[index][field] = field === "name" ? value : Number(value);
    setJobs(updated);
  };

  const optimizeProduction = async () => {
    setLoading(true);
    setError("");
    setResult(null);

    if (onResultsChange) {
    onResultsChange(null);
    }

    try {
      const response = await api.post("/api/production/optimize", {
        jobs,
        machines
      });
      const productionData = response.data.production_optimization;

        setResult(productionData);

        if (onResultsChange) {
        onResultsChange(productionData);
        }
    } catch (err) {
      setError(err.response?.data?.detail || "Production optimization failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="production-page">
      <h2>Production Optimization</h2>
      <p>Plan manufacturing jobs across available machines.</p>

      <h3>Production Jobs</h3>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Job Name</th>
              <th>Processing Hours</th>
              <th>Priority (1–5)</th>
              <th>Deadline (Days)</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job, index) => (
              <tr key={index}>
                <td>
                  <input
                    value={job.name}
                    onChange={(e) => updateJob(index, "name", e.target.value)}
                  />
                </td>
                <td>
                  <input
                    type="number"
                    min="0.1"
                    value={job.processing_hours}
                    onChange={(e) => updateJob(index, "processing_hours", e.target.value)}
                  />
                </td>
                <td>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={job.priority}
                    onChange={(e) => updateJob(index, "priority", e.target.value)}
                  />
                </td>
                <td>
                  <input
                    type="number"
                    min="1"
                    value={job.deadline_days}
                    onChange={(e) => updateJob(index, "deadline_days", e.target.value)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3>Available Machines</h3>

      <div className="machine-list">
        {machines.map((machine, index) => (
          <div key={index} className="machine-item">
            <input
              value={machine.name}
              onChange={(e) => {
                const updated = [...machines];
                updated[index].name = e.target.value;
                setMachines(updated);
              }}
            />
          </div>
        ))}
      </div>

      <button onClick={optimizeProduction} disabled={loading}>
        {loading ? "Optimizing..." : "Optimize Production"}
      </button>

      {error && <p className="error-message">{error}</p>}

      {result && (
        <div className="production-results">
          <h3>Optimization Results</h3>

          <div className="result-cards">
            <div className="result-card">
              <h4>Total Jobs</h4>
              <strong>{result.total_jobs}</strong>
            </div>

            <div className="result-card">
              <h4>Deadlines Met</h4>
              <strong>{result.deadlines_met}</strong>
            </div>
          </div>

          <h3>Production Schedule</h3>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Job</th>
                  <th>Machine</th>
                  <th>Start (Hours)</th>
                  <th>Completion (Hours)</th>
                  <th>Deadline</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {result.scheduled_jobs.map((job, index) => (
                  <tr key={index}>
                    <td>{job.job_name}</td>
                    <td>{job.machine}</td>
                    <td>{job.start_time_hours}</td>
                    <td>{job.completion_time_hours}</td>
                    <td>{job.deadline_days} days</td>
                    <td>
                      {job.deadline_met ? "On Time" : "Delayed"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default Production;
