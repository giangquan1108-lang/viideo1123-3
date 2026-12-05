import tempfile
import unittest
from pathlib import Path

import numpy as np

from pipeline.tao_giong import EDGE, GAP, RATE, assemble, cache_key, line_audio, prepare


class NarrationTest(unittest.TestCase):
    def test_schedule_uses_exact_samples(self):
        clip = np.ones(12003, dtype=np.float32)
        audio, timeline = assemble([
            ({"i": 1, "speaker": "quan"}, clip),
            ({"i": 3, "speaker": "cuong"}, clip),
        ])
        first, second = timeline["lines"]
        self.assertEqual(first["start"], 3)
        self.assertEqual(round((second["start"] - first["end"]) * RATE), GAP)
        self.assertEqual(round((timeline["duration"] - second["end"]) * RATE), EDGE)
        self.assertEqual(len(audio), 2 * EDGE + GAP + 2 * len(clip))
        self.assertEqual(second["file"], "am_thanh/dong_003.wav")

    def test_trim_and_level_matching(self):
        tone = np.tile([0.13, -0.13], RATE // 5)
        silence = np.zeros(RATE)
        audio, issues = prepare(np.concatenate([silence, tone, silence]), "Cà phê")
        self.assertEqual(issues, [])
        active = np.flatnonzero(audio)
        self.assertLessEqual(active[0], 0.15 * RATE)
        self.assertLessEqual(len(audio) - 1 - active[-1], 0.15 * RATE)
        quiet, _ = prepare(tone * 0.1, "Cà phê")
        np.testing.assert_allclose(audio[active], quiet, atol=1e-6)

    def test_cache_changes_and_forced_redo_retry(self):
        calls = []

        def infer(text, temperature):
            calls.append((text, temperature))
            if temperature == 0.8:
                return np.zeros(RATE)
            return np.tile([0.1, -0.1], RATE // 5)

        with tempfile.TemporaryDirectory() as temp:
            path = Path(temp) / "dong_001.wav"
            key = cache_key("Cà phê [cười]", ("preset", "A"), "model")
            fresh, issues, hit = line_audio(path, key, "Cà phê [cười]", infer)
            self.assertEqual(issues, [])
            self.assertFalse(hit)
            self.assertEqual(calls, [("Cà phê [cười]", 0.8), ("Cà phê [cười]", 0.55)])
            cached, _, hit = line_audio(path, key, "Cà phê [cười]", infer)
            self.assertTrue(hit)
            np.testing.assert_array_equal(fresh, cached)
            updated = cache_key("Cà phê [cười]", ("preset", "B"), "model")
            self.assertNotEqual(updated, cache_key("Cà phê", ("preset", "B"), "model"))
            self.assertFalse(line_audio(path, updated, "Cà phê [cười]", infer)[2])
            self.assertFalse(line_audio(path, updated, "Cà phê [cười]", infer, force=True)[2])
            self.assertEqual(len(calls), 6)

    def test_flags_long_and_clipped_output(self):
        tone = np.tile([1, -1], RATE * 2)
        _, issues = prepare(tone, "Cà")
        self.assertEqual(issues, ["unusually long for the text", "clipping"])


if __name__ == "__main__":
    unittest.main()
