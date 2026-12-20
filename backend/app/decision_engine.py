
def generate_factory_decisions(
    inventory_results,
    supplier_results,
    production_results,
    quotation_result
):
    """
    Combine outputs from FactoryMind AI modules
    and generate explainable factory recommendations.
    """

    decisions = []

    # 1. Inventory decisions
    for item in inventory_results:
        if item["risk"] == "HIGH":
            decisions.append({
                "category": "Inventory",
                "priority": "HIGH",
                "title": f"Reorder {item['name']}",
                "reason": (
                    f"Current stock is {item['current_stock']}, "
                    f"while the reorder point is {item['reorder_point']}."
                ),
                "recommendation": (
                    f"Consider ordering {item['reorder_quantity']} "
                    f"additional units."
                )
            })

    # 2. Procurement decisions
    if supplier_results:
        best_supplier = supplier_results[0]

        decisions.append({
            "category": "Procurement",
            "priority": "MEDIUM",
            "title": f"Consider {best_supplier['name']}",
            "reason": (
                f"This supplier has the highest weighted score "
                f"of {best_supplier['score']}."
            ),
            "recommendation": (
                "Review its price, delivery time and reliability "
                "before approving the supplier."
            )
        })

    # 3. Production decisions
    if production_results:
        delayed_jobs = [
            job for job in production_results["scheduled_jobs"]
            if not job["deadline_met"]
        ]

        for job in delayed_jobs:
            decisions.append({
                "category": "Production",
                "priority": "HIGH",
                "title": f"Review job: {job['job_name']}",
                "reason": (
                    "The current schedule does not meet "
                    "this job's delivery deadline."
                ),
                "recommendation": (
                    "Review machine allocation and production timing."
                )
            })

    # 4. Quotation decisions
    if quotation_result:
        decisions.append({
            "category": "Quotation",
            "priority": "MEDIUM",
            "title": "Review recommended selling price",
            "reason": (
                f"Estimated manufacturing cost is "
                f"₹{quotation_result['total_cost']}."
            ),
            "recommendation": (
                f"Consider a selling price of "
                f"₹{quotation_result['recommended_price']} "
                f"for the selected profit margin."
            )
        })

    return {
        "total_decisions": len(decisions),
        "decisions": decisions
    }
