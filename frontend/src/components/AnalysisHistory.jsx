
import { useEffect, useState } from "react";
import api from "../api";

function AnalysisHistory() {
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchHistory = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/analyses/history");

      setAnalyses(response.data.analyses || []);
    } catch (err) {
      console.error("Analysis history error:", err);
      setError("Unable to load analysis history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  return (
    <div className="module-container">
      <div className="module-header">
        <div>
          <h1>Analysis History</h1>
          <p>View previously saved FactoryMind AI analyses.</p>
        </div>

        <button onClick={fetchHistory}>
          Refresh History
        </button>
      </div>

      <div className="panel">
        <h3>Saved Analysis Records</h3>

        {loading && <p>Loading analysis history...</p>}

        {error && <p>{error}</p>}

        {!loading && !error && (
          <>
            <h2>Total Records: {analyses.length}</h2>

            {analyses.length === 0 ? (
              <p>No analysis records found.</p>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Analysis Type</th>
                      <th>Created At</th>
                      <th>Details</th>
                    </tr>
                  </thead>

                  <tbody>
                    {analyses.map((record) => (
                      <tr key={record.id}>
                        <td>{record.id}</td>
                        <td>
                          {record.analysis_type.replaceAll("_", " ")}
                        </td>
                        <td>
                          {new Date(record.created_at).toLocaleString()}
                        </td>
                        <td>
                          <details>
                            <summary>View Details</summary>
                            <pre style={{
                              whiteSpace: "pre-wrap",
                              maxWidth: "400px",
                              overflowWrap: "anywhere"
                            }}>
                              {JSON.stringify(record.payload, null, 2)}
                            </pre>
                          </details>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default AnalysisHistory;
