
import { useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from "recharts";

import api from "../api";
import "./DemandForecast.css";

function DemandForecast() {
  const [material, setMaterial] = useState("Steel");
  const [forecast, setForecast] = useState(null);
  const [evaluation, setEvaluation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const chartData = forecast
    ? [
        ...forecast.historical_data.map((item, index, array) => ({
          date: item.date,
          actual: item.actual_consumption,
          forecastLine:
            index === array.length - 1
              ? item.actual_consumption
              : null
        })),
        {
          date: forecast.next_forecast_date,
          actual: null,
          forecastLine: forecast.predicted_daily_consumption
        }
      ]
    : [];

  const fetchForecast = async () => {
    setLoading(true);
    setError("");
    setForecast(null);
    setEvaluation(null);

    try {
      const [forecastResponse, evaluationResponse] =
        await Promise.all([
          api.get(
            `/api/inventory/forecast/${encodeURIComponent(material)}`
          ),
          api.get(
            `/api/inventory/evaluate/${encodeURIComponent(material)}`
          )
        ]);

      setForecast(forecastResponse.data.forecast);
      setEvaluation(evaluationResponse.data.evaluation);

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to generate forecast or evaluate the model."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="module-card demand-forecast-page">
      <h2>AI Demand Forecasting</h2>

      <p>
        Predict material consumption using machine learning
        and evaluate forecasting accuracy.
      </p>

      <label>Select Material</label>

      <select
        value={material}
        onChange={(e) => setMaterial(e.target.value)}
      >
        <option value="Steel">Steel</option>
        <option value="Aluminium">Aluminium</option>
        <option value="Copper">Copper</option>
      </select>

      <button onClick={fetchForecast} disabled={loading}>
        {loading ? "Analyzing..." : "Generate Forecast"}
      </button>

      {error && (
        <p style={{ color: "red" }}>{error}</p>
      )}

      {forecast && (
        <div>
          <h3>Forecast Results</h3>

          <p>
            <strong>Material:</strong> {forecast.material}
          </p>

          <p>
            <strong>Predicted Daily Consumption:</strong>{" "}
            {forecast.predicted_daily_consumption}
          </p>

          <p>
            <strong>Historical Records:</strong>{" "}
            {forecast.historical_records}
          </p>

          <p>
            <strong>Training Samples:</strong>{" "}
            {forecast.training_samples}
          </p>

          <p>
            <strong>Model:</strong> {forecast.model}
          </p>
        </div>
      )}

      {forecast && (
        <div className="forecast-chart-card">
          <h3>Historical vs Predicted Demand</h3>

          <p>
            Daily material consumption compared with the
            Random Forest forecast.
          </p>

          <div className="forecast-chart-container">
            <ResponsiveContainer width="100%" height={350}>
              <LineChart
                data={chartData}
                margin={{
                  top: 15,
                  right: 25,
                  left: 5,
                  bottom: 15
                }}
              >
                <CartesianGrid strokeDasharray="3 3" />

                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11 }}
                  angle={-25}
                  textAnchor="end"
                  height={65}
                />

                <YAxis
                  label={{
                    value: "Consumption",
                    angle: -90,
                    position: "insideLeft"
                  }}
                />

                <Tooltip />

                <Legend />

                <Line
                  type="monotone"
                  dataKey="actual"
                  name="Historical Consumption"
                  stroke="#315de8"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                  connectNulls={false}
                />

                <Line
                  type="monotone"
                  dataKey="forecastLine"
                  name="Predicted Consumption"
                  stroke="#e58a26"
                  strokeWidth={3}
                  strokeDasharray="6 5"
                  dot={{ r: 5 }}
                  activeDot={{ r: 8 }}
                  connectNulls={true}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <p className="forecast-chart-note">
            Forecast for {forecast.next_forecast_date}:{" "}
            <strong>
              {forecast.predicted_daily_consumption} units/day
            </strong>
          </p>
        </div>
      )}

      {evaluation && (
        <div>
          <h3>Model Performance Evaluation</h3>

          <p>
            <strong>Training Records:</strong>{" "}
            {evaluation.training_records}
          </p>

          <p>
            <strong>Testing Records:</strong>{" "}
            {evaluation.testing_records}
          </p>

          <h4>Random Forest Regressor</h4>

          <p>
            MAE: {evaluation.random_forest.MAE}
          </p>

          <p>
            RMSE: {evaluation.random_forest.RMSE}
          </p>

          <h4>Naive Forecasting Baseline</h4>

          <p>
            MAE: {evaluation.naive_baseline.MAE}
          </p>

          <p>
            RMSE: {evaluation.naive_baseline.RMSE}
          </p>

          <h4>Performance Comparison</h4>

          <p>
            {evaluation.random_forest.MAE <
            evaluation.naive_baseline.MAE
              ? "Random Forest achieved lower MAE than the baseline."
              : "Random Forest did not achieve lower MAE than the baseline."}
          </p>
        </div>
      )}
    </div>
  );
}

export default DemandForecast;
