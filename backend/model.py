from datetime import datetime

from sqlalchemy import Column, Integer, String, ForeignKey, Float, DateTime, func, UniqueConstraint, LargeBinary
from sqlalchemy.orm import relationship
from pytz import timezone

from db import Base
from sqlalchemy import Column, Integer, String, LargeBinary, DateTime, Text
from sqlalchemy.ext.declarative import declarative_base

def ist_now():
    return datetime.now(timezone("Asia/Kolkata"))

class Materials(Base):
    __tablename__ = "Materials"
    __table_args__ = {"schema": "converters"}  # <-- specify schema

    id = Column(Integer, primary_key=True, index=True)
    material = Column(String)
    material_specification = Column(String)
    density = Column(Float)
    history = relationship("HistoryDetails", back_populates="material_ref")


class HistoryDetails(Base):
    __tablename__ = "history_details"
    __table_args__ = {"schema": "converters"}  # <-- specify schema

    id = Column(Integer, primary_key=True, index=True)
    glb_file = Column(LargeBinary, nullable=True)
    draco_glb_file = Column(LargeBinary, nullable=True)
    obj_file = Column(LargeBinary, nullable=True)
    filename = Column(String)
    material_id = Column(Integer, ForeignKey("converters.Materials.id"), nullable=True)
    material_name = Column(String)
    density = Column(Float)
    quantity = Column(Integer)

    actual_length = Column(Float)
    actual_breadth = Column(Float)
    actual_height = Column(Float)
    actual_volume_mm3 = Column(Float)
    actual_volume_m3 = Column(Float)

    stock_length = Column(Float)
    stock_breadth = Column(Float)
    stock_height = Column(Float)
    stock_volume_mm3 = Column(Float)
    stock_volume_m3 = Column(Float)

    delta_x = Column(Float)
    delta_y = Column(Float)
    delta_z = Column(Float)

    stock_mass = Column(Float)
    weight_finished_product = Column(Float)
    material_removed = Column(Float)
    machining_hours = Column(Float)

    machine_type = Column(String)
    cost_per_hour = Column(Float)
    cost_per_unit = Column(Float)
    total_cost = Column(Float)
    with_material_cost = Column(Float, nullable=True)

    timestamp = Column(DateTime, default=ist_now)
    material_ref = relationship("Materials", back_populates="history")
