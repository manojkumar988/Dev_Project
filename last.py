from fastapi import FastAPI, HTTPException, Security
from pydantic import BaseModel, EmailStr, Field, validator
from sqlalchemy import create_engine, Column, String, Boolean
from sqlalchemy.orm import sessionmaker, declarative_base
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt, JWTError
from cryptography.fernet import Fernet
import uuid
import datetime
import re

app = FastAPI(title="Users + Roles + JWT API")

DATABASE_URL = "postgresql://postgres:Manoj123@localhost:1234/fastapi_db"
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

SECRET_KEY = "your-secret-key"
ALGO = "HS256"

with open("secret.key", "rb") as f:
    key = f.read()
cipher = Fernet(key)

security = HTTPBearer()



class UserDB(Base):
    __tablename__ = "users"
    id = Column(String, primary_key=True)
    name = Column(String)
    email = Column(String, unique=True)
    password = Column(String)
    is_active = Column(Boolean, default=True)

class RoleDB(Base):
    __tablename__ = "roles"
    id = Column(String, primary_key=True)
    name = Column(String)
    version = Column(String)
    is_active = Column(Boolean, default=True)

Base.metadata.create_all(bind=engine)


class User(BaseModel):
    name: str = Field(min_length=6, max_length=60)
    email: EmailStr
    password: str
    is_active: bool = True

    @validator("password")
    def password_validator(cls, value):
        pattern = r'^(?=.*[A-Z])(?=.*\d)(?=.*[@#$%!&*]).{8,}$'
        if not re.match(pattern, value):
            raise ValueError("Password must have 8+ chars, 1 uppercase, 1 number, 1 special char")
        return value

class Login(BaseModel):
    email: EmailStr
    password: str

class Role(BaseModel):
    name: str
    version: str
    is_active: bool = True

class RoleUpdate(BaseModel):
    name: str | None = None
    version: str | None = None
    is_active: bool | None = None

class UserUpdate(BaseModel):
    name: str | None = None
    email: EmailStr | None = None
    password: str | None = None
    is_active: bool | None = None

    @validator("password")
    def password_validator(cls, value):
        if value is None:
            return value
        pattern = r'^(?=.*[A-Z])(?=.*\d)(?=.*[@#$%!&*]).{8,}$'
        if not re.match(pattern, value):
            raise ValueError("Password must have 8+ chars, 1 uppercase, 1 number, 1 special char")
        return value


def create_token(user_id: str):
    return jwt.encode(
        {"sub": user_id, "exp": datetime.datetime.utcnow() + datetime.timedelta(hours=1)},
        SECRET_KEY,
        algorithm=ALGO
    )

def verify_token(credentials: HTTPAuthorizationCredentials = Security(security)):
    token = credentials.credentials
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGO])
        return payload["sub"]
    except JWTError:
        raise HTTPException(403, "Invalid token")



@app.post("/users")
def create_user(user: User):
    db = SessionLocal()
    encrypted_pw = cipher.encrypt(user.password.encode()).decode()
    new_user = UserDB(
        id=str(uuid.uuid4()),
        name=user.name,
        email=user.email,
        password=encrypted_pw,
        is_active=user.is_active
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return {"id": new_user.id, "name": new_user.name, "email": new_user.email}

@app.post("/login")
def login(data: Login):
    db = SessionLocal()
    user = db.query(UserDB).filter(UserDB.email == data.email).first()
    if not user:
        raise HTTPException(404, "User not found")
    decrypted = cipher.decrypt(user.password.encode()).decode()
    if decrypted != data.password:
        raise HTTPException(401, "Wrong password")
    token = create_token(user.id)
    return {"access_token": token}

@app.get("/users")
def get_users(auth: str = Security(verify_token)):
    db = SessionLocal()
    users = db.query(UserDB).all()
    return [{"id": u.id, "name": u.name, "email": u.email} for u in users]

@app.patch("/users/{user_id}")
def update_user(user_id: str, data: UserUpdate, auth: str = Security(verify_token)):
    db = SessionLocal()
    usr = db.query(UserDB).filter(UserDB.id == user_id).first()
    if not usr:
        raise HTTPException(404, "User not found")
    fields = data.dict(exclude_unset=True)
    for k, v in fields.items():
        if k == "password":
            usr.password = cipher.encrypt(v.encode()).decode()
        else:
            setattr(usr, k, v)
    db.commit()
    db.refresh(usr)
    return {"message": "User updated"}


@app.post("/roles")
def create_role(role: Role, auth: str = Security(verify_token)):
    db = SessionLocal()
    new_role = RoleDB(
        id=str(uuid.uuid4()),
        name=role.name,
        version=role.version,
        is_active=role.is_active
    )
    db.add(new_role)
    db.commit()
    db.refresh(new_role)
    return {"id": new_role.id, "name": new_role.name, "version": new_role.version, "is_active": new_role.is_active}

@app.get("/roles")
def get_roles(auth: str = Security(verify_token)):
    db = SessionLocal()
    roles = db.query(RoleDB).all()
    return [{"id": r.id, "name": r.name, "version": r.version, "is_active": r.is_active} for r in roles]

@app.patch("/roles/{role_id}")
def update_role(role_id: str, data: RoleUpdate, auth: str = Security(verify_token)):
    db = SessionLocal()
    role = db.query(RoleDB).filter(RoleDB.id == role_id).first()
    if not role:
        raise HTTPException(404, "Role not found")
    fields = data.dict(exclude_unset=True)
    for k, v in fields.items():
        setattr(role, k, v)
    db.commit()
    db.refresh(role)
    return {"message": "Role updated"}
