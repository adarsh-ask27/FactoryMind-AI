
import { useState } from "react";
import api from "../api";
import {
  Plus,
  Trash2,
  BrainCircuit,
  Trophy,
  Search,
  LoaderCircle
} from "lucide-react";

function Procurement({ onResultsChange }) {
  const [suppliers, setSuppliers] = useState([
    {
      name: "Supplier X",
      price: 40,
      delivery_days: 8,
      reliability: 85
    },
    {
      name: "Supplier Y",
      price: 45,
      delivery_days: 3,
      reliability: 95
    },
    {
      name: "Supplier Z",
      price: 50,
      delivery_days: 5,
      reliability: 90
    }
  ]);

  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const updateSupplier = (index, field, value) => {
    setSuppliers((previous) =>
      previous.map((supplier, i) =>
        i === index
          ? { ...supplier, [field]: value }
          : supplier
      )
    );

    setResults(null);
  };

  const addSupplier = () => {
    setSuppliers((previous) => [
      ...previous,
      {
        name: `Supplier ${previous.length + 1}`,
        price: 40,
        delivery_days: 5,
        reliability: 80
      }
    ]);

    setResults(null);
  };

  const removeSupplier = (index) => {
    setSuppliers((previous) =>
      previous.filter((_, i) => i !== index)
    );

    setResults(null);
  };

  const analyzeSuppliers = async () => {
    setLoading(true);
    setError("");
    setResults(null);
    if (onResultsChange) {
  onResultsChange(null);
}

    try {
      const response = await api.post(
        "/api/procurement/analyze",
        { suppliers }
      );

      setResults(response.data);

if (onResultsChange) {
  onResultsChange(response.data.rankings);
}
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.detail ||
        "Unable to analyze suppliers. Please check the entered details and backend."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="procurement-page">
      <div className="procurement-header">
        <div>
          <h1>Smart Procurement Intelligence</h1>
          <p>
            Compare suppliers and discover the best procurement option.
          </p>
        </div>

        <BrainCircuit size={36} />
      </div>

      <div className="procurement-panel">
        <h2>Supplier Information</h2>
        <p>Enter supplier details to evaluate their performance.</p>

        <div className="procurement-table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Supplier Name</th>
                <th>Price (₹)</th>
                <th>Delivery (Days)</th>
                <th>Reliability (%)</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {suppliers.map((supplier, index) => (
                <tr key={index}>
                  <td>
                    <input
                      value={supplier.name}
                      onChange={(e) =>
                        updateSupplier(index, "name", e.target.value)
                      }
                    />
                  </td>

                  <td>
                    <input
                      type="number"
                      min="0.01"
                      value={supplier.price}
                      onChange={(e) =>
                        updateSupplier(index, "price", e.target.value)
                      }
                    />
                  </td>

                  <td>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={supplier.delivery_days}
                      onChange={(e) =>
                        updateSupplier(index, "delivery_days", e.target.value)
                      }
                    />
                  </td>

                  <td>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={supplier.reliability}
                      onChange={(e) =>
                        updateSupplier(index, "reliability", e.target.value)
                      }
                    />
                  </td>

                  <td>
                    <button
                      className="procurement-delete"
                      onClick={() => removeSupplier(index)}
                      disabled={suppliers.length <= 1}
                      aria-label="Remove supplier"
                    >
                      <Trash2 size={17} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="procurement-actions">
          <button
            className="procurement-add"
            onClick={addSupplier}
          >
            <Plus size={17} /> Add Supplier
          </button>

          <button
            className="procurement-analyze"
            onClick={analyzeSuppliers}
            disabled={loading || suppliers.length === 0}
          >
            {loading ? (
              <>
                <LoaderCircle size={17} /> Analyzing...
              </>
            ) : (
              <>
                <Search size={17} /> Analyze Suppliers
              </>
            )}
          </button>
        </div>

        {error && <p className="procurement-error">{error}</p>}
      </div>

      {results && (
        <div className="procurement-panel procurement-results">
          <h2>
            <BrainCircuit size={23} /> Analysis Results
          </h2>

          <div className="winner-card">
            <Trophy size={28} />
            <div>
              <span>Recommended Supplier</span>
              <h2>{results.recommended_supplier.name}</h2>
              <p>
                Final Score: {results.recommended_supplier.score}/100
              </p>
            </div>
          </div>

          <h3>Supplier Rankings</h3>

          <div className="procurement-table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Supplier</th>
                  <th>Price</th>
                  <th>Delivery</th>
                  <th>Reliability</th>
                  <th>Score</th>
                </tr>
              </thead>

              <tbody>
                {results.rankings.map((supplier, index) => (
                  <tr key={supplier.name}>
                    <td>#{index + 1}</td>
                    <td>{supplier.name}</td>
                    <td>₹{supplier.price}</td>
                    <td>{supplier.delivery_days} days</td>
                    <td>{supplier.reliability}%</td>
                    <td>
                      <strong>{supplier.score}/100</strong>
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

export default Procurement;
