"""
Tests for Timetable Router — schedule creation and access.
"""
import pytest
from unittest.mock import MagicMock


class TestTimetableAccess:
    def test_list_timetable_requires_auth(self, client):
        """Listing timetable without auth should return 401."""
        response = client.get("/timetable/")
        assert response.status_code == 401

    def test_list_timetable_with_auth(self, client, auth_headers, mock_db):
        """Authenticated users can list timetable entries."""
        mock_db.collection.return_value.stream.return_value = []
        response = client.get("/timetable/", headers=auth_headers)
        assert response.status_code == 200

    def test_get_my_timetable_as_student(self, client, student_token, mock_db):
        """Students can access their own timetable."""
        mock_db.collection.return_value.where.return_value.stream.return_value = []
        response = client.get("/timetable/my", headers=student_token)
        assert response.status_code == 200


class TestTimetableCreation:
    def test_create_entry_requires_admin(self, client, auth_headers):
        """Students cannot create timetable entries (403)."""
        response = client.post("/timetable/", json={
            "course_id": "c1",
            "section_id": "s1",
            "teacher_uid": "t1",
            "day_of_week": "Mon",
            "start_hour": 1,
            "end_hour": 2,
            "room": "LH-101",
            "type": "lecture",
        }, headers=auth_headers)
        assert response.status_code == 403

    def test_delete_entry_requires_admin(self, client, auth_headers):
        """Only admins can delete timetable entries."""
        response = client.delete("/timetable/some-id", headers=auth_headers)
        assert response.status_code == 403
