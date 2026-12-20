
def evaluate_suppliers(suppliers):
    """
    Rank suppliers using:
    - Price: 40%
    - Delivery time: 30%
    - Reliability: 30%
    """

    if not suppliers:
        return []

    prices = [s["price"] for s in suppliers]
    delivery_times = [s["delivery_days"] for s in suppliers]

    min_price = min(prices)
    max_price = max(prices)

    min_delivery = min(delivery_times)
    max_delivery = max(delivery_times)

    results = []

    for supplier in suppliers:
        price = supplier["price"]
        delivery = supplier["delivery_days"]
        reliability = supplier["reliability"]

        # Lower price receives a higher score
        if max_price == min_price:
            price_score = 100
        else:
            price_score = (
                (max_price - price) /
                (max_price - min_price)
            ) * 100

        # Faster delivery receives a higher score
        if max_delivery == min_delivery:
            delivery_score = 100
        else:
            delivery_score = (
                (max_delivery - delivery) /
                (max_delivery - min_delivery)
            ) * 100

        # Reliability is already expressed as a percentage
        reliability_score = reliability

        final_score = (
            price_score * 0.40
            + delivery_score * 0.30
            + reliability_score * 0.30
        )

        results.append({
            "name": supplier["name"],
            "price": price,
            "delivery_days": delivery,
            "reliability": reliability,
            "score": round(final_score, 2)
        })

    # Highest scoring supplier appears first
    results.sort(
        key=lambda supplier: supplier["score"],
        reverse=True
    )

    return results
