"""
Tests for Grades Router — grade entry, publishing, and access control.
"""
import pytest
from unittest.mock import MagicMock


class TestGradesAccess:
    def test_get_my_grades_requires_auth(self, client):
        """Getting grades without auth should return 401."""
        response = client.get("/grades/student/me")
        assert response.status_code == 401

    def test_get_my_grades_as_student(self, client, student_token, mock_db):
        """Students can fetch their own grades."""
        mock_db.collection.return_value.where.return_value.stream.return_value = []
        response = client.get("/grades/student/me", headers=student_token)
        assert response.status_code == 200
        assert response.json() == []


class TestGradeEntry:
    def test_create_grade_requires_teacher(self, client, auth_headers):
        """Students cannot enter grades (403)."""
        response = client.post("/grades/", json={
            "student_uid": "s1",
            "course_id": "c1",
            "assessment_type": "Midterm",
            "score": 45,
            "max_score": 50,
            "entered_by": "t1",
        }, headers=auth_headers)
        assert response.status_code == 403

    def test_grade_score_validation(self, client, teacher_token):
        """Score greater than max_score should fail validation."""
        response = client.post("/grades/", json={
            "student_uid": "s1",
            "course_id": "c1",
            "assessment_type": "Midterm",
            "score": 60,  # Greater than max
            "max_score": 50,
            "entered_by": "t1",
        }, headers=teacher_token)
        assert response.status_code == 422


class TestGradePublishing:
    def test_publish_grade_requires_teacher(self, client, auth_headers):
        """Students cannot publish grades (403)."""
        response = client.patch("/grades/some-id/publish", headers=auth_headers)
        assert response.status_code == 403

    def test_bulk_import_requires_teacher(self, client, auth_headers):
        """Students cannot bulk import grades (403)."""
        response = client.post("/grades/bulk", json=[], headers=auth_headers)
        assert response.status_code == 403
