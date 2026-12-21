
import Procurement from "./components/Procurement";
import Inventory from "./components/Inventory";
import Quotation from "./components/Quotation";
import Production from "./components/Production";
import DecisionEngine from "./components/DecisionEngine";
import DemandForecast from "./components/DemandForecast";
import AnalysisHistory from "./components/AnalysisHistory";

import { useEffect, useState } from "react";

import {
  LayoutDashboard,
  ShoppingCart,
  Boxes,
  Calculator,
  Factory,
  BrainCircuit,
  Settings,
  Bell,
  Search,
  TrendingUp,
  Package,
  AlertTriangle,
  Clock,
  CheckCircle2,
  ArrowUpRight
} from "lucide-react";

import api from "./api";
import "./App.css";

function App() {
  const [dashboard, setDashboard] = useState(null);
  const [activePage, setActivePage] = useState("Dashboard");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // Shared results for AI Decision Engine
  const [inventoryResults, setInventoryResults] = useState(null);
  const [supplierResults, setSupplierResults] = useState(null);
  const [productionResults, setProductionResults] = useState(null);
  const [quotationResult, setQuotationResult] = useState(null);
  const [decisionResults, setDecisionResults] = useState(null);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/dashboard");
      setDashboard(response.data);
    } catch (err) {
      console.error("Dashboard API error:", err);
      setError(
        "Unable to connect to the FactoryMind AI backend. Please check whether FastAPI is running."
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalysisHistory = async () => {
  try {
    const response = await api.get("/api/analyses/history");

    const analyses = response.data.analyses || [];

    // Find the latest saved result for each module
    const latestRecord = (type) =>
      analyses.find((record) => record.analysis_type === type);

    const procurement = latestRecord("procurement");
    const inventory = latestRecord("inventory");
    const quotation = latestRecord("quotation");
    const production = latestRecord("production");
    const decisions = latestRecord("decision_engine");

    // Restore saved results into React state
    if (procurement) {
      setSupplierResults(procurement.payload.rankings);
    }

    if (inventory) {
      setInventoryResults(inventory.payload.inventory_analysis);
    }

    if (quotation) {
      setQuotationResult(quotation.payload.quotation);
    }

    if (production) {
      setProductionResults(
        production.payload.production_optimization
      );
    }

    if (decisions) {
      setDecisionResults(decisions.payload.factory_decisions);
    }

    console.log("FactoryMind AI: Saved analysis history restored!");
  } catch (err) {
    console.error("Unable to restore saved analysis history:", err);
  }
};

useEffect(() => {
  fetchDashboard();
  fetchAnalysisHistory();
}, []);

  const modules = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Procurement", icon: ShoppingCart },
  { name: "Inventory", icon: Boxes },
  { name: "Demand Forecasting", icon: TrendingUp },
  { name: "Cost & Quotation", icon: Calculator },
  { name: "Production", icon: Factory },
  { name: "AI Decision Engine", icon: BrainCircuit },
  { name: "Analysis History", icon: Clock }
];

  const stats = dashboard
    ? [
        {
          title: "Total Orders",
          value: dashboard.metrics.total_orders.toLocaleString("en-IN"),
          icon: ShoppingCart
        },
        {
          title: "Inventory Value",
          value: `₹${(dashboard.metrics.inventory_value / 100000).toFixed(1)}L`,
          icon: Boxes
        },
        {
          title: "Revenue at Risk",
          value: `₹${(dashboard.metrics.revenue_at_risk / 100000).toFixed(1)}L`,
          icon: AlertTriangle
        },
        {
          title: "Production Efficiency",
          value: `${dashboard.metrics.production_efficiency}%`,
          icon: Factory
        }
      ]
    : [];

  const formatPriority = (priority) => priority?.toUpperCase() || "INFO";

const liveModuleStats = [
  {
    title: "Inventory Items Analyzed",
    value: inventoryResults
      ? inventoryResults.length
      : "Not analyzed",
  },
  {
    title: "High-Risk Inventory Items",
    value: inventoryResults
      ? inventoryResults.filter(item => item.risk === "HIGH").length
      : "Not analyzed",
  },
  {
    title: "Suppliers Evaluated",
    value: supplierResults
      ? supplierResults.length
      : "Not analyzed",
  },
  {
    title: "Production Jobs Scheduled",
    value: productionResults
      ? productionResults.total_jobs
      : "Not analyzed",
  },
  {
    title: "Jobs Meeting Deadlines",
    value: productionResults
      ? productionResults.deadlines_met
      : "Not analyzed",
  },
  {
    title: "Recommended Quotation",
    value: quotationResult
      ? `₹${quotationResult.recommended_price.toLocaleString("en-IN")}`
      : "Not generated",
  }
];
  const displayedSuppliers =
  supplierResults ?? dashboard?.suppliers ?? [];

  const displayedRecommendations =
  decisionResults?.decisions ?? dashboard?.recommendations ?? [];


  const getRecommendationIcon = (priority) => {
    if (priority === "HIGH") return AlertTriangle;
    if (priority === "MEDIUM") return CheckCircle2;
    return Clock;
  };

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">F</div>
          <div>
            <h2>FactoryMind</h2>
            <span>INTELLIGENCE PLATFORM</span>
          </div>
        </div>

        <div className="menu-label">WORKSPACE</div>

        <nav>
          {modules.map((module, index) => {
            const Icon = module.icon;

            return (
              <a
                href="#"
                key={module.name}
                className={`nav-item ${
                  activePage === module.name ? "active" : ""
                }`}
                onClick={(event) => {
                  event.preventDefault();
                  setActivePage(module.name);
                }}
              >
                <Icon size={19} />
                <span>{module.name}</span>
              </a>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <Settings size={18} />
          <span>Settings</span>
        </div>

        <div className="team-label">POWERED BY AGENTIC FORGE</div>
      </aside>

      <main className="main-content">
        {activePage === "Procurement" ? (
  <Procurement onResultsChange={setSupplierResults} />
) : activePage === "Inventory" ? (
  <Inventory onResultsChange={setInventoryResults} />
) : activePage === "Cost & Quotation" ? (
  <Quotation onResultsChange={setQuotationResult} />
) : activePage === "Production" ? (
  <Production onResultsChange={setProductionResults} />
) : activePage === "AI Decision Engine" ? (
  <DecisionEngine
    inventoryResults={inventoryResults}
    supplierResults={supplierResults}
    productionResults={productionResults}
    quotationResult={quotationResult}
    onResultsChange={setDecisionResults}
  />
) : activePage === "Demand Forecasting" ? (
  <DemandForecast />
) : activePage === "Analysis History" ? (
  <AnalysisHistory />
) : (
  <>
        <header className="topbar">
          <div>
            <h1>Manufacturing Overview</h1>
            <p>Monitor operations and make smarter factory decisions.</p>
          </div>

          <div className="top-actions">
            <div className="search-box">
              <Search size={17} />
              <input placeholder="Search operations..." />
            </div>

            <button className="icon-button" aria-label="Notifications">
              <Bell size={20} />
            </button>

            <div className="profile">AF</div>
          </div>
        </header>

        <section className="welcome-banner">
          <div>
            <span className="eyebrow">FACTORYMIND AI INTELLIGENCE</span>
            <h2>Good to see you, Factory Manager.</h2>
            <p>
              Your manufacturing intelligence centre is ready.
              Review your operations and discover improvement opportunities.
            </p>
          </div>

          <div className="banner-icon">
            <BrainCircuit size={65} />
          </div>
        </section>

        {loading && (
          <section className="panel">
            <p>Loading dashboard data from FactoryMind AI backend...</p>
          </section>
        )}

        {error && (
          <section className="panel">
            <p>{error}</p>
            <button onClick={fetchDashboard}>Retry Connection</button>
          </section>
        )}

        {dashboard && !loading && (
          <>
            <section className="stats-grid">
              {stats.map((stat) => {
                const Icon = stat.icon;

                return (
                  <div className="stat-card" key={stat.title}>
                    <div className="stat-top">
                      <span>{stat.title}</span>
                      <div className="stat-icon">
                        <Icon size={20} />
                      </div>
                    </div>

                    <h2>{stat.value}</h2>

                    <div className="stat-change">
                      <TrendingUp size={15} />
                      <span>Backend data</span>
                      <small>FactoryMind API</small>
                    </div>
                  </div>
                );
              })}
            </section>

            <section className="panel live-intelligence-panel">
              <div className="panel-heading">
                <div>
                  <h3>Live Factory Intelligence</h3>
                  <p>Real-time results from your operational modules</p>
                </div>
                <BrainCircuit size={23} />
              </div>

              <div className="stats-grid">
                {liveModuleStats.map((stat) => (
                  <div className="stat-card" key={stat.title}>
                    <div className="stat-top">
                      <span>{stat.title}</span>
                    </div>

                    <h2>{stat.value}</h2>

                    <div className="stat-change">
                      <span>
                        {stat.value === "Not analyzed" ||
                        stat.value === "Not generated"
                          ? "Awaiting module analysis"
                          : "Live module result"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>


            <section className="content-grid">
              <div className="panel">
                <div className="panel-heading">
                  <div>
                    <h3>AI Decision Centre</h3>
                    <p>Manufacturing recommendations</p>
                  </div>
                  <BrainCircuit size={23} />
                </div>

                {displayedRecommendations.map((recommendation, index) => {
                  const Icon = getRecommendationIcon(
                    recommendation.priority
                  );

                  return (
                    <div className="recommendation" key={index}>
                      <div
                        className={`recommendation-icon ${
                          recommendation.priority === "HIGH"
                            ? "warning"
                            : recommendation.priority === "MEDIUM"
                            ? "success"
                            : "info"
                        }`}
                      >
                        <Icon size={20} />
                      </div>

                      <div>
                        <strong>{recommendation.title}</strong>
                        <p>
                          {recommendation.description || recommendation.reason}
                        </p>

                        {recommendation.recommendation && (
                          <p>
                            <strong>Action:</strong> {recommendation.recommendation}
                          </p>
                        )}
                      </div>

                      <span
                        className={`priority ${
                          recommendation.priority === "HIGH" ? "" : "normal"
                        }`}
                      >
                        {formatPriority(recommendation.priority)}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="panel">
                <div className="panel-heading">
                  <div>
                    <h3>Operational Performance</h3>
                    <p>Efficiency indicators</p>
                  </div>
                  <ArrowUpRight size={21} />
                </div>

                {[
                  {
                    name: "Production efficiency",
                    value: dashboard.performance.production_efficiency,
                    className: ""
                  },
                  {
                    name: "Inventory availability",
                    value: dashboard.performance.inventory_availability,
                    className: "blue"
                  },
                  {
                    name: "Order completion",
                    value: dashboard.performance.order_completion,
                    className: "green"
                  }
                ].map((item) => (
                  <div className="performance-item" key={item.name}>
                    <div>
                      <span>{item.name}</span>
                      <strong>{item.value}%</strong>
                    </div>

                    <div className="progress-track">
                      <div
                        className={`progress-fill ${item.className}`}
                        style={{ width: `${item.value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="panel supplier-panel">
              <div className="panel-heading">
                <div>
                  <h3>Smart Procurement Intelligence</h3>
                  <p>Supplier comparison</p>
                </div>
                <Package size={22} />
              </div>

              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Supplier</th>
                      <th>Unit Price</th>
                      <th>Delivery</th>
                      <th>AI Score</th>
                      <th>Recommendation</th>
                    </tr>
                  </thead>

                  <tbody>
                    {displayedSuppliers.map((supplier, index) => (
                      <tr key={supplier.name}>
                        <td>{supplier.name}</td>
                        <td>₹{supplier.price}</td>
                        <td>{supplier.delivery_days} days</td>
                        <td>
                          <strong>{supplier.score}/100</strong>
                        </td>
                        <td>
                          {index === 0 ? (
                            <span className="recommended">Recommended</span>
                          ) : (
                            <span className="alternative">Alternative</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <footer>
              <span>FactoryMind AI © 2026</span>
              <span>Built by Agentic Forge</span>
            </footer>

            <p style={{ fontSize: "11px", color: "#888", marginTop: "10px" }}>
              Data source: {dashboard.data_type}
            </p>
          </>
        )}
            </>
    )}
      </main>
    </div>
  );
}

export default App;
