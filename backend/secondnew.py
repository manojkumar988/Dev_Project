from fastapi import FastAPI, HTTPException, Security
from pydantic import BaseModel, EmailStr, Field, validator
from sqlalchemy import create_engine, Column, String, Boolean
from sqlalchemy.orm import sessionmaker, declarative_base
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt, JWTError
from cryptography.fernet import Fernet
from sqlalchemy import ForeignKey
from fastapi import FastAPI, HTTPException, BackgroundTasks
import smtplib
from email.mime.text import MIMEText
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
import os
import uuid
import datetime

import re

app = FastAPI(title="Users + Roles + JWT AjjjjjjjjjjjjjjjjjjjjjPI",  description="This API handles users, roles, and authentication.")
app.mount("/static", StaticFiles(directory="frontend"), name="static")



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
    
class UserRoleDB(Base):
    __tablename__ = "user_roles"
    id = Column(String, primary_key=True)
    user_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"))
    role_id = Column(String, ForeignKey("roles.id", ondelete="CASCADE"))



class ForgotPassword(BaseModel):
    email: EmailStr


class ResetPassword(BaseModel):
    token: str
    new_password: str

    @validator("new_password")
    def password_validator(cls, value):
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


def require_role(required_role: str, user_id: str):
    db = SessionLocal()
    try:
        role = db.query(UserRoleDB, RoleDB)\
                 .join(RoleDB, UserRoleDB.role_id == RoleDB.id)\
                 .filter(UserRoleDB.user_id == user_id,
                         RoleDB.name == required_role)\
                 .first()
        if not role:
            raise HTTPException(403, "Access denied")
    finally:
        db.close()


    


@app.get("/user/{user_id}")
def get_user_by_id(user_id: str, auth: str = Security(verify_token)):
    db = SessionLocal()

    user = db.query(UserDB).filter(UserDB.id == user_id).first()

    if not user:
        raise HTTPException(404, "User not found")

    return {
        "id": user.id,
        "name": user.name,
        "email": user.email
    }

@app.post("/users")
def create_user(user: User):
    db = SessionLocal()
    try:
        existing = db.query(UserDB).filter(UserDB.email == user.email).first()
        if existing:
            raise HTTPException(400, "Email already exists")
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
       
        return {"id": new_user.id, "name": new_user.name,"Password":"******", "email": new_user.email}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))
    finally:
        db.close()


@app.post("/login")
def login(data: Login):
    db = SessionLocal()
    try:
        user = db.query(UserDB).filter(UserDB.email == data.email).first()
        if not user:
            raise HTTPException(404, "User not found")

        
        try:
            decrypted = cipher.decrypt(user.password.encode()).decode()
        except Exception:
            raise HTTPException(500, "Error decrypting password")

        if decrypted != data.password:
            raise HTTPException(401, "Wrong password")

        token = create_token(user.id)
        return {"access_token": token}
    finally:
        db.close()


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
    try:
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
    finally:
        db.close()

@app.get("/user/{user_id}/roles")
def get_user_roles(user_id: str, auth: str = Security(verify_token)):
    db = SessionLocal()
    roles = db.query(RoleDB)\
              .join(UserRoleDB, UserRoleDB.role_id == RoleDB.id)\
              .filter(UserRoleDB.user_id == user_id)\
              .all()
    return [{"id": r.id, "name": r.name, "version": r.version} for r in roles]


@app.patch("/roles/{role_id}")
def update_role(role_id: str, data: RoleUpdate, auth: str = Security(verify_token)):
    require_role("admin", auth) 
  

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



@app.post("/assign-role")
def assign_role(user_id: str, role_id: str, auth: str = Security(verify_token)):
    db = SessionLocal()
    try:
   
        require_role("admin", auth) 

        mapping = UserRoleDB(
            id=str(uuid.uuid4()),
            user_id=user_id,
            role_id=role_id
        )
        db.add(mapping)
        db.commit()
        return {"message": "Role assigned"}

    except HTTPException as he:
       
        raise he

    except Exception as e:
        
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Error assigning role: {str(e)}")

    finally:
        db.close()

@app.delete("/remove-role")
def remove_role(user_id: str, role_id: str, auth: str = Security(verify_token)):
    require_role("admin", auth) 
    db = SessionLocal()
    mapping = db.query(UserRoleDB)\
                .filter(UserRoleDB.user_id == user_id, UserRoleDB.role_id == role_id)\
                .first()
    if not mapping:
        raise HTTPException(404, "Mapping not found")
    db.delete(mapping)
    db.commit()
    return {"message": "Role removed"}


@app.post("/forgot-password")
def forgot_password(email: str, background_tasks: BackgroundTasks):
    db = SessionLocal()
    user = db.query(UserDB).filter(UserDB.email == email).first()
    if not user:
        raise HTTPException(404, "Email not found")

    token = jwt.encode(
        {"sub": user.id, "exp": datetime.datetime.utcnow() + datetime.timedelta(minutes=30)},
        SECRET_KEY,
        algorithm=ALGO
    )

    reset_link = f"http://localhost:8000/reset-password-form?token={token}"

   
    background_tasks.add_task(send_email, email, reset_link)

    return {"message": "Password reset link sent"}



def send_email(to_email, link):
    sender_email = "chanduappana111@gmail.com"
    sender_password = "zlzo ymhl qqeb jyjy" 
    subject = "Password Reset Link"
    body = f"Click the link to reset your password: {link}"

    msg = MIMEText(body)
    msg['Subject'] = subject
    msg['From'] = sender_email
    msg['To'] = to_email

    
    with smtplib.SMTP_SSL('smtp.gmail.com', 465) as server:
        server.login(sender_email, sender_password)
        server.sendmail(sender_email, to_email, msg.as_string())




@app.patch("/reset-password")
def reset_password(data: ResetPassword):
    try:
        payload = jwt.decode(data.token, SECRET_KEY, algorithms=[ALGO])
        user_id = payload["sub"]
    except Exception:
        raise HTTPException(403, "Invalid or expired token")

    db = SessionLocal()
    user = db.query(UserDB).filter(UserDB.id == user_id).first()
    if not user:
        raise HTTPException(404, "User not found")

    user.password = cipher.encrypt(data.new_password.encode()).decode()
    db.commit()
    return {"message": "Password successfully updated"}


# @app.get("/reset-password-form")
# def reset_password_form():
#     file_path = os.path.join("frontend", "reset_password.html")
#     return FileResponse(file_path)