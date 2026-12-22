import os
from inventory import analyze_inventory
from demand_forecasting import (
    train_demand_model,
    evaluate_demand_model
)
from production import optimize_production
from quotation import generate_quotation
from decision_engine import generate_factory_decisions
from pydantic import BaseModel, Field
from typing import List
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import SessionLocal, create_tables
from models import AnalysisRecord

from procurement import evaluate_suppliers

class SupplierInput(BaseModel):
    name: str
    price: float = Field(gt=0)
    delivery_days: int = Field(gt=0)
    reliability: float = Field(ge=0, le=100)


class ProcurementRequest(BaseModel):
    suppliers: List[SupplierInput] = Field(min_length=1)

class InventoryItem(BaseModel):
    name: str
    current_stock: float = Field(ge=0)
    daily_consumption: float = Field(gt=0)
    lead_time: int = Field(gt=0)
    safety_stock: float = Field(ge=0)


class InventoryRequest(BaseModel):
    items: List[InventoryItem] = Field(min_length=1)

class QuotationRequest(BaseModel):
    material_cost: float = Field(ge=0)
    labour_cost: float = Field(ge=0)
    machine_cost: float = Field(ge=0)
    overhead_cost: float = Field(ge=0)
    profit_margin: float = Field(gt=0, lt=100)

class ProductionJob(BaseModel):
    name: str
    processing_hours: float = Field(gt=0)
    deadline_days: int = Field(gt=0)
    priority: int = Field(ge=1, le=5)


class ProductionMachine(BaseModel):
    name: str


class ProductionRequest(BaseModel):
    jobs: List[ProductionJob] = Field(min_length=1)
    machines: List[ProductionMachine] = Field(min_length=1)

class DecisionEngineRequest(BaseModel):
    inventory_results: list
    supplier_results: list
    production_results: dict
    quotation_result: dict


def save_analysis(analysis_type: str, payload: dict):
    db = SessionLocal()

    try:
        record = AnalysisRecord(
            analysis_type=analysis_type,
            payload=payload
        )

        db.add(record)
        db.commit()
        db.refresh(record)

        return record.id

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()

app = FastAPI(
    title="FactoryMind AI",
    description="Agentic AI-Powered Manufacturing Decision Intelligence Platform",
    version="1.0.0"
)
@app.on_event("startup")
def startup_event():
    create_tables()


frontend_urls = os.getenv("FRONTEND_URLS", "")

allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

allowed_origins.extend(
    origin.strip()
    for origin in frontend_urls.split(",")
    if origin.strip()
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



@app.get("/")
def home():
    return {
        "message": "Welcome to FactoryMind AI",
        "project": "FactoryMind AI",
        "team": "Agentic Forge",
        "status": "Backend is running successfully"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "application": "FactoryMind AI",
        "backend": "FastAPI"
    }


@app.get("/api/dashboard")
def dashboard_data():

    # Illustrative manufacturing data
    supplier_inputs = [
        {
            "name": "Supplier A",
            "price": 42,
            "delivery_days": 10,
            "reliability": 85
        },
        {
            "name": "Supplier B",
            "price": 46,
            "delivery_days": 4,
            "reliability": 96
        },
        {
            "name": "Supplier C",
            "price": 52,
            "delivery_days": 3,
            "reliability": 90
        }
    ]

    # Calculate supplier scores using our procurement algorithm
    ranked_suppliers = evaluate_suppliers(supplier_inputs)

    recommended_supplier = ranked_suppliers[0]

    return {
        "metrics": {
            "total_orders": 1248,
            "inventory_value": 2480000,
            "revenue_at_risk": 320000,
            "production_efficiency": 87.5
        },

        "recommendations": [
            {
                "title": "Inventory shortage detected",
                "description": "Raw material may be insufficient for upcoming orders.",
                "priority": "HIGH"
            },
            {
                "title": f"{recommended_supplier['name']} recommended",
                "description": (
                    "Highest supplier score based on price, "
                    "delivery speed and reliability."
                ),
                "priority": "MEDIUM"
            },
            {
                "title": "Production schedule available",
                "description": "Review machine allocation and order deadlines.",
                "priority": "INFO"
            }
        ],

        "suppliers": ranked_suppliers,

        "performance": {
            "production_efficiency": 87.5,
            "inventory_availability": 76,
            "order_completion": 92
        },

        "data_type": "illustrative_demo_data",
        "procurement_algorithm": "weighted_supplier_scoring"
    }



@app.post("/api/procurement/analyze")
def analyze_procurement(request: ProcurementRequest):

    supplier_data = [
        supplier.model_dump()
        for supplier in request.suppliers
    ]

    ranked_suppliers = evaluate_suppliers(supplier_data)

    response = {
        "status": "success",
        "total_suppliers": len(ranked_suppliers),
        "recommended_supplier": ranked_suppliers[0],
        "rankings": ranked_suppliers,
        "algorithm": "weighted_supplier_scoring"
    }

    save_analysis("procurement", response)

    return response




@app.post("/api/inventory/analyze")
def inventory_analysis(request: InventoryRequest):

    inventory_data = [
        item.model_dump()
        for item in request.items
    ]

    results = analyze_inventory(inventory_data)

    high_risk_items = [
        item for item in results
        if item["risk"] == "HIGH"
    ]

    response = {
        "status": "success",
        "total_items": len(results),
        "high_risk_items": len(high_risk_items),
        "inventory_analysis": results,
        "algorithm": "rule_based_inventory_analysis"
    }

    save_analysis("inventory", response)

    return response


@app.get("/api/inventory/forecast/{material_name}")
def inventory_demand_forecast(material_name: str):

    result = train_demand_model(material_name)

    response = {
        "status": "success",
        "forecast": result
    }

    save_analysis("demand_forecast", response)

    return response


@app.get("/api/inventory/evaluate/{material_name}")
def inventory_model_evaluation(material_name: str):

    result = evaluate_demand_model(material_name)

    return {
        "status": "success",
        "evaluation": result
    }




@app.post("/api/quotation/generate")
def quotation_analysis(request: QuotationRequest):

    quotation_data = request.model_dump()

    result = generate_quotation(quotation_data)

    response = {
        "status": "success",
        "quotation": result,
        "algorithm": "cost_based_quotation_generation"
    }

    save_analysis("quotation", response)

    return response


@app.post("/api/production/optimize")
def production_optimization(request: ProductionRequest):

    production_data = {
        "jobs": [
            job.model_dump()
            for job in request.jobs
        ],
        "machines": [
            machine.model_dump()
            for machine in request.machines
        ]
    }

    result = optimize_production(
        production_data["jobs"],
        production_data["machines"]
    )

    response = {
        "status": "success",
        "production_optimization": result,
        "algorithm": "rule_based_production_scheduling"
    }

    save_analysis("production", response)

    return response



@app.post("/api/decisions/generate")
def generate_decisions(request: DecisionEngineRequest):

    result = generate_factory_decisions(
        inventory_results=request.inventory_results,
        supplier_results=request.supplier_results,
        production_results=request.production_results,
        quotation_result=request.quotation_result
    )

    response = {
        "status": "success",
        "factory_decisions": result,
        "engine": "factorymind_decision_engine"
    }

    save_analysis("decision_engine", response)

    return response


@app.get("/api/analyses/history")
def get_analysis_history():

    db = SessionLocal()

    try:
        records = (
            db.query(AnalysisRecord)
            .order_by(AnalysisRecord.created_at.desc())
            .all()
        )

        return {
            "status": "success",
            "total_records": len(records),
            "analyses": [
                {
                    "id": record.id,
                    "analysis_type": record.analysis_type,
                    "payload": record.payload,
                    "created_at": record.created_at.isoformat()
                }
                for record in records
            ]
        }

    finally:
        db.close()
