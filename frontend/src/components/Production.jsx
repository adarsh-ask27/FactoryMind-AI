
import { useState } from "react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell
} from "recharts";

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
  // Machine-wise Production Workload
const machineWorkloadData = result
  ? machines.map((machine) => {
      const assignedJobs = result.scheduled_jobs.filter(
        (job) => job.machine === machine.name
      );

      const totalHours = assignedJobs.reduce(
        (total, job) =>
          total + (job.completion_time_hours - job.start_time_hours),
        0
      );

      return {
        machine: machine.name,
        workload: Number(totalHours.toFixed(2))
      };
    })
  : [];

// Job Priority Distribution
const priorityData = [
  {
    name: "High Priority (4–5)",
    value: jobs.filter((job) => job.priority >= 4).length,
    color: "#e74c3c"
  },
  {
    name: "Medium Priority (3)",
    value: jobs.filter((job) => job.priority === 3).length,
    color: "#f39c12"
  },
  {
    name: "Low Priority (1–2)",
    value: jobs.filter((job) => job.priority <= 2).length,
    color: "#20a779"
  }
].filter((item) => item.value > 0);

// Production Schedule Timeline
const scheduleData = result
  ? result.scheduled_jobs.map((job) => ({
      job: job.job_name,
      startTime: job.start_time_hours,
      duration: Number(
        (job.completion_time_hours - job.start_time_hours).toFixed(2)
      )
    }))
  : [];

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

          <div className="production-analytics">

            <h3>Production Performance Analytics</h3>

            <div className="production-analytics-grid">

              <div className="production-analytics-card">
                <span>Total Production Jobs</span>
                <h3>{result.total_jobs}</h3>
                <p>Jobs included in optimization</p>
              </div>

              <div className="production-analytics-card">
                <span>Deadlines Met</span>
                <h3>{result.deadlines_met}</h3>
                <p>Successfully completed on time</p>
              </div>

              <div className="production-analytics-card">
                <span>Delayed Jobs</span>
                <h3>{result.total_jobs - result.deadlines_met}</h3>
                <p>Jobs requiring attention</p>
              </div>

              <div className="production-analytics-card">
                <span>Available Machines</span>
                <h3>{machines.length}</h3>
                <p>Machines in the production plan</p>
              </div>

            </div>

            <div className="production-charts-grid">

              <div className="production-chart-card">
                <h3>Machine-wise Production Workload</h3>
                <p>Total scheduled working hours assigned to each machine.</p>

                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={machineWorkloadData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="machine" />
                    <YAxis />
                    <Tooltip />
                    <Legend />

                    <Bar
                      dataKey="workload"
                      name="Working Hours"
                      fill="#4778ed"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="production-chart-card">
                <h3>Job Priority Distribution</h3>
                <p>Distribution of jobs according to their assigned priority.</p>

                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={priorityData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      innerRadius={55}
                      paddingAngle={4}
                      label
                    >
                      {priorityData.map((item, index) => (
                        <Cell
                          key={`priority-${index}`}
                          fill={item.color}
                        />
                      ))}
                    </Pie>

                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="production-chart-card production-timeline-card">
                <h3>Production Schedule Timeline</h3>
                <p>Scheduled starting time and processing duration for each job.</p>

                <ResponsiveContainer width="100%" height={320}>
                  <BarChart
                    data={scheduleData}
                    layout="vertical"
                    margin={{ top: 10, right: 25, left: 20, bottom: 10 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />

                    <XAxis type="number" />

                    <YAxis
                      type="category"
                      dataKey="job"
                      width={110}
                    />

                    <Tooltip />

                    <Legend />

                    <Bar
                      dataKey="startTime"
                      stackId="schedule"
                      fill="transparent"
                      name="Start Offset"
                    />

                    <Bar
                      dataKey="duration"
                      stackId="schedule"
                      fill="#20a779"
                      name="Processing Duration"
                      radius={[0, 6, 6, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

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
