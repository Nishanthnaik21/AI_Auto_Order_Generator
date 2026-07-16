"""
Database configuration — SQLAlchemy engine and session factory.
Uses SQLite by default (zero-setup). Swap DATABASE_URL for MySQL/PostgreSQL.
"""

from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

# SQLite (default — no server required)
DATABASE_URL = "sqlite:///./ai_auto_order.db"

# For MySQL (swap when deploying):
# DATABASE_URL = "mysql+pymysql://user:password@localhost/ai_auto_order"

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False},  # SQLite only
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def get_db():
    """FastAPI dependency — yields a DB session and ensures it closes."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
