
import math
def analyze_inventory(items):
    """
    Analyze inventory levels and calculate:
    - Average daily consumption
    - Days of stock remaining
    - Shortage risk
    - Recommended reorder quantity
    """

    results = []

    for item in items:
        name = item["name"]
        current_stock = item["current_stock"]
        daily_consumption = item["daily_consumption"]
        lead_time = item["lead_time"]
        safety_stock = item["safety_stock"]

        if daily_consumption <= 0:
            raise ValueError(
                f"Daily consumption for {name} must be greater than zero."
            )

        days_remaining = current_stock / daily_consumption

        reorder_point = (
            daily_consumption * lead_time
        ) + safety_stock

        reorder_quantity = max(
            0,
            math.ceil(reorder_point - current_stock)
        )

        if current_stock <= reorder_point:
            risk = "HIGH"
        elif days_remaining <= lead_time + 3:
            risk = "MEDIUM"
        else:
            risk = "LOW"

        results.append({
            "name": name,
            "current_stock": current_stock,
            "daily_consumption": daily_consumption,
            "days_remaining": round(days_remaining, 2),
            "reorder_point": round(reorder_point, 2),
            "reorder_quantity": reorder_quantity,
            "risk": risk
        })

    return results
