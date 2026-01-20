# from fastapi import FastAPI, HTTPException, Security, Depends, BackgroundTasks
# from fastapi.responses import FileResponse
# from fastapi.staticfiles import StaticFiles
# from fastapi.middleware.cors import CORSMiddleware
# from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
# from pydantic import BaseModel, EmailStr, Field, validator
# from sqlalchemy import create_engine, Column, String, Boolean, ForeignKey, Date
# from sqlalchemy.dialects.postgresql import UUID
# from sqlalchemy.orm import sessionmaker, declarative_base, Session
# from jose import jwt, JWTError
# from cryptography.fernet import Fernet
# from email.mime.text import MIMEText
# import smtplib
# import uuid
# import datetime
# import re
# import os
# from typing import Optional
# from fastapi import Query
# from fastapi import Response
# from fastapi import Request

# # ================== App & DB Setup ==================
# app = FastAPI(title="Users + Roles + JWT API", description="Handles users, roles, assets, and auth")
# app.mount("/static", StaticFiles(directory="frontend"), name="static")

# origins = ["http://localhost:3000"]

# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=origins,
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )



# DATABASE_URL = "postgresql://postgres:Manoj123@localhost:1234/fastapi_db"
# engine = create_engine(DATABASE_URL)
# SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
# Base = declarative_base()

# SECRET_KEY = "your-secret-key"
# ALGO = "HS256"

# with open("secret.key", "rb") as f:
#     key = f.read()
# cipher = Fernet(key)

# security = HTTPBearer()

# # ================== Dependency ==================
# def get_db():
#     db = SessionLocal()
#     try:
#         yield db
#     finally:
#         db.close()

# # ================== Models ==================
# class UserDB(Base):
#     __tablename__ = "users"
#     id = Column(String, primary_key=True)
#     name = Column(String)
#     email = Column(String, unique=True)
#     password = Column(String)
#     is_active = Column(Boolean, default=True)


# class RoleDB(Base):
#     __tablename__ = "roles"
#     id = Column(String, primary_key=True)
#     name = Column(String)
#     version = Column(String)
#     is_active = Column(Boolean, default=True)

# class UserRoleDB(Base):
#     __tablename__ = "user_roles"
#     id = Column(String, primary_key=True)
#     user_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"))
#     role_id = Column(String, ForeignKey("roles.id", ondelete="CASCADE"))

# class Asset(Base):
#     __tablename__ = "assets"
#     asset_id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
#     asset_name = Column(String, nullable=False)
#     description = Column(String, nullable=True)
#     asset_type = Column(String, nullable=False)
#     is_active = Column(Boolean, default=True)

# class AssetUserMapping(Base):
#     __tablename__ = "asset_user_mapping"
#     asset_id = Column(UUID(as_uuid=True), ForeignKey("assets.asset_id", ondelete="CASCADE"), primary_key=True)
#     user_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
#     assigned_on = Column(Date, nullable=False)
# class RemoveRoleRequest(BaseModel):
#     user_id: str
#     role_id: str
# Base.metadata.create_all(bind=engine)


# # ================== Schemas ==================
# class User(BaseModel):
#     # name: str = Field(min_length=6, max_length=60)
#     name: str 
#     email: EmailStr
#     password: str
#     is_active: bool = True

#     @validator("password")
#     def password_validator(cls, value):
#         pattern = r'^(?=.*[A-Z])(?=.*\d)(?=.*[@#$%!&*]).{8,}$'
#         if not re.match(pattern, value):
#             raise ValueError("Password must have 8+ chars, 1 uppercase, 1 number, 1 special char")
#         return value

# class Login(BaseModel):
#     email: EmailStr
#     password: str

# class UserUpdate(BaseModel):
#     name: Optional[str] = None
#     email: Optional[EmailStr] = None
#     password: Optional[str] = None
#     is_active: Optional[bool] = None

#     @validator("password")
#     def password_validator(cls, value):
#         if value is None:
#             return value
#         pattern = r'^(?=.*[A-Z])(?=.*\d)(?=.*[@#$%!&*]).{8,}$'
#         if not re.match(pattern, value):
#             raise ValueError("Password must have 8+ chars, 1 uppercase, 1 number, 1 special char")
#         return value
# class ForgotPasswordRequest(BaseModel):
#     email: str
# class Role(BaseModel):
#     name: str
#     version: str
#     is_active: bool = True

# class RoleUpdate(BaseModel):
#     name: Optional[str] = None
#     version: Optional[str] = None
#     is_active: Optional[bool] = None

# class ForgotPassword(BaseModel):
#     email: EmailStr

# class ResetPassword(BaseModel):
#     token: str
#     new_password: str

#     @validator("new_password")
#     def password_validator(cls, value):
#         pattern = r'^(?=.*[A-Z])(?=.*\d)(?=.*[@#$%!&*]).{8,}$'
#         if not re.match(pattern, value):
#             raise ValueError("Password must have 8+ chars, 1 uppercase, 1 number, 1 special char")
#         return value

# class AssetCreate(BaseModel):
#     asset_name: str
#     description: Optional[str] = None
#     asset_type: str
#     is_active: bool = True

# class UpdateAsset(BaseModel):
#     asset_name: Optional[str] = None
#     description: Optional[str] = None
#     asset_type: Optional[str] = None
#     is_active: Optional[bool] = None

# class AssignAssetSchema(BaseModel):
#     asset_id: str
#     user_id: str
#     assigned_on: Optional[datetime.date] = datetime.date.today()

# # ================== Auth Functions ==================
# def create_token(user_id: str):
#     return jwt.encode({"sub": user_id, "exp": datetime.datetime.utcnow() + datetime.timedelta(hours=20)}, SECRET_KEY, algorithm=ALGO)

# # def verify_token(credentials: HTTPAuthorizationCredentials = Security(security)):
# #     try:
# #         payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGO])
# #         return payload["sub"]
# #     except JWTError:
# #         raise HTTPException(403, "Invalid token")
# from fastapi import Request, HTTPException

# def verify_token(request: Request):
#     token = request.cookies.get("access_token") 

#     if not token:
#         raise HTTPException(status_code=401, detail="Not authenticated")

#     try:
#         payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGO])
#         return payload["sub"] 
#     except JWTError:
#         raise HTTPException(status_code=403, detail="Invalid token")





# # def require_role(required_role: str, user_id: str, db: Session):
# #     role = db.query(UserRoleDB, RoleDB)\
# #              .join(RoleDB, UserRoleDB.role_id == RoleDB.id)\
# #              .filter(UserRoleDB.user_id == user_id, RoleDB.name == required_role)\
# #              .first()
# #     if not role:
# #         raise HTTPException(403, "Access denied")
# def require_role(required_role: str, user_id: str, db: Session):
#     """
#     Check if user has the required role.
#     Raises 403 if not.
#     """
#     role = (
#         db.query(UserRoleDB, RoleDB)
#         .join(RoleDB, UserRoleDB.role_id == RoleDB.id)
#         .filter(UserRoleDB.user_id == user_id, RoleDB.name.ilike(required_role))
#         .first()
#     )
#     if not role:
#         raise HTTPException(403, "Access denied")

# # ================== User Endpoints ==================
# @app.post("/users")
# def create_user(user: User, db: Session = Depends(get_db)):
#     existing = db.query(UserDB).filter(UserDB.email == user.email).first()
#     if existing:
#         raise HTTPException(400, "Email already exists")
#     encrypted_pw = cipher.encrypt(user.password.encode()).decode()
#     new_user = UserDB(id=str(uuid.uuid4()), name=user.name, email=user.email, password=encrypted_pw, is_active=user.is_active)
#     db.add(new_user)
#     db.commit()
#     db.refresh(new_user)
#     return {"id": new_user.id, "name": new_user.name, "email": new_user.email, "password": "******"}




# @app.get("/users")
# def get_users(
#     offset: int = Query(0),
#     limit: int = Query(4),
#     auth: str = Security(verify_token),
#     db: Session = Depends(get_db)
# ):
#     total = db.query(UserDB).count()

#     users = (
#         db.query(UserDB)
#         .offset(offset)
#         .limit(limit)
#         .all()
#     )

#     return {
#         "users": [
#             {"id": u.id, "name": u.name, "email": u.email,
#             "is_active": u.is_active }
#             for u in users
#         ],
#         "total": total
#     }



# @app.get("/user/{user_id}")
# def get_user_by_id(user_id: str, auth: str = Security(verify_token), db: Session = Depends(get_db)):
#     user = db.query(UserDB).filter(UserDB.id == user_id).first()
#     if not user:
#         raise HTTPException(404, "User not found")
#     return {"id": user.id, "name": user.name, "email": user.email,"is_active": user.is_active }

# @app.patch("/users/{user_id}")
# def update_user(user_id: str, data: UserUpdate, auth: str = Security(verify_token), db: Session = Depends(get_db)):
#     usr = db.query(UserDB).filter(UserDB.id == user_id).first()
#     if not usr:
#         raise HTTPException(404, "User not found")
#     fields = data.dict(exclude_unset=True)
#     for k, v in fields.items():
#         if k == "password":
#             usr.password = cipher.encrypt(v.encode()).decode()
#         else:
#             setattr(usr, k, v)
#     db.commit()
#     db.refresh(usr)
#     return {"message": "User updated"}

# # @app.post("/login")
# # def login(data: Login, db: Session = Depends(get_db)):
# #     user = db.query(UserDB).filter(UserDB.email == data.email).first()
# #     if not user:
# #         raise HTTPException(404, "User not found")
# #     decrypted = cipher.decrypt(user.password.encode()).decode()
# #     if decrypted != data.password:
# #         raise HTTPException(401, "Wrong password")
# #     token = create_token(user.id)
# #     return {"access_token": token}
# @app.post("/login")
# def login(data: Login, response: Response, db: Session = Depends(get_db)):
#     user = db.query(UserDB).filter(UserDB.email == data.email).first()
#     if not user:
#         raise HTTPException(404, "User not found")

#     decrypted = cipher.decrypt(user.password.encode()).decode()
#     if decrypted != data.password:
#         raise HTTPException(401, "Wrong password")
    
#     token = create_token(user.id)


#     response.set_cookie(
#     key="access_token",
#     value=token,
#     httponly=True,
#     samesite="lax",  
#     secure=False,    
#     max_age=20*3600,
#     path="/"
# )



#     return {"message": "Login successful"}



# @app.get("/me")
# def me(auth: str = Depends(verify_token), db: Session = Depends(get_db)):
#     user = db.query(UserDB).filter(UserDB.id == auth).first()
#     if not user:
#         raise HTTPException(404, detail="User not found")
#     return {"id": user.id, "name": user.name, "email": user.email}
   



# @app.post("/logout")
# def logout(response: Response):
#     response.delete_cookie(
#         key="access_token",
#         path="/",
#         samesite="lax",
#         secure=False,   
#     )
#     return {"message": "Logout successful"}



# # ================== Role Endpoints ==================
# # @app.post("/roles")
# # def create_role(role: Role, auth: str = Security(verify_token), db: Session = Depends(get_db)):
# #     new_role = RoleDB(id=str(uuid.uuid4()), name=role.name, version=role.version, is_active=role.is_active)
# #     db.add(new_role)
# #     db.commit()
# #     db.refresh(new_role)
# #     return {"id": new_role.id, "name": new_role.name, "version": new_role.version, "is_active": new_role.is_active}
# @app.post("/roles")
# def create_role(role: Role, auth: str = Security(verify_token), db: Session = Depends(get_db)):
#     require_role("admin", auth, db)
#     new_role = RoleDB(id=str(uuid.uuid4()), name=role.name, version=role.version, is_active=role.is_active)
#     db.add(new_role)
#     db.commit()
#     db.refresh(new_role)
#     return {"id": new_role.id, "name": new_role.name, "version": new_role.version, "is_active": new_role.is_active}
# @app.get("/roles")
# def get_roles(
#     offset: int = Query(0),
#     limit: int = Query(4),
#     auth: str = Security(verify_token),
#     db: Session = Depends(get_db)
# ):
#     total = db.query(RoleDB).count()

#     roles = (
#         db.query(RoleDB)
#         .offset(offset)
#         .limit(limit)
#         .all()
#     )

#     return {
#         "roles": [
#             {
#                 "role_id": r.id,
#                 "role_name": r.name,
#                 "version": r.version,
#                 "is_active": r.is_active
#             }
#             for r in roles
#         ],
#         "total": total
#     }


# @app.get("/roles/all")
# def get_all_roles(
#     auth: str = Depends(verify_token),
#     db: Session = Depends(get_db)
# ):
#     roles = db.query(RoleDB).all()
#     return {
#         "roles": [
#             {
#                 "role_id": r.id,
#                 "role_name": r.name,
#                 "version": r.version,
#                 "is_active": r.is_active
#             }
#             for r in roles
#         ]
#     }



# @app.get("/user/{user_id}/roles")
# def get_user_roles(user_id: str, auth: str = Security(verify_token), db: Session = Depends(get_db)):
#     roles = db.query(RoleDB).join(UserRoleDB, UserRoleDB.role_id == RoleDB.id).filter(UserRoleDB.user_id == user_id).all()
#     return [{"id": r.id, "name": r.name, "version": r.version} for r in roles]

# @app.patch("/roles/{role_id}")
# def update_role(role_id: str, data: RoleUpdate, auth: str = Security(verify_token), db: Session = Depends(get_db)):
#     require_role("Admin", auth, db)
#     role = db.query(RoleDB).filter(RoleDB.id == role_id).first()
#     if not role:
#         raise HTTPException(404, "Role not found")
#     for k, v in data.dict(exclude_unset=True).items():
#         setattr(role, k, v)
#     db.commit()
#     db.refresh(role)
#     return {"message": "Role updated"}

# @app.post("/assign-role")
# def assign_role(user_id: str, role_id: str, auth: str = Security(verify_token), db: Session = Depends(get_db)):
#     require_role("Admin", auth, db)
#     mapping = UserRoleDB(id=str(uuid.uuid4()), user_id=user_id, role_id=role_id)
#     db.add(mapping)
#     db.commit()
#     return {"message": "Role assigned"}

# @app.delete("/remove-role")
# def remove_role(user_id: str, role_id: str, auth: str = Security(verify_token), db: Session = Depends(get_db)):
#     require_role("Admin", auth, db)
#     mapping = db.query(UserRoleDB).filter(UserRoleDB.user_id == user_id, UserRoleDB.role_id == role_id).first()
#     if not mapping:
#         raise HTTPException(404, "Mapping not found")
#     db.delete(mapping)
#     db.commit()
#     return {"message": "Role removed"}


# # ================== Password Reset ==================
# # @app.post("/forgot-password")
# # def forgot_password(email: str, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
# #     user = db.query(UserDB).filter(UserDB.email == email).first()
# #     if not user:
# #         raise HTTPException(404, "Email not found")
# #     token = jwt.encode({"sub": user.id, "exp": datetime.datetime.utcnow() + datetime.timedelta(minutes=30)}, SECRET_KEY, algorithm=ALGO)
# #     reset_link = f"http://localhost:8000/reset-password-form?token={token}"
# #     background_tasks.add_task(send_email, email, reset_link)
# #     return {"message": "Password reset link sent"}
# @app.post("/forgot-password")
# def forgot_password(
#     data: ForgotPasswordRequest,  
#     background_tasks: BackgroundTasks,
#     db: Session = Depends(get_db)
# ):
#     user = db.query(UserDB).filter(UserDB.email == data.email).first()
#     if not user:
#         raise HTTPException(404, "Email not found")

#     token = jwt.encode(
#         {"sub": user.id, "exp": datetime.datetime.utcnow() + datetime.timedelta(minutes=30)},
#         SECRET_KEY,
#         algorithm=ALGO
#     )

#     reset_link = f"http://localhost:8000/reset-password-form?token={token}"
#     background_tasks.add_task(send_email, data.email, reset_link)

#     return {"message": "Password reset link sent"}

# @app.patch("/reset-password")
# def reset_password(data: ResetPassword, db: Session = Depends(get_db)):
#     try:
#         payload = jwt.decode(data.token, SECRET_KEY, algorithms=[ALGO])
#         user_id = payload["sub"]
#     except JWTError:
#         raise HTTPException(403, "Invalid or expired token")
#     user = db.query(UserDB).filter(UserDB.id == user_id).first()
#     if not user:
#         raise HTTPException(404, "User not found")
#     user.password = cipher.encrypt(data.new_password.encode()).decode()
#     db.commit()
#     return {"message": "Password successfully updated"}

# @app.get("/reset-password-form")
# def reset_password_form():
#     file_path = os.path.join("frontend", "reset_password.html")
#     return FileResponse(file_path)

# def send_email(to_email, link):
#     sender_email = "chanduappana111@gmail.com"
#     sender_password = "zlzo ymhl qqeb jyjy"
#     subject = "Password Reset Link"
#     body = f"Click the link to reset your password: {link}"
#     msg = MIMEText(body)
#     msg['Subject'] = subject
#     msg['From'] = sender_email
#     msg['To'] = to_email
#     with smtplib.SMTP_SSL('smtp.gmail.com', 465) as server:
#         server.login(sender_email, sender_password)
#         server.sendmail(sender_email, to_email, msg.as_string())

# # ================== Asset Endpoints ==================
# @app.post("/assets")
# def create_asset(asset: AssetCreate, auth: str = Security(verify_token), db: Session = Depends(get_db)):
#     new_asset = Asset(asset_name=asset.asset_name, description=asset.description, asset_type=asset.asset_type, is_active=asset.is_active)
#     db.add(new_asset)
#     db.commit()
#     db.refresh(new_asset)
#     return new_asset

# @app.get("/assets")
# def get_assets(
#     offset: int = Query(0),
#     limit: int = Query(4),
#     auth: str = Security(verify_token),
#     db: Session = Depends(get_db)
# ):
#     total = db.query(Asset).count()
#     assets = db.query(Asset).offset(offset).limit(limit).all()
#     return {
#         "assets": [
#             {
#                 "asset_id": a.asset_id,
#                 "asset_name": a.asset_name,
#                 "description": a.description,
#                 "asset_type": a.asset_type,
#                 "is_active": a.is_active
#             } for a in assets
#         ],
#         "total": total
#     }

# @app.get("/assets/all")
# def get_all_assets(auth: str = Security(verify_token), db: Session = Depends(get_db)):
#     assets = db.query(Asset).all()
#     return [
#         {
#             "asset_id": a.asset_id,
#             "asset_name": a.asset_name,
#             "description": a.description,
#             "asset_type": a.asset_type,
#             "is_active": a.is_active
#         } for a in assets
#     ]

# @app.get("/assets/{asset_id}")
# def get_asset_by_id(asset_id: str, db: Session = Depends(get_db)):
#     asset = db.query(Asset).filter(Asset.asset_id == asset_id).first()
#     if not asset:
#         raise HTTPException(404, "Asset not found")
#     return asset

# @app.patch("/assets/{asset_id}")
# def update_asset(asset_id: str, data: UpdateAsset, db: Session = Depends(get_db)):
#     asset = db.query(Asset).filter(Asset.asset_id == asset_id).first()
#     if not asset:
#         raise HTTPException(404, "Asset not found")
#     for k, v in data.dict(exclude_unset=True).items():
#         setattr(asset, k, v)
#     db.commit()
#     db.refresh(asset)
#     return asset

# @app.delete("/assets/{asset_id}")
# def delete_asset(asset_id: str, auth: str = Security(verify_token), db: Session = Depends(get_db)):
#     asset = db.query(Asset).filter(Asset.asset_id == asset_id).first()
#     if not asset:
#         raise HTTPException(404, "Asset not found")
#     db.delete(asset)
#     db.commit()
#     return {"message": "Asset deleted successfully"}

# @app.delete("/remove-asset")
# def remove_asset(user_id: str = Query(...), asset_id: str = Query(...), auth: str = Security(verify_token), db: Session = Depends(get_db)):
#     # Only Admin can remove
#     require_role("Admin", auth, db)

#     mapping = db.query(AssetUserMapping).filter(
#         AssetUserMapping.user_id == user_id,
#         AssetUserMapping.asset_id == asset_id
#     ).first()

#     if not mapping:
#         raise HTTPException(404, "Asset mapping not found")

#     db.delete(mapping)
#     db.commit()
#     return {"message": "Asset removed"}



# @app.post("/assign-asset")
# def assign_asset(data: AssignAssetSchema, auth: str = Security(verify_token), db: Session = Depends(get_db)):
#     mapping = AssetUserMapping(asset_id=data.asset_id, user_id=data.user_id, assigned_on=data.assigned_on)
#     db.add(mapping)
#     db.commit()
#     db.refresh(mapping)
#     return {"message": "Asset assigned successfully", "data": mapping}

# @app.get("/users/{user_id}/assets")
# def get_assets_for_user(user_id: str, auth: str = Security(verify_token), db: Session = Depends(get_db)):
#     mappings = db.query(AssetUserMapping).filter(AssetUserMapping.user_id == user_id).all()
#     if not mappings:
#         return {"message": "No assets assigned to this user"}
#     asset_ids = [m.asset_id for m in mappings]
#     assets = db.query(Asset).filter(Asset.asset_id.in_(asset_ids)).all()
#     return {"user_id": user_id, "assigned_assets": assets}




from fastapi import FastAPI, HTTPException, Security, Depends, BackgroundTasks
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, EmailStr, Field, validator
from sqlalchemy import create_engine, Column, String, Boolean, ForeignKey, Date
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import sessionmaker, declarative_base, Session
from jose import jwt, JWTError
from cryptography.fernet import Fernet
from email.mime.text import MIMEText
import smtplib
import uuid
import datetime
import re
import os
from typing import Optional
from fastapi import Query
from fastapi import Response
from fastapi import Request
from authlib.integrations.starlette_client import OAuth
from starlette.config import Config
from starlette.responses import RedirectResponse
from dotenv import load_dotenv
import os
from starlette.config import Config

load_dotenv(".env")  
config = Config(environ=os.environ)

oauth = OAuth(config)




oauth.register(
    name="google",
    client_id=config("GOOGLE_CLIENT_ID"),
    client_secret=config("GOOGLE_CLIENT_SECRET"),
    server_metadata_url="https://accounts.google.com/.well-known/openid-configuration",
    client_kwargs={
        "scope": "openid email profile"
    },
)

app = FastAPI(title="Users + Roles + JWT API", description="Handles users, roles, assets, and auth")
app.mount("/static", StaticFiles(directory="frontend"), name="static")

origins = ["http://localhost:3000"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
from starlette.middleware.sessions import SessionMiddleware
import os

app.add_middleware(
    SessionMiddleware,
    secret_key="super-secret-key"
)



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

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# ================== Models ==================
# class UserDB(Base):
#     __tablename__ = "users"
#     id = Column(String, primary_key=True)
#     name = Column(String)
#     email = Column(String, unique=True)
#     password = Column(String)
#     is_active = Column(Boolean, default=True)


class RoleDB(Base):
    __tablename__ = "roles"
    id = Column(String, primary_key=True)
    name = Column(String)
    version = Column(String)
    is_active = Column(Boolean, default=True)

# class UserRoleDB(Base):
#     __tablename__ = "user_roles"
#     id = Column(String, primary_key=True)
#     user_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"))
#     role_id = Column(String, ForeignKey("roles.id", ondelete="CASCADE"))
from sqlalchemy.orm import relationship

class UserDB(Base):
    __tablename__ = "users"
    id = Column(String, primary_key=True)
    name = Column(String)
    email = Column(String, unique=True)
    password = Column(String)
    is_active = Column(Boolean, default=True)

    
    roles = relationship("UserRoleDB", back_populates="user")


class UserRoleDB(Base):
    __tablename__ = "user_roles"
    id = Column(String, primary_key=True)
    user_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"))
    role_id = Column(String, ForeignKey("roles.id", ondelete="CASCADE"))

    user = relationship("UserDB", back_populates="roles")
    role = relationship("RoleDB")

class Asset(Base):
    __tablename__ = "assets"
    asset_id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    asset_name = Column(String, nullable=False)
    description = Column(String, nullable=True)
    asset_type = Column(String, nullable=False)
    is_active = Column(Boolean, default=True)

class AssetUserMapping(Base):
    __tablename__ = "asset_user_mapping"
    asset_id = Column(UUID(as_uuid=True), ForeignKey("assets.asset_id", ondelete="CASCADE"), primary_key=True)
    user_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    assigned_on = Column(Date, nullable=False)
class RemoveRoleRequest(BaseModel):
    user_id: str
    role_id: str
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

class UserUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    password: Optional[str] = None
    is_active: Optional[bool] = None

    @validator("password")
    def password_validator(cls, value):
        if value is None:
            return value
        pattern = r'^(?=.*[A-Z])(?=.*\d)(?=.*[@#$%!&*]).{8,}$'
        if not re.match(pattern, value):
            raise ValueError("Password must have 8+ chars, 1 uppercase, 1 number, 1 special char")
        return value
class ForgotPasswordRequest(BaseModel):
    email: str
class Role(BaseModel):
    name: str
    version: str
    is_active: bool = True

class RoleUpdate(BaseModel):
    name: Optional[str] = None
    version: Optional[str] = None
    is_active: Optional[bool] = None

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

class AssetCreate(BaseModel):
    asset_name: str
    description: Optional[str] = None
    asset_type: str
    is_active: bool = True

class UpdateAsset(BaseModel):
    asset_name: Optional[str] = None
    description: Optional[str] = None
    asset_type: Optional[str] = None
    is_active: Optional[bool] = None

class AssignAssetSchema(BaseModel):
    asset_id: str
    user_id: str
    assigned_on: Optional[datetime.date] = datetime.date.today()

def create_token(user_id: str):
    return jwt.encode({"sub": user_id, "exp": datetime.datetime.utcnow() + datetime.timedelta(hours=20)}, SECRET_KEY, algorithm=ALGO)

# def verify_token(credentials: HTTPAuthorizationCredentials = Security(security)):
#     try:
#         payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGO])
#         return payload["sub"]
#     except JWTError:
#         raise HTTPException(403, "Invalid token")
from fastapi import Request, HTTPException

def verify_token(request: Request):
    token = request.cookies.get("access_token") 

    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")

    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGO])
        return payload["sub"] 
    except JWTError:
        raise HTTPException(status_code=403, detail="Invalid token")





# def require_role(required_role: str, user_id: str, db: Session):
#     role = db.query(UserRoleDB, RoleDB)\
#              .join(RoleDB, UserRoleDB.role_id == RoleDB.id)\
#              .filter(UserRoleDB.user_id == user_id, RoleDB.name == required_role)\
#              .first()
#     if not role:
#         raise HTTPException(403, "Access denied")
def require_role(required_role: str, user_id: str, db: Session):
    
    role = (
        db.query(UserRoleDB, RoleDB)
        .join(RoleDB, UserRoleDB.role_id == RoleDB.id)
        .filter(UserRoleDB.user_id == user_id, RoleDB.name.ilike(required_role))
        .first()
    )
    if not role:
        raise HTTPException(403, "Access denied")
    
@app.post("/users")
def create_user(user: User, db: Session = Depends(get_db)):
    existing = db.query(UserDB).filter(UserDB.email == user.email).first()
    if existing:
        raise HTTPException(400, "Email already exists")
    encrypted_pw = cipher.encrypt(user.password.encode()).decode()
    new_user = UserDB(id=str(uuid.uuid4()), name=user.name, email=user.email, password=encrypted_pw, is_active=user.is_active)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return {"id": new_user.id, "name": new_user.name, "email": new_user.email, "password": "******"}




@app.get("/users")
def get_users(
    offset: int = Query(0),
    limit: int = Query(4),
    auth: str = Security(verify_token),
    db: Session = Depends(get_db)
):
    total = db.query(UserDB).count()

    users = (
        db.query(UserDB)
        .offset(offset)
        .limit(limit)
        .all()
    )

    return {
        "users": [
            {"id": u.id, "name": u.name, "email": u.email,
            "is_active": u.is_active }
            for u in users
        ],
        "total": total
    }



@app.get("/user/{user_id}")
def get_user_by_id(user_id: str, auth: str = Security(verify_token), db: Session = Depends(get_db)):
    user = db.query(UserDB).filter(UserDB.id == user_id).first()
    if not user:
        raise HTTPException(404, "User not found")
    return {"id": user.id, "name": user.name, "email": user.email,"is_active": user.is_active }

@app.patch("/users/{user_id}")
def update_user(user_id: str, data: UserUpdate, auth: str = Security(verify_token), db: Session = Depends(get_db)):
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

# @app.post("/login")
# def login(data: Login, db: Session = Depends(get_db)):
#     user = db.query(UserDB).filter(UserDB.email == data.email).first()
#     if not user:
#         raise HTTPException(404, "User not found")
#     decrypted = cipher.decrypt(user.password.encode()).decode()
#     if decrypted != data.password:
#         raise HTTPException(401, "Wrong password")
#     token = create_token(user.id)
#     return {"access_token": token}
@app.post("/login")
def login(data: Login, response: Response, db: Session = Depends(get_db)):
    user = db.query(UserDB).filter(UserDB.email == data.email).first()
    if not user:
        raise HTTPException(404, "User not found")

    decrypted = cipher.decrypt(user.password.encode()).decode()
    if decrypted != data.password:
        raise HTTPException(401, "Wrong password")
    
    token = create_token(user.id)


    response.set_cookie(
    key="access_token",
    value=token,
    httponly=True,
    samesite="lax",  
    secure=False,    
    max_age=20*3600,
    path="/"
)



    return {"message": "Login successful"}

@app.get("/me")
def me(auth: str = Depends(verify_token), db: Session = Depends(get_db)):
    user = db.query(UserDB).filter(UserDB.id == auth).first()
    if not user:
        raise HTTPException(404, detail="User not found")
    
    
    roles = db.query(RoleDB.name)\
        .join(UserRoleDB, UserRoleDB.role_id == RoleDB.id)\
        .filter(UserRoleDB.user_id == user.id)\
        .all()
    
    roles_list = [r[0].lower() for r in roles]  

    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "roles": roles_list
    }


   



@app.post("/logout")
def logout(response: Response):
    response.delete_cookie(
        key="access_token",
        path="/",
        samesite="lax",
        secure=False,   
    )
    return {"message": "Logout successful"}



# ================== Role Endpoints ==================
# @app.post("/roles")
# def create_role(role: Role, auth: str = Security(verify_token), db: Session = Depends(get_db)):
#     require_role("admin", auth, db)
#     new_role = RoleDB(id=str(uuid.uuid4()), name=role.name, version=role.version, is_active=role.is_active)
#     db.add(new_role)
#     db.commit()
#     db.refresh(new_role)
#     return {"id": new_role.id, "name": new_role.name, "version": new_role.version, "is_active": new_role.is_active}
@app.post("/roles")
def create_role(role: Role, auth: str = Security(verify_token), db: Session = Depends(get_db)):
    require_role("admin", auth, db) 
    new_role = RoleDB(id=str(uuid.uuid4()), name=role.name, version=role.version, is_active=role.is_active)
    db.add(new_role)
    db.commit()
    db.refresh(new_role)
    return {"id": new_role.id, "name": new_role.name, "version": new_role.version, "is_active": new_role.is_active}
@app.get("/roles")
def get_roles(
    offset: int = Query(0),
    limit: int = Query(4),
    auth: str = Security(verify_token),
    db: Session = Depends(get_db)
):
    total = db.query(RoleDB).count()

    roles = (
        db.query(RoleDB)
        .offset(offset)
        .limit(limit)
        .all()
    )

    return {
        "roles": [
            {
                "role_id": r.id,
                "role_name": r.name,
                "version": r.version,
                "is_active": r.is_active
            }
            for r in roles
        ],
        "total": total
    }


@app.get("/roles/all")
def get_all_roles(
    auth: str = Depends(verify_token),
    db: Session = Depends(get_db)
):
    roles = db.query(RoleDB).all()
    return {
        "roles": [
            {
                "role_id": r.id,
                "role_name": r.name,
                "version": r.version,
                "is_active": r.is_active
            }
            for r in roles
        ]
    }



@app.get("/user/{user_id}/roles")
def get_user_roles(user_id: str, auth: str = Security(verify_token), db: Session = Depends(get_db)):
    roles = db.query(RoleDB).join(UserRoleDB, UserRoleDB.role_id == RoleDB.id).filter(UserRoleDB.user_id == user_id).all()
    return [{"id": r.id, "name": r.name, "version": r.version} for r in roles]

@app.patch("/roles/{role_id}")
def update_role(role_id: str, data: RoleUpdate, auth: str = Security(verify_token), db: Session = Depends(get_db)):
    require_role("Admin", auth, db)
    role = db.query(RoleDB).filter(RoleDB.id == role_id).first()
    if not role:
        raise HTTPException(404, "Role not found")
    for k, v in data.dict(exclude_unset=True).items():
        setattr(role, k, v)
    db.commit()
    db.refresh(role)
    return {"message": "Role updated"}

# @app.post("/assign-role")
# def assign_role(user_id: str, role_id: str, auth: str = Security(verify_token), db: Session = Depends(get_db)):
#     require_role("Admin", auth, db)
#     mapping = UserRoleDB(id=str(uuid.uuid4()), user_id=user_id, role_id=role_id)
#     db.add(mapping)
#     db.commit()
#     return {"message": "Role assigned"}
@app.post("/assign-role")
def assign_role(user_id: str, role_id: str, auth: str = Security(verify_token), db: Session = Depends(get_db)):
    require_role("admin", auth, db)
    mapping = UserRoleDB(id=str(uuid.uuid4()), user_id=user_id, role_id=role_id)
    db.add(mapping)
    db.commit()
    return {"message": "Role assigned"}
# @app.delete("/remove-role")
# def remove_role(user_id: str, role_id: str, auth: str = Security(verify_token), db: Session = Depends(get_db)):
#     require_role("Admin", auth, db)
#     mapping = db.query(UserRoleDB).filter(UserRoleDB.user_id == user_id, UserRoleDB.role_id == role_id).first()
#     if not mapping:
#         raise HTTPException(404, "Mapping not found")
#     db.delete(mapping)
#     db.commit()
#     return {"message": "Role removed"}
# Example: remove_role
@app.delete("/remove-role")
def remove_role(user_id: str, role_id: str, auth: str = Security(verify_token), db: Session = Depends(get_db)):
    require_role("admin", auth, db)
    mapping = db.query(UserRoleDB).filter(UserRoleDB.user_id == user_id, UserRoleDB.role_id == role_id).first()
    if not mapping:
        raise HTTPException(404, "Mapping not found")
    db.delete(mapping)
    db.commit()
    return {"message": "Role removed"}

# ================== Password Reset ==================
# @app.post("/forgot-password")
# def forgot_password(email: str, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
#     user = db.query(UserDB).filter(UserDB.email == email).first()
#     if not user:
#         raise HTTPException(404, "Email not found")
#     token = jwt.encode({"sub": user.id, "exp": datetime.datetime.utcnow() + datetime.timedelta(minutes=30)}, SECRET_KEY, algorithm=ALGO)
#     reset_link = f"http://localhost:8000/reset-password-form?token={token}"
#     background_tasks.add_task(send_email, email, reset_link)
#     return {"message": "Password reset link sent"}
@app.post("/forgot-password")
def forgot_password(
    data: ForgotPasswordRequest,  
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
):
    user = db.query(UserDB).filter(UserDB.email == data.email).first()
    if not user:
        raise HTTPException(404, "Email not found")

    token = jwt.encode(
        {"sub": user.id, "exp": datetime.datetime.utcnow() + datetime.timedelta(minutes=30)},
        SECRET_KEY,
        algorithm=ALGO
    )

    reset_link = f"http://localhost:8000/reset-password-form?token={token}"
    background_tasks.add_task(send_email, data.email, reset_link)

    return {"message": "Password reset link sent"}

@app.patch("/reset-password")
def reset_password(data: ResetPassword, db: Session = Depends(get_db)):
    try:
        payload = jwt.decode(data.token, SECRET_KEY, algorithms=[ALGO])
        user_id = payload["sub"]
    except JWTError:
        raise HTTPException(403, "Invalid or expired token")
    user = db.query(UserDB).filter(UserDB.id == user_id).first()
    if not user:
        raise HTTPException(404, "User not found")
    user.password = cipher.encrypt(data.new_password.encode()).decode()
    db.commit()
    return {"message": "Password successfully updated"}

@app.get("/reset-password-form")
def reset_password_form():
    file_path = os.path.join("frontend", "reset_password.html")
    return FileResponse(file_path)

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

@app.post("/assets")
def create_asset(asset: AssetCreate, auth: str = Security(verify_token), db: Session = Depends(get_db)):
    new_asset = Asset(asset_name=asset.asset_name, description=asset.description, asset_type=asset.asset_type, is_active=asset.is_active)
    db.add(new_asset)
    db.commit()
    db.refresh(new_asset)
    return new_asset

@app.get("/assets")
def get_assets(
    offset: int = Query(0),
    limit: int = Query(4),
    auth: str = Security(verify_token),
    db: Session = Depends(get_db)
):
    total = db.query(Asset).count()
    assets = db.query(Asset).offset(offset).limit(limit).all()
    return {
        "assets": [
            {
                "asset_id": a.asset_id,
                "asset_name": a.asset_name,
                "description": a.description,
                "asset_type": a.asset_type,
                "is_active": a.is_active
            } for a in assets
        ],
        "total": total
    }

@app.get("/assets/all")
def get_all_assets(auth: str = Security(verify_token), db: Session = Depends(get_db)):
    assets = db.query(Asset).all()
    return [
        {
            "asset_id": a.asset_id,
            "asset_name": a.asset_name,
            "description": a.description,
            "asset_type": a.asset_type,
            "is_active": a.is_active
        } for a in assets
    ]

@app.get("/assets/{asset_id}")
def get_asset_by_id(asset_id: str, db: Session = Depends(get_db)):
    asset = db.query(Asset).filter(Asset.asset_id == asset_id).first()
    if not asset:
        raise HTTPException(404, "Asset not found")
    return asset

@app.patch("/assets/{asset_id}")
def update_asset(asset_id: str, data: UpdateAsset, db: Session = Depends(get_db)):
    asset = db.query(Asset).filter(Asset.asset_id == asset_id).first()
    if not asset:
        raise HTTPException(404, "Asset not found")
    for k, v in data.dict(exclude_unset=True).items():
        setattr(asset, k, v)
    db.commit()
    db.refresh(asset)
    return asset

@app.delete("/assets/{asset_id}")
def delete_asset(asset_id: str, auth: str = Security(verify_token), db: Session = Depends(get_db)):
    asset = db.query(Asset).filter(Asset.asset_id == asset_id).first()
    if not asset:
        raise HTTPException(404, "Asset not found")
    db.delete(asset)
    db.commit()
    return {"message": "Asset deleted successfully"}

# @app.delete("/remove-asset")
# def remove_asset(user_id: str = Query(...), asset_id: str = Query(...), auth: str = Security(verify_token), db: Session = Depends(get_db)):
#     # Only Admin can remove
#     require_role("Admin", auth, db)

#     mapping = db.query(AssetUserMapping).filter(
#         AssetUserMapping.user_id == user_id,
#         AssetUserMapping.asset_id == asset_id
#     ).first()

#     if not mapping:
#         raise HTTPException(404, "Asset mapping not found")

#     db.delete(mapping)
#     db.commit()
#     return {"message": "Asset removed"}
@app.delete("/remove-asset")
def remove_asset(user_id: str = Query(...), asset_id: str = Query(...), auth: str = Security(verify_token), db: Session = Depends(get_db)):
    require_role("admin", auth, db)
    mapping = db.query(AssetUserMapping).filter(
        AssetUserMapping.user_id == user_id,
        AssetUserMapping.asset_id == asset_id
    ).first()
    if not mapping:
        raise HTTPException(404, "Asset mapping not found")
    db.delete(mapping)
    db.commit()
    return {"message": "Asset removed"}


# @app.post("/assign-asset")
# def assign_asset(data: AssignAssetSchema, auth: str = Security(verify_token), db: Session = Depends(get_db)):
#     mapping = AssetUserMapping(asset_id=data.asset_id, user_id=data.user_id, assigned_on=data.assigned_on)
#     db.add(mapping)
#     db.commit()
#     db.refresh(mapping)
#     return {"message": "Asset assigned successfully", "data": mapping}
@app.post("/assign-asset")
def assign_asset(data: AssignAssetSchema, auth: str = Security(verify_token), db: Session = Depends(get_db)):
    require_role("admin", auth, db)  # ✅ Only admin
    mapping = AssetUserMapping(asset_id=data.asset_id, user_id=data.user_id, assigned_on=data.assigned_on)
    db.add(mapping)
    db.commit()
    db.refresh(mapping)
    return {"message": "Asset assigned successfully", "data": mapping}

@app.get("/users/{user_id}/assets")
def get_assets_for_user(user_id: str, auth: str = Security(verify_token), db: Session = Depends(get_db)):
    mappings = db.query(AssetUserMapping).filter(AssetUserMapping.user_id == user_id).all()
    if not mappings:
        return {"message": "No assets assigned to this user"}
    asset_ids = [m.asset_id for m in mappings]
    assets = db.query(Asset).filter(Asset.asset_id.in_(asset_ids)).all()
    return {"user_id": user_id, "assigned_assets": assets}




# @app.get("/auth/google")
# async def auth_google(request: Request):
#     redirect_uri = config('GOOGLE_REDIRECT_URI')
#     return await oauth.google.authorize_redirect(request, redirect_uri)


# @app.get("/auth/google/callback")
# async def auth_google_callback(request: Request, db: Session = Depends(get_db)):
#     token = await oauth.google.authorize_access_token(request)
#     user_info = await oauth.google.parse_id_token(request, token)

#     email = user_info.get("email")
#     name = user_info.get("name")
#     google_id = user_info.get("sub")

#     user = db.query(UserDB).filter(UserDB.email == email).first()
#     if not user:
#         user = UserDB(
#             id=str(uuid.uuid4()),
#             name=name,
#             email=email,
#             password="",  
#             is_active=True
#         )
#         db.add(user)
#         db.commit()
#         db.refresh(user)

#     token = jwt.encode(
#         {"sub": user.id, "exp": datetime.datetime.utcnow() + datetime.timedelta(hours=20)},
#         SECRET_KEY,
#         algorithm=ALGO
#     )

#     response = RedirectResponse(url="http://localhost:3000")  
#     response.set_cookie(
#         key="access_token",
#         value=token,
#         httponly=True,
#         samesite="lax",
#         secure=False,
#         max_age=20*3600,
#         path="/"
#     )
#     return response

from fastapi.responses import RedirectResponse

@app.get("/auth/google")
async def auth_google(request: Request):
    redirect_uri = config("GOOGLE_REDIRECT_URI")  


    return await oauth.google.authorize_redirect(
    request,
    redirect_uri,
    prompt="select_account"
)

@app.get("/auth/google/callback")
async def auth_google_callback(request: Request, db: Session = Depends(get_db)):
    token = await oauth.google.authorize_access_token(request)
    user_info = token.get("userinfo") 

    if not user_info:
        raise HTTPException(status_code=400, detail="Failed to get user info from Google")

    email = user_info.get("email")
    name = user_info.get("name") or "User"

    user = db.query(UserDB).filter(UserDB.email == email).first()
    if not user:
        user = UserDB(
            id=str(uuid.uuid4()),
            name=name,
            email=email,
            password="",  
            is_active=True
        )
        db.add(user)
        db.commit()
        db.refresh(user)

    access_token = jwt.encode(
        {"sub": user.id, "exp": datetime.datetime.utcnow() + datetime.timedelta(hours=20)},
        SECRET_KEY,
        algorithm=ALGO
    )

    response = RedirectResponse(url="http://localhost:3000")
    response.set_cookie(
        key="access_token",
        value=access_token,
        httponly=True,
        samesite="lax",
        secure=False,
        max_age=20*3600,
        path="/"
    )
    return response
