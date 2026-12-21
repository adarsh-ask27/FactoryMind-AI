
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

function Quotation({ onResultsChange }) {
  const [form, setForm] = useState({
    material_cost: 10000,
    labour_cost: 3000,
    machine_cost: 2000,
    overhead_cost: 1000,
    profit_margin: 20,
  });

  const [quotation, setQuotation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  // Quotation Cost Breakdown
  const costData = quotation
    ? [
        {
          name: "Material",
          value: quotation.material_cost,
          color: "#4778ed"
        },
        {
          name: "Labour",
          value: quotation.labour_cost,
          color: "#20a779"
        },
        {
          name: "Machine",
          value: quotation.machine_cost,
          color: "#f39c12"
        },
        {
          name: "Overhead",
          value: quotation.overhead_cost,
          color: "#9b59b6"
        }
      ].filter((item) => item.value > 0)
    : [];

  // Quotation Price Comparison
  const priceComparisonData = quotation
    ? [
        {
          name: "Manufacturing Cost",
          amount: quotation.total_cost
        },
        {
          name: "Expected Profit",
          amount: quotation.expected_profit
        },
        {
          name: "Selling Price",
          amount: quotation.recommended_price
        }
      ]
    : [];

  const updateField = (field, value) => {
    setForm({
      ...form,
      [field]: Number(value),
    });
    setQuotation(null);

    if (onResultsChange) {
    onResultsChange(null);
    }
  };

  const generateQuotation = async () => {
    setLoading(true);
    setError("");
    setQuotation(null);

    if (onResultsChange) {
    onResultsChange(null);
    }

    try {
      const response = await api.post(
        "/api/quotation/generate",
        form
      );

      const quotationData = response.data.quotation;

        setQuotation(quotationData);

        if (onResultsChange) {
        onResultsChange(quotationData);
        }
    } catch (err) {
      setError(
        err.response?.data?.detail
          ? JSON.stringify(err.response.data.detail)
          : "Unable to generate quotation. Check whether the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(value);

  return (
    <div className="quotation-page">
      <div className="page-header">
        <div>
          <h1>AI Quotation Generator</h1>
          <p>
            Calculate manufacturing costs and generate
            recommended selling prices.
          </p>
        </div>
      </div>

      <div className="quotation-layout">
        <div className="quotation-form">
          <h2>Manufacturing Cost Details</h2>

          <div className="quotation-field">
            <label>Raw Material Cost (₹)</label>
            <input
              type="number"
              min="0"
              value={form.material_cost}
              onChange={(e) =>
                updateField("material_cost", e.target.value)
              }
            />
          </div>

          <div className="quotation-field">
            <label>Labour Cost (₹)</label>
            <input
              type="number"
              min="0"
              value={form.labour_cost}
              onChange={(e) =>
                updateField("labour_cost", e.target.value)
              }
            />
          </div>

          <div className="quotation-field">
            <label>Machine Operating Cost (₹)</label>
            <input
              type="number"
              min="0"
              value={form.machine_cost}
              onChange={(e) =>
                updateField("machine_cost", e.target.value)
              }
            />
          </div>

          <div className="quotation-field">
            <label>Additional Overhead Cost (₹)</label>
            <input
              type="number"
              min="0"
              value={form.overhead_cost}
              onChange={(e) =>
                updateField("overhead_cost", e.target.value)
              }
            />
          </div>

          <div className="quotation-field">
            <label>Desired Profit Margin (%)</label>
            <input
              type="number"
              min="0.01"
              max="99.99"
              step="0.01"
              value={form.profit_margin}
              onChange={(e) =>
                updateField("profit_margin", e.target.value)
              }
            />
          </div>

          <button
            className="generate-quotation-btn"
            onClick={generateQuotation}
            disabled={loading}
          >
            {loading ? "Generating..." : "Generate Quotation"}
          </button>

          {error && (
            <p className="error-message">{error}</p>
          )}
        </div>

        {quotation && (
          <div className="quotation-result">
            <h2>Quotation Summary</h2>

            <div className="quotation-summary-row">
              <span>Material Cost</span>
              <strong>{formatCurrency(quotation.material_cost)}</strong>
            </div>

            <div className="quotation-summary-row">
              <span>Labour Cost</span>
              <strong>{formatCurrency(quotation.labour_cost)}</strong>
            </div>

            <div className="quotation-summary-row">
              <span>Machine Cost</span>
              <strong>{formatCurrency(quotation.machine_cost)}</strong>
            </div>

            <div className="quotation-summary-row">
              <span>Overhead Cost</span>
              <strong>{formatCurrency(quotation.overhead_cost)}</strong>
            </div>

            <div className="quotation-summary-row total-cost">
              <span>Total Manufacturing Cost</span>
              <strong>{formatCurrency(quotation.total_cost)}</strong>
            </div>

            <div className="quotation-summary-row">
              <span>Profit Margin</span>
              <strong>{quotation.profit_margin}%</strong>
            </div>

            <div className="recommended-price">
              <span>Recommended Selling Price</span>
              <h2>{formatCurrency(quotation.recommended_price)}</h2>
            </div>

            <div className="expected-profit">
              <span>Expected Profit</span>
              <h3>{formatCurrency(quotation.expected_profit)}</h3>
            </div>
          </div>
        )}
            </div>

      {quotation && (
        <div className="quotation-analytics">
          <h2>Quotation Analytics Dashboard</h2>

          <div className="quotation-analytics-grid">

            <div className="quotation-analytics-card">
              <span>Total Manufacturing Cost</span>
              <h3>{formatCurrency(quotation.total_cost)}</h3>
              <p>Complete production expenses</p>
            </div>

            <div className="quotation-analytics-card">
              <span>Expected Profit</span>
              <h3>{formatCurrency(quotation.expected_profit)}</h3>
              <p>Estimated earnings</p>
            </div>

            <div className="quotation-analytics-card">
              <span>Recommended Selling Price</span>
              <h3>{formatCurrency(quotation.recommended_price)}</h3>
              <p>Suggested customer price</p>
            </div>

            <div className="quotation-analytics-card">
              <span>Profit Margin</span>
              <h3>{quotation.profit_margin}%</h3>
              <p>Desired profit margin</p>
            </div>

          </div>

          <div className="quotation-charts-grid">

            <div className="quotation-chart-card">
              <h3>Manufacturing Cost Breakdown</h3>
              <p>Contribution of each expense category.</p>

              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={costData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    innerRadius={55}
                    paddingAngle={3}
                    label
                  >
                    {costData.map((item, index) => (
                      <Cell
                        key={`cost-${index}`}
                        fill={item.color}
                      />
                    ))}
                  </Pie>

                  <Tooltip
                    formatter={(value) => formatCurrency(value)}
                  />

                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="quotation-chart-card">
              <h3>Cost and Selling Price Comparison</h3>
              <p>Comparison of production cost, profit and selling price.</p>

              <ResponsiveContainer width="100%" height={300}>
                <BarChart
                  data={priceComparisonData}
                  margin={{ top: 15, right: 20, left: 10, bottom: 15 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />

                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />

                  <YAxis />

                  <Tooltip
                    formatter={(value) => formatCurrency(value)}
                  />

                  <Legend />

                  <Bar
                    dataKey="amount"
                    name="Amount (₹)"
                    fill="#4778ed"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default Quotation;
