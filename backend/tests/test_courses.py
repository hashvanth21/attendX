"""
Tests for Courses Router — CRUD operations and role-based access.
"""
import pytest
from unittest.mock import MagicMock


class TestCoursesListAndGet:
    def test_list_courses_requires_auth(self, client):
        """Listing courses without auth should return 401."""
        response = client.get("/courses/")
        assert response.status_code == 401

    def test_list_courses_with_auth(self, client, auth_headers, mock_db):
        """Authenticated users can list courses."""
        mock_db.collection.return_value.stream.return_value = []
        response = client.get("/courses/", headers=auth_headers)
        assert response.status_code == 200
        assert response.json() == []

    def test_get_course_not_found(self, client, auth_headers, mock_db):
        """Getting a non-existent course should return 404."""
        mock_doc = MagicMock()
        mock_doc.exists = False
        mock_db.collection.return_value.document.return_value.get.return_value = mock_doc

        response = client.get("/courses/nonexistent", headers=auth_headers)
        assert response.status_code == 404


class TestCourseCreation:
    def test_create_course_requires_admin(self, client, auth_headers):
        """Students/teachers cannot create courses (403)."""
        response = client.post("/courses/", json={
            "code": "CS999",
            "name": "Test Course",
            "department": "CS",
            "credits": 3,
        }, headers=auth_headers)
        assert response.status_code == 403

    def test_create_course_validation(self, client, admin_token):
        """Creating a course with invalid data should return 422."""
        response = client.post("/courses/", json={
            "code": "",  # Too short
            "name": "Hi",  # Too short
            "department": "CS",
            "credits": 0,  # Less than 1
        }, headers=admin_token)
        assert response.status_code == 422


class TestCourseDeletion:
    def test_delete_course_requires_admin(self, client, auth_headers):
        """Only admins can delete courses."""
        response = client.delete("/courses/some-id", headers=auth_headers)
        assert response.status_code == 403
