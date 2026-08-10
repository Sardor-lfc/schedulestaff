from fastapi import FastAPI
from fastapi.responses import JSONResponse

from .forecast.router import router as forecast_router
from .risk.router import router as risk_router

app = FastAPI(title="schedule-analytics", version="1.0.0")

app.include_router(forecast_router)
app.include_router(risk_router)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.exception_handler(ValueError)
def value_error_handler(request, exc):
    return JSONResponse(status_code=400, content={"error": str(exc)})
