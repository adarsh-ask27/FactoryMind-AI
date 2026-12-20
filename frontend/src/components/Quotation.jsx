
import { useState } from "react";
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
    </div>
  );
}

export default Quotation;
