
import { useState } from "react";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from "recharts";

import api from "../api";

function DecisionEngine({
  inventoryResults,
  supplierResults,
  productionResults,
  quotationResult,
  onResultsChange
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  // Decision Priority Distribution
  const priorityData = result
    ? [
        {
          name: "High Priority",
          value: result.decisions.filter(
            (item) => item.priority.toUpperCase() === "HIGH"
          ).length,
          color: "#e74c3c"
        },
        {
          name: "Medium Priority",
          value: result.decisions.filter(
            (item) => item.priority.toUpperCase() === "MEDIUM"
          ).length,
          color: "#f39c12"
        },
        {
          name: "Low Priority",
          value: result.decisions.filter(
            (item) => item.priority.toUpperCase() === "LOW"
          ).length,
          color: "#20a779"
        }
      ].filter((item) => item.value > 0)
    : [];

  // Decision Category Distribution
  const categoryData = result
    ? Object.entries(
        result.decisions.reduce((categories, decision) => {
          categories[decision.category] =
            (categories[decision.category] || 0) + 1;

          return categories;
        }, {})
      ).map(([category, count]) => ({
        category,
        count
      }))
    : [];

  // Decision Summary Metrics
  const highPriorityCount = result
    ? result.decisions.filter(
        (item) => item.priority.toUpperCase() === "HIGH"
      ).length
    : 0;

  const mediumPriorityCount = result
    ? result.decisions.filter(
        (item) => item.priority.toUpperCase() === "MEDIUM"
      ).length
    : 0;

  const lowPriorityCount = result
    ? result.decisions.filter(
        (item) => item.priority.toUpperCase() === "LOW"
      ).length
    : 0;

  const hasAllResults =
    inventoryResults !== null &&
    supplierResults !== null &&
    productionResults !== null &&
    quotationResult !== null;

  const generateDecisions = async () => {
    if (!hasAllResults) {
      setError("Please run all four modules before generating factory decisions.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);
    if (onResultsChange) {
      onResultsChange(null);
    }

    try {
      const response = await api.post("/api/decisions/generate", {
        inventory_results: inventoryResults,
        supplier_results: supplierResults,
        production_results: productionResults,
        quotation_result: quotationResult
      });

      const decisionData = response.data.factory_decisions;

      setResult(decisionData);

      if (onResultsChange) {
        onResultsChange(decisionData);
      }
    } catch (err) {
      console.error("Decision Engine Error:", err);

      setError(
        err.response?.data?.detail ||
        "Unable to generate factory decisions. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="decision-page">
      <h2>AI Decision Engine</h2>

      <p>
        Generate coordinated recommendations using
        FactoryMind AI's operational intelligence modules.
      </p>

      {/* Step 62: Module Readiness Status */}
      <div className="decision-readiness">
        <h3>Module Analysis Status</h3>

        <p>
          Inventory: {inventoryResults !== null ? "Ready" : "Pending"}
        </p>

        <p>
          Procurement: {supplierResults !== null ? "Ready" : "Pending"}
        </p>

        <p>
          Production: {productionResults !== null ? "Ready" : "Pending"}
        </p>

        <p>
          Quotation: {quotationResult !== null ? "Ready" : "Pending"}
        </p>
      </div>

      {/* Step 63: Generate Decisions Button */}
      <button
        onClick={generateDecisions}
        disabled={!hasAllResults || loading}
      >
        {loading ? "Analyzing Factory Data..." : "Generate AI Decisions"}
      </button>

      {error && (
        <p className="error-message">{error}</p>
      )}

      {result && (
        <div className="decision-results">
          <div className="decision-summary">
            <h3>Decision Summary</h3>
            <strong>{result.total_decisions}</strong>
            <p>Recommendations generated</p>
          </div>

          <div className="decision-analytics">

            <h3>Factory Decision Intelligence</h3>

            <div className="decision-analytics-grid">

              <div className="decision-analytics-card total">
                <span>Total Decisions</span>
                <h3>{result.total_decisions}</h3>
                <p>Recommendations generated</p>
              </div>

              <div className="decision-analytics-card high">
                <span>High Priority</span>
                <h3>{highPriorityCount}</h3>
                <p>Requires immediate attention</p>
              </div>

              <div className="decision-analytics-card medium">
                <span>Medium Priority</span>
                <h3>{mediumPriorityCount}</h3>
                <p>Requires monitoring</p>
              </div>

              <div className="decision-analytics-card low">
                <span>Low Priority</span>
                <h3>{lowPriorityCount}</h3>
                <p>Routine recommendations</p>
              </div>

            </div>

            <div className="decision-charts-grid">

              <div className="decision-chart-card">
                <h3>Decision Priority Distribution</h3>
                <p>Breakdown of recommendations by urgency.</p>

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

              <div className="decision-chart-card">
                <h3>Recommendation Category Analysis</h3>
                <p>Number of recommendations generated for each factory area.</p>

                <ResponsiveContainer width="100%" height={300}>
                  <BarChart
                    data={categoryData}
                    margin={{ top: 15, right: 20, left: 5, bottom: 15 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />

                    <XAxis
                      dataKey="category"
                      tick={{ fontSize: 11 }}
                      interval={0}
                      angle={-15}
                      textAnchor="end"
                      height={65}
                    />

                    <YAxis allowDecimals={false} />

                    <Tooltip />

                    <Legend />

                    <Bar
                      dataKey="count"
                      name="Recommendations"
                      fill="#4778ed"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

            </div>
          </div>


          <div className="decision-list">
            {result.decisions.map((decision, index) => (
              <div className="decision-card" key={index}>
                <div className="decision-card-header">
                  <h3>{decision.title}</h3>

                  <span className={`priority ${decision.priority.toLowerCase()}`}>
                    {decision.priority}
                  </span>
                </div>

                <p>
                  <strong>Category:</strong> {decision.category}
                </p>

                <p>
                  <strong>Reason:</strong> {decision.reason}
                </p>

                <p>
                  <strong>Recommendation:</strong>{" "}
                  {decision.recommendation}
                </p>
              </div>
            ))}
          </div>

          <p className="decision-note">
            Recommendations are rule-based and should be reviewed
            by a factory manager before implementation.
          </p>
        </div>
      )}
    </div>
  );
}

export default DecisionEngine;
