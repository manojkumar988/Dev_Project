from sqlalchemy.orm import sessionmaker
from main import engine, UserDB  # replace 'main' with your FastAPI file name if different

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
db = SessionLocal()
users = db.query(UserDB).all()
for u in users:
    print(u.id, u.email, u.name, u.is_active)
