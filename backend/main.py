from fastapi import FastAPI
from pydantic import BaseModel
from typing import Literal, List

app = FastAPI(title="Well Engineering Software API", version="0.1.0")


Phase = Literal[
    "Objective",
    "BoD",
    "Subsurface",
    "Barriers",
    "Casing",
    "Cementing",
    "ThermalPressure",
    "Change",
    "Monitoring",
    "Abandonment",
]


class WellSummary(BaseModel):
    well_id: str
    name: str
    phase: Phase
    status: Literal["DRAFT", "LIVE", "APPROVED"]


@app.get("/health")
def health():
    return {"ok": True}


@app.get("/api/wells", response_model=List[WellSummary])
def list_wells():
    # stub data for now
    return [
        WellSummary(well_id="A-17", name="A-17", phase="Casing", status="LIVE"),
        WellSummary(well_id="B-02", name="B-02", phase="BoD", status="DRAFT"),
    ]
