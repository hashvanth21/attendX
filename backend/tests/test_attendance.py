"""
Tests for Attendance & Sessions — marking, freeze logic, overrides.
"""
import pytest
from unittest.mock import MagicMock


class TestAttendanceSessions:
    def test_list_sessions_requires_auth(self, client):
        """Session listing without auth should return 401."""
        response = client.get("/sessions/")
        assert response.status_code == 401

    def test_create_session_requires_teacher_or_admin(self, client, auth_headers):
        """Students cannot create sessions (403)."""
        response = client.post("/sessions/", json={
            "course_id": "c1",
            "section_id": "s1",
            "teacher_uid": "t1",
            "date": "2026-03-11",
            "hour": 1,
        }, headers=auth_headers)
        assert response.status_code == 403

    def test_create_session_as_teacher(self, client, teacher_token, mock_db):
        """Teachers can create sessions."""
        mock_doc_ref = MagicMock()
        mock_doc_ref.id = "new-session-id"
        mock_db.collection.return_value.document.return_value = mock_doc_ref

        response = client.post("/sessions/", json={
            "course_id": "c1",
            "section_id": "s1",
            "teacher_uid": "test-teacher-uid",
            "date": "2026-03-11",
            "hour": 1,
        }, headers=teacher_token)
        assert response.status_code == 201


class TestAttendanceMarking:
    def test_mark_attendance_requires_teacher(self, client, auth_headers):
        """Students cannot mark attendance (403)."""
        response = client.post("/attendance/mark", json={
            "session_id": "s1",
            "student_uid": "test-uid",
            "status": "present",
        }, headers=auth_headers)
        assert response.status_code == 403


class TestSessionOverride:
    def test_override_requires_auth(self, client):
        """Override without auth should return 401."""
        response = client.patch(
            "/sessions/s1/override?student_uid=u1&status=present"
        )
        assert response.status_code == 401

    def test_unfreeze_requires_admin(self, client, teacher_token):
        """Only admins can unfreeze sessions (403 for teacher)."""
        response = client.patch(
            "/sessions/s1/unfreeze?reason=test",
            headers=teacher_token,
        )
        assert response.status_code == 403
