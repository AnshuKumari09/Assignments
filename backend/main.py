from fastapi import FastAPI
from app.api.routes import router

app = FastAPI(title="Margaret")
app.include_router(router, prefix="/api")
