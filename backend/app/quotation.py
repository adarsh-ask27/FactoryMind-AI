
def generate_quotation(order):
    """
    Calculate manufacturing costs and recommend
    a selling price based on the desired profit margin.
    """

    material_cost = order["material_cost"]
    labour_cost = order["labour_cost"]
    machine_cost = order["machine_cost"]
    overhead_cost = order["overhead_cost"]
    profit_margin = order["profit_margin"]

    # Calculate total manufacturing cost
    total_cost = (
        material_cost
        + labour_cost
        + machine_cost
        + overhead_cost
    )

    # Calculate recommended selling price
    recommended_price = total_cost / (
        1 - profit_margin / 100
    )

    # Calculate expected profit
    expected_profit = recommended_price - total_cost

    return {
        "material_cost": round(material_cost, 2),
        "labour_cost": round(labour_cost, 2),
        "machine_cost": round(machine_cost, 2),
        "overhead_cost": round(overhead_cost, 2),
        "total_cost": round(total_cost, 2),
        "profit_margin": profit_margin,
        "recommended_price": round(recommended_price, 2),
        "expected_profit": round(expected_profit, 2)
    }
