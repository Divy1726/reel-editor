"""Run with ReelForge's installed Turbo Python. No model or GPU is loaded."""
import base64
import importlib.util
from pathlib import Path
import unittest
from unittest.mock import Mock

spec = importlib.util.spec_from_file_location(
    "speech", Path(__file__).resolve().parents[1] / "ai" / "speech.py")
speech = importlib.util.module_from_spec(spec)
spec.loader.exec_module(speech)
np = speech.np


def result(samples):
    tensor = Mock()
    tensor.flatten().cpu().numpy.return_value = samples
    return tensor


class SpeechTest(unittest.TestCase):
    def test_flow_bound_to_reference_and_reused_without_tempo_changes(self):
        import tempfile
        from unittest.mock import patch
        model = Mock()
        ref = np.full(speech.RATE * 6, 1700, dtype="<i2")
        with tempfile.TemporaryDirectory() as folder, patch.object(speech, "FLOW", Path(folder)):
            clip = np.full(20160, 900, dtype="<i2").tobytes()
            speech.flow_file(ref.tobytes()).write_bytes(clip)
            args = dict(voices=[base64.b64encode(ref).decode()],
                        lines=[dict(voice=1, text="T Y P", speed=s, typFlow=1)
                               for s in (1, .8, 1.2)])
            self.assertEqual([base64.b64decode(x) for x in speech.synthesize(model,args)["lines"]], [clip]*3)
            self.assertEqual(speech.cached_flow_request(args), speech.synthesize(model,args))
            self.assertIsNone(speech.cached_flow_request(dict(voices=[],lines=[dict(text="hello")])))
            model.generate.assert_not_called()
            ref[0]+=1
            args["voices"]=[base64.b64encode(ref).decode()]
            self.assertIsNone(speech.cached_flow_request(args))
            model.generate.return_value=result(np.full(20160, .14))
            other=speech.synthesize(model,args)["lines"]
            self.assertEqual(len(set(other)),1)
            self.assertNotEqual(base64.b64decode(other[0]),clip)
            self.assertEqual(speech.synthesize(model,args)["lines"],other)
            self.assertEqual(model.generate.call_count,1)

    def test_tighten_only_internal_synthesized_silence(self):
        tone = np.ones(speech.RATE // 2, dtype=np.float32) * .21
        rest = tone * 0
        wave = np.concatenate([rest, tone, rest, tone, rest])
        result = speech.tighten_pauses(wave)
        self.assertEqual(len(result), 2 * speech.RATE + int(.27 * speech.RATE))
        self.assertEqual(result.dtype, wave.dtype)
        np.testing.assert_array_equal(result[:speech.RATE], wave[:speech.RATE])
        np.testing.assert_array_equal(result[-speech.RATE:], wave[-speech.RATE:])
        quick = np.concatenate([tone, rest[:4800], tone])
        np.testing.assert_array_equal(speech.tighten_pauses(quick), quick)

    def test_tempo_preserves_pitch_and_length(self):
        voice = np.sin(2*np.pi*191*np.arange(24000)/24000).astype(np.float32)
        for speed in (.75, .95, 1, 1.05, 1.25):
            y = speech.speech_tempo(voice, speed)
            self.assertEqual(len(y), round(len(voice)/speed))
            hz = np.argmax(abs(np.fft.rfft(y))) * speech.RATE / len(y)
            self.assertAlmostEqual(hz, 191, delta=1)
            self.assertLess(np.abs(np.diff(y)).max(), .08)
            self.assertFalse(speech.speech_tempo(voice*0, speed).any())

    def test_ignore_click_preserve_soft_onset_and_release(self):
        wave = np.zeros(speech.RATE)
        wave[4] = .94
        wave[6000:18000] = .003
        wave[9000:14000] = .10
        trimmed = speech.trim_take(wave)
        self.assertAlmostEqual(trimmed.max(), .10)
        self.assertGreater(len(trimmed), 12000)
        self.assertEqual(np.sum(trimmed == .003), 7000)

    def test_voice_reference_duration_boundaries(self):
        model = Mock()
        model.generate.return_value = result(np.full(speech.RATE, .2))
        def prepare(samples):
            buf = np.full(samples, 4000, dtype="<i2")
            return speech.synthesize(model, dict(
                voices=[base64.b64encode(buf).decode()],
                lines=[dict(text="Testing.", voice=1)]))

        for n in (6 * speech.RATE - 1, 60 * speech.RATE + 1):
            with self.assertRaisesRegex(ValueError, "6–60"):
                prepare(n)
        model.prepare_conditionals.assert_not_called()
        for seconds in (6, 30, 60):
            self.assertEqual(len(prepare(seconds * speech.RATE)["lines"]), 1)
        self.assertEqual(model.prepare_conditionals.call_count, 3)

    def test_silent_retry_and_peak_headroom(self):
        model = Mock()
        wave = np.zeros(speech.RATE)
        wave[4000:9500] = 1.4
        model.generate.side_effect = [result(wave * 0), result(wave)]
        payload = dict(voices=[], lines=[dict(text="Hello.", voice=0)])
        output = speech.synthesize(model, payload)
        clip = np.frombuffer(base64.b64decode(output["lines"][0]), dtype="<i2")
        self.assertEqual(model.generate.call_count, 2)
        self.assertEqual(clip[0], 0)
        self.assertEqual(clip[-1], 0)
        self.assertTrue(28000 < clip.max() < 30000)
        self.assertLess(model.generate.call_args.kwargs["temperature"], .7)

    def test_sustained_silence_and_nonfinite_values_fail_cleanly(self):
        model = Mock()
        model.generate.return_value = result(np.full(4800, np.nan))
        with self.assertRaisesRegex(ValueError, "No speech"):
            speech.take(model, "Hello.", .7, False)
        self.assertEqual(model.generate.call_count, 2)


if __name__ == "__main__":
    unittest.main()
