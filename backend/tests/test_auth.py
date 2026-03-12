import pytest
import asyncio
from unittest.mock import MagicMock
from fastapi.testclient import TestClient
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from models.domain_models import Base

# --- SQLite Mock Database Context ---
SQLALCHEMY_DATABASE_URL = "sqlite+aiosqlite:///:memory:"

engine = create_async_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=None
)

TestingSessionLocal = async_sessionmaker(autocommit=False, autoflush=False, bind=engine, class_=AsyncSession)

@pytest.fixture(scope="session")
def event_loop():
    loop = asyncio.get_event_loop_policy().new_event_loop()
    yield loop
    loop.close()

@pytest.fixture(scope="function")
async def db_engine():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield engine
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)

@pytest.fixture(scope="function")
async def db(db_engine):
    async with TestingSessionLocal() as session:
        yield session

# --- Firebase Mock Injection ---
mock_auth = MagicMock()
import sys
_firebase_admin_mock = MagicMock()
_firebase_admin_mock._apps = {"[DEFAULT]": MagicMock()}
_firebase_admin_mock.auth = mock_auth
sys.modules["firebase_admin"] = _firebase_admin_mock
sys.modules["firebase_admin.auth"] = mock_auth

from main import app as _app
from dependencies import get_db

async def override_get_db():
    async with TestingSessionLocal() as session:
        yield session

_app.dependency_overrides[get_db] = override_get_db

@pytest.fixture
def client():
    return TestClient(_app, raise_server_exceptions=False)

@pytest.fixture
def auth_headers():
    mock_auth.verify_id_token.return_value = {
        "uid": "test-student-uid",
        "email": "student@test.edu",
        "name": "Test Student",
        "role": "student",
    }
    return {"Authorization": "Bearer fake-student-token"}

@pytest.fixture
def admin_token():
    mock_auth.verify_id_token.return_value = {
        "uid": "admin-uid",
        "email": "admin@test.edu",
        "name": "Test Admin",
        "role": "admin",
    }
    return {"Authorization": "Bearer fake-admin-token"}

class TestAuthLogin:
    def test_root_returns_online(self, client):
        response = client.get("/")
        assert response.status_code == 200
        assert response.json()["status"] == "online"

    def test_health_endpoint(self, client):
        response = client.get("/health")
        assert response.status_code == 200

    def test_login_without_token_returns_422(self, client):
        response = client.post("/auth/login", json={})
        assert response.status_code == 422

    def test_get_me_without_auth_returns_401(self, client):
        response = client.get("/auth/me")
        assert response.status_code == 401

class TestAuthRoleAssignment:
    def test_set_role_requires_admin(self, client, auth_headers):
        response = client.post(
            "/auth/set-role",
            json={"target_uid": "some-uid", "role": "teacher"},
            headers=auth_headers,
        )
        assert response.status_code == 403

    def test_set_role_invalid_role(self, client, admin_token):
        response = client.post(
            "/auth/set-role",
            json={"target_uid": "some-uid", "role": "superadmin"},
            headers=admin_token,
        )
        assert response.status_code == 400
