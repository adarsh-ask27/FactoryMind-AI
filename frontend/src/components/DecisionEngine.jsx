
import { useState } from "react";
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
