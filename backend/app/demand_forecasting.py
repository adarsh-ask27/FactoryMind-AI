
import os
import pandas as pd

from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error


BASE_DIR = os.path.dirname(
    os.path.dirname(
        os.path.dirname(os.path.abspath(__file__))
    )
)

DATASET_PATH = os.path.join(
    BASE_DIR,
    "datasets",
    "inventory_history.csv"
)


def train_demand_model(material_name):
    """
    Train a Random Forest model using historical consumption,
    previous-day consumption and moving averages.
    """

    if not os.path.exists(DATASET_PATH):
        raise FileNotFoundError(
            f"Dataset not found: {DATASET_PATH}"
        )

    data = pd.read_csv(DATASET_PATH)

    material_data = data[
        data["material"].str.lower() == material_name.lower()
    ].copy()

    if len(material_data) < 10:
        raise ValueError(
            f"Not enough historical data for {material_name}."
        )

    material_data["date"] = pd.to_datetime(
        material_data["date"]
    )

    material_data = material_data.sort_values("date")
    raw_historical_records = len(material_data)
    historical_data = [
        {
            "date": row["date"].strftime("%Y-%m-%d"),
            "actual_consumption": float(row["daily_consumption"])
        }
        for _, row in material_data.iterrows()
    ]

    next_forecast_date = (
        material_data["date"].max() + pd.Timedelta(days=1)
    ).strftime("%Y-%m-%d")

    material_data["previous_day"] = (
        material_data["daily_consumption"].shift(1)
    )

    material_data["average_3_days"] = (
        material_data["daily_consumption"]
        .shift(1)
        .rolling(window=3)
        .mean()
    )

    material_data["average_7_days"] = (
        material_data["daily_consumption"]
        .shift(1)
        .rolling(window=7)
        .mean()
    )

    material_data = material_data.dropna().copy()

    features = [
        "previous_day",
        "average_3_days",
        "average_7_days"
    ]

    X = material_data[features]
    y = material_data["daily_consumption"]

    model = RandomForestRegressor(
        n_estimators=100,
        random_state=42
    )

    model.fit(X, y)

    latest_values = pd.DataFrame([{
        "previous_day": material_data["daily_consumption"].iloc[-1],
        "average_3_days": material_data["daily_consumption"].tail(3).mean(),
        "average_7_days": material_data["daily_consumption"].tail(7).mean()
    }])

    predicted_consumption = model.predict(latest_values)[0]

    return {
        "material": material_name,
        "historical_data": historical_data,
        "next_forecast_date": next_forecast_date,
        "predicted_daily_consumption": round(
            float(predicted_consumption), 2
        ),
        "historical_records": raw_historical_records,
        "training_samples": len(material_data),
        "features_used": features,
        "model": "Random Forest Regressor"
    }


def evaluate_demand_model(material_name):
    """
    Evaluate the Random Forest model using a chronological
    train-test split.
    """

    if not os.path.exists(DATASET_PATH):
        raise FileNotFoundError(
            f"Dataset not found: {DATASET_PATH}"
        )

    data = pd.read_csv(DATASET_PATH)

    material_data = data[
        data["material"].str.lower() == material_name.lower()
    ].copy()

    material_data["date"] = pd.to_datetime(
        material_data["date"]
    )

    material_data = material_data.sort_values("date")

    material_data["previous_day"] = (
        material_data["daily_consumption"].shift(1)
    )

    material_data["average_3_days"] = (
        material_data["daily_consumption"]
        .shift(1)
        .rolling(window=3)
        .mean()
    )

    material_data["average_7_days"] = (
        material_data["daily_consumption"]
        .shift(1)
        .rolling(window=7)
        .mean()
    )

    material_data = material_data.dropna().copy()

    features = [
        "previous_day",
        "average_3_days",
        "average_7_days"
    ]

    X = material_data[features]
    y = material_data["daily_consumption"]

    split_index = int(len(material_data) * 0.75)

    X_train = X.iloc[:split_index]
    X_test = X.iloc[split_index:]

    y_train = y.iloc[:split_index]
    y_test = y.iloc[split_index:]

    model = RandomForestRegressor(
        n_estimators=100,
        random_state=42
    )

    model.fit(X_train, y_train)

    predictions = model.predict(X_test)
    baseline_predictions = X_test["previous_day"].values

    baseline_mae = mean_absolute_error(
        y_test,
        baseline_predictions
    )

    baseline_rmse = mean_squared_error(
        y_test,
        baseline_predictions
    ) ** 0.5

    mae = mean_absolute_error(y_test, predictions)

    rmse = mean_squared_error(
        y_test,
        predictions
    ) ** 0.5

    
    return {
        "material": material_name,
        "training_records": len(X_train),
        "testing_records": len(X_test),

        "random_forest": {
            "MAE": round(float(mae), 2),
            "RMSE": round(float(rmse), 2)
        },

        "naive_baseline": {
            "MAE": round(float(baseline_mae), 2),
            "RMSE": round(float(baseline_rmse), 2)
        }
    }

