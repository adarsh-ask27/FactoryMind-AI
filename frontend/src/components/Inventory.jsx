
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

function Inventory({ onResultsChange })  {
  const [items, setItems] = useState([
    {
      name: "Steel",
      current_stock: 100,
      daily_consumption: 10,
      lead_time: 5,
      safety_stock: 20,
    },
    {
      name: "Aluminium",
      current_stock: 30,
      daily_consumption: 8,
      lead_time: 6,
      safety_stock: 15,
    },
    {
      name: "Copper",
      current_stock: 200,
      daily_consumption: 10,
      lead_time: 5,
      safety_stock: 30,
    },
  ]);

  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  // Inventory Risk Distribution
  const riskData = [
    {
      name: "High Risk",
      value: results.filter((item) => item.risk === "HIGH").length,
      color: "#e74c3c"
    },
    {
      name: "Medium Risk",
      value: results.filter((item) => item.risk === "MEDIUM").length,
      color: "#f39c12"
    },
    {
      name: "Low Risk",
      value: results.filter((item) => item.risk === "LOW").length,
      color: "#20a779"
    }
  ];

  // Material-wise Stock Availability
  const stockData = results.map((item) => ({
    material: item.name,
    daysRemaining: item.days_remaining,
    reorderQuantity: item.reorder_quantity
  }));

  // Inventory Summary
  const totalMaterials = results.length;

  const highRiskCount = riskData[0].value;
  const mediumRiskCount = riskData[1].value;
  const lowRiskCount = riskData[2].value;

  const updateItem = (index, field, value) => {
    const updatedItems = [...items];

    updatedItems[index] = {
      ...updatedItems[index],
      [field]:
        field === "name" ? value : Number(value),
    };

    setItems(updatedItems);
  };

  const addItem = () => {
    setItems([
      ...items,
      {
        name: `Material ${items.length + 1}`,
        current_stock: 50,
        daily_consumption: 5,
        lead_time: 4,
        safety_stock: 10,
      },
    ]);
  };

  const removeItem = (index) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const analyzeInventory = async () => {
    setLoading(true);
    setError("");
    setResults([]);
    if (onResultsChange) {
  onResultsChange(null);
}

    try {
      const response = await api.post(
        "/api/inventory/analyze",
        { items }
      );

      const inventoryData = response.data.inventory_analysis;

        setResults(inventoryData);

        if (onResultsChange) {
        onResultsChange(inventoryData);
        }
    } catch (err) {
      setError(
        err.response?.data?.detail
          ? JSON.stringify(err.response.data.detail)
          : "Unable to analyze inventory. Check whether the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="inventory-page">
      <div className="page-header">
        <div>
          <h1>Predictive Inventory Management</h1>
          <p>
            Monitor stock levels, identify shortage risks,
            and calculate recommended reorder quantities.
          </p>
        </div>

        <button onClick={addItem} className="add-btn">
          + Add Material
        </button>
      </div>

      <div className="inventory-input-section">
        <h2>Material Inventory</h2>

        <div className="inventory-table-wrapper">
          <table className="inventory-table">
            <thead>
              <tr>
                <th>Material</th>
                <th>Current Stock</th>
                <th>Daily Usage</th>
                <th>Lead Time (Days)</th>
                <th>Safety Stock</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {items.map((item, index) => (
                <tr key={index}>
                  <td>
                    <input
                      value={item.name}
                      onChange={(e) =>
                        updateItem(index, "name", e.target.value)
                      }
                    />
                  </td>

                  <td>
                    <input
                      type="number"
                      min="0"
                      value={item.current_stock}
                      onChange={(e) =>
                        updateItem(index, "current_stock", e.target.value)
                      }
                    />
                  </td>

                  <td>
                    <input
                      type="number"
                      min="0.01"
                      value={item.daily_consumption}
                      onChange={(e) =>
                        updateItem(index, "daily_consumption", e.target.value)
                      }
                    />
                  </td>

                  <td>
                    <input
                      type="number"
                      min="1"
                      value={item.lead_time}
                      onChange={(e) =>
                        updateItem(index, "lead_time", e.target.value)
                      }
                    />
                  </td>

                  <td>
                    <input
                      type="number"
                      min="0"
                      value={item.safety_stock}
                      onChange={(e) =>
                        updateItem(index, "safety_stock", e.target.value)
                      }
                    />
                  </td>

                  <td>
                    <button
                      className="remove-btn"
                      onClick={() => removeItem(index)}
                      disabled={items.length === 1}
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <button
          className="analyze-btn"
          onClick={analyzeInventory}
          disabled={loading}
        >
          {loading ? "Analyzing..." : "Analyze Inventory"}
        </button>

        {error && <p className="error-message">{error}</p>}
      </div>

      {results.length > 0 && (
        <div className="inventory-results">
          <div className="inventory-analytics">
            <h2>Inventory Risk Overview</h2>

            <div className="risk-summary-grid">

              <div className="risk-summary-card total">
                <span>Total Materials</span>
                <h3>{totalMaterials}</h3>
                <p>Materials analyzed</p>
              </div>

              <div className="risk-summary-card high">
                <span>High Risk</span>
                <h3>{highRiskCount}</h3>
                <p>Immediate attention required</p>
              </div>

              <div className="risk-summary-card medium">
                <span>Medium Risk</span>
                <h3>{mediumRiskCount}</h3>
                <p>Monitor stock levels</p>
              </div>

              <div className="risk-summary-card low">
                <span>Low Risk</span>
                <h3>{lowRiskCount}</h3>
                <p>Stock levels are sufficient</p>
              </div>

            </div>
            <div className="inventory-charts-grid">

              <div className="inventory-chart-card">
                <h3>Inventory Risk Distribution</h3>

                <p>Breakdown of materials by inventory risk level.</p>

                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={riskData.filter((item) => item.value > 0)}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={95}
                      innerRadius={55}
                      paddingAngle={4}
                      label
                    >
                      {riskData
                        .filter((item) => item.value > 0)
                        .map((item, index) => (
                          <Cell
                            key={`risk-${index}`}
                            fill={item.color}
                          />
                        ))}
                    </Pie>

                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="inventory-chart-card">
                <h3>Material-wise Stock Availability</h3>

                <p>Estimated days remaining for each material.</p>

                <ResponsiveContainer width="100%" height={300}>
                  <BarChart
                    data={stockData}
                    margin={{
                      top: 15,
                      right: 20,
                      left: 0,
                      bottom: 15
                    }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />

                    <XAxis
                      dataKey="material"
                      tick={{ fontSize: 12 }}
                    />

                    <YAxis
                      label={{
                        value: "Days Remaining",
                        angle: -90,
                        position: "insideLeft"
                      }}
                    />

                    <Tooltip />

                    <Legend />

                    <Bar
                      dataKey="daysRemaining"
                      name="Days Remaining"
                      fill="#4778ed"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="inventory-chart-card">
                <h3>Recommended Reorder Quantity</h3>

                <p>Material quantities recommended for replenishment.</p>

                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={stockData}>
                    <CartesianGrid strokeDasharray="3 3" />

                    <XAxis dataKey="material" />

                    <YAxis />

                    <Tooltip />

                    <Legend />

                    <Bar
                      dataKey="reorderQuantity"
                      name="Reorder Quantity"
                      fill="#20a779"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>        
            </div>
          </div>

          <h2>Inventory Analysis Results</h2>

          <div className="inventory-cards">
            {results.map((item, index) => (
              <div className="inventory-card" key={index}>
                <h3>{item.name}</h3>

                <p>
                  Current Stock: <strong>{item.current_stock}</strong>
                </p>

                <p>
                  Days Remaining: <strong>{item.days_remaining}</strong>
                </p>

                <p>
                  Reorder Point: <strong>{item.reorder_point}</strong>
                </p>

                <p>
                  Reorder Quantity:{" "}
                  <strong>{item.reorder_quantity}</strong>
                </p>

                <span className={`risk-badge ${item.risk.toLowerCase()}`}>
                  {item.risk} RISK
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default Inventory;
