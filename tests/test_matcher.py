"""Exercise the real Python request handler with in-memory request/response streams."""
import io
import json
import unittest
from unittest.mock import Mock
from services.recommender.server import Handler

class MatcherTest(unittest.TestCase):
    def request(self, items, query="time=10&intention=learn", raw=None):
        handler = object.__new__(Handler)
        handler.path = "/recommend?" + query
        body = json.dumps({"items":items}).encode() if raw is None else raw
        handler.rfile = io.BytesIO(body)
        handler.headers = {"Content-Length":str(len(body))}
        handler.send_json = Mock()
        handler.do_POST()
        handler.send_json.assert_called_once()
        return handler.send_json.call_args.args

    def test_longest_eligible_then_newest(self):
        rows = [dict(goal="learn", minutes=t, createdAt=c) for t,c in [(5,4),(10,1),(10,2),(15,3)]]
        self.assertEqual(self.request(rows)[1]["item"], rows[2])

    def test_completed_wrong_goal_and_oversize_are_excluded(self):
        rows = [dict(goal="learn",minutes=5,completed=True),
                dict(goal="connect",minutes=5),dict(goal="learn",minutes=11)]
        self.assertIsNone(self.request(rows)[1]["item"])

    def test_any_goal_handles_empty_queue(self):
        status, payload = self.request([], "intention=all")
        self.assertEqual(status, 200)
        self.assertIsNone(payload["item"])
        self.assertIn("15", payload["reason"])

    def test_bad_time(self):
        self.assertEqual(self.request([], "time=unknown")[0],400)

    def test_bad_items(self):
        self.assertEqual(self.request({"fake":"list"})[0],400)

    def test_malformed_or_oversized_json(self):
        self.assertEqual(self.request([],raw=b"{")[0],400)
        self.assertEqual(self.request([],raw=b" " * 1000001)[0],413)

if __name__=="__main__":
    unittest.main()
