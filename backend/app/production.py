
def optimize_production(jobs, machines):
    """
    Optimize production scheduling using:
    - Job priority
    - Production processing time
    - Machine availability
    - Delivery deadlines

    This is an initial rule-based scheduling algorithm.
    """

    if not machines:
        raise ValueError("At least one machine is required.")

    # Track when each machine becomes available
    machine_schedule = {
        machine["name"]: 0
        for machine in machines
    }

    scheduled_jobs = []

    # Process high-priority and earlier-deadline jobs first
    sorted_jobs = sorted(
        jobs,
        key=lambda job: (
            -job["priority"],
            job["deadline_days"]
        )
    )

    for job in sorted_jobs:
        # Select the machine that becomes available earliest
        selected_machine = min(
            machines,
            key=lambda machine: machine_schedule[machine["name"]]
        )

        machine_name = selected_machine["name"]

        start_time = machine_schedule[machine_name]
        end_time = start_time + job["processing_hours"]

        # Check whether the deadline can be achieved
        deadline_met = end_time <= job["deadline_days"] * 24

        scheduled_jobs.append({
            "job_name": job["name"],
            "machine": machine_name,
            "start_time_hours": start_time,
            "completion_time_hours": end_time,
            "deadline_days": job["deadline_days"],
            "priority": job["priority"],
            "deadline_met": deadline_met
        })

        # Update machine availability
        machine_schedule[machine_name] = end_time

    return {
        "scheduled_jobs": scheduled_jobs,
        "machine_utilization": machine_schedule,
        "total_jobs": len(scheduled_jobs),
        "deadlines_met": sum(
            1 for job in scheduled_jobs
            if job["deadline_met"]
        )
    }
