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
