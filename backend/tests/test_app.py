import os
import tempfile
import unittest
from unittest.mock import patch


class DemoTests(unittest.TestCase):
    def test_fresh_database_and_routes(self):
        with tempfile.TemporaryDirectory() as folder:
            with patch.dict(os.environ, RESQNET_DB=os.path.join(folder, "demo.db")):
                from app import app

                client = app.test_client()
                response = client.get("/requests", headers={"Origin": "https://example.org"})
                self.assertEqual(response.get_json(), [])
                self.assertNotIn("Access-Control-Allow-Origin", response.headers)
                self.assertEqual(client.post("/requests/clear").status_code, 404)

    def test_nearby_results(self):
        from app import fetch_nearby_services

        with patch("app.http_requests.post") as post:
            post.return_value.status_code = 200
            post.return_value.json.return_value = {"elements": [
                {"center": {"lat": 18.03, "lon": 73.0}, "tags": {"name": "Far"}},
                {"lat": 18.01, "lon": 73.0, "tags": {"name": "Near"}},
            ]}
            result = fetch_nearby_services(18.0, 73.0, "hospital")
            self.assertEqual([s["name"] for s in result], ["Near", "Far"])
            self.assertIn("[out:json]", post.call_args.kwargs["data"]["data"])
            post.side_effect = TimeoutError()
            fallback = fetch_nearby_services(18.0, 73.0, "hospital")
            self.assertTrue(fallback and all(s["sample"] for s in fallback))
