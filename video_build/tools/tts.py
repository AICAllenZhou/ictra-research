"""Generate voice-over for the script segments that have no recording.
Usage: tts.py <key_file> <out_dir>. Skips segments that already exist (resumable)."""
import base64
import json
import sys
import urllib.request
from pathlib import Path

VOICE = "ER6UYAz6HFzOkdKK6YDy"  # "Maile H" (English), chosen by the user
SEGS = {
    "DZ_close": "The best published ear-worn detector raises 149 false alarms a day. Ick-tra raises about one every four days, on patients it had never seen. It catches three in four convulsive seizures, and we publish everything it misses. Because an alarm families can trust is an alarm they keep switched on.",
    "P0_hook_icktra": "Every four minutes, epilepsy takes a life. We took that problem to Parliament Hill. This is what we built: Ick-tra.",
    "P0_hook_iktra": "Every four minutes, epilepsy takes a life. We took that problem to Parliament Hill. This is what we built: Iktra.",
    "P0_hook_icktra2": "Every four minutes, epilepsy takes a life. We took that problem to Parliament Hill. This is what we built: Icktra.",
    "PL_landscape": "Hospital monitoring sees every seizure, but needs a bed. Seizure watches miss seizures without convulsions. The best published ear-worn detector raises 149 false alarms a day. Can four signals do better?",
    "P0_hook_extra": "Every four minutes, epilepsy takes a life. We took that problem to Parliament Hill. This is what we built: Extra.",
    "P0_hook_ictra": "Every four minutes, epilepsy takes a life. We took that problem to Parliament Hill. This is what we built: Ictra.",
    "P0_hook": "Every four minutes, epilepsy takes a life. We took that problem to Parliament Hill. This is what we built: ICTRA.",
    "P1_constance": "My grandfather has epilepsy. What frightens my grandmother isn't necessarily the seizures she witnesses, but the ones that happen when nobody is around. More than half of all seizures go unreported, especially those that occur during sleep. Without an accurate record, doctors may struggle to understand how frequently their patients experience seizures and whether their treatments are working.",
    "P4_carina": "We experimented with multimodal fusion, combining EEG with heart activity, muscle activity, and movement. Instead of programming specific rules for what a seizure should look like, we trained a classifier to recognize patterns across these signals. We compared different combinations under the same conditions to see what each signal contributed. With all four signals, false alarms dropped from 0.86 per day to 0.04.",
    "P6_carina": "We trained using recordings from 96 patients, dividing them into five groups for cross-validation. We kept each patient's recordings together, so the model couldn't learn from one part of someone's recording and then be tested on another. We also tuned the alert threshold using training data only, helping us make a fair comparison between signal combinations.",
    "P8_constance": "ICTRA is still a research prototype, not a medical device. And because missed seizures can give families a false sense of security, we're careful about what our results do and don't show. Our next steps include improving detection across different seizure types and testing the system on additional patient groups. For families like mine, the hope is that continuous monitoring could eventually provide a more reliable picture of what happens between doctor's appointments.",
    "D2_carina": "We used an Arduino, a commercial signal-acquisition board, and clinical electrodes. We developed the firmware and software connecting these components, along with procedures to test the signal pathway. The hardware demonstrates acquisition, while our detection results come from a separate clinical dataset.",
    "D4_carina": "Here's an example from a patient who wasn't included in training. The seizure begins at the point marked zero, based on a clinician's annotation that the model doesn't see. As it progresses, we can observe changes in brain activity, heart rate, and muscle activity.",
    "D5_constance": "Not every seizure produces such a clear pattern. Here's a 34-second focal seizure without convulsions. The model's probability rises, but it doesn't meet our alert rule at the 0.989 threshold, so it doesn't trigger an alert. This is one of the trade-offs we're investigating: lowering the threshold might catch more seizures, but could also increase false alarms.",
    "D7_constance": "For example, one version improved our F1 score and reduced false alarms. But it also lowered sensitivity, meaning more seizures were missed. Because detecting seizures was one of our priorities, we rejected that version despite its improvements elsewhere. We also corrected an error in our threshold-search procedure and repeated the evaluation.",
}

key = Path(sys.argv[1]).read_text().strip()
out = Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
only = set(sys.argv[3:])
for name, text in SEGS.items():
    mp3, meta = out / f"{name}.mp3", out / f"{name}.json"
    if only and name not in only:
        continue
    if mp3.exists() and meta.exists() and not only:
        print("skip", name)
        continue
    body = json.dumps({
        "text": text,
        "model_id": "eleven_multilingual_v2",
        "voice_settings": {"stability": 0.5, "similarity_boost": 0.75, "style": 0.0, "use_speaker_boost": True},
    }).encode()
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_192",
        data=body, headers={"xi-api-key": key, "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=180) as r:
        j = json.loads(r.read())
    mp3.write_bytes(base64.b64decode(j["audio_base64"]))
    al = j["alignment"]
    meta.write_text(json.dumps({"text": text, "chars": al["characters"],
                                "start": al["character_start_times_seconds"],
                                "end": al["character_end_times_seconds"]}), encoding="utf-8")
    print(f"{name}: {al['character_end_times_seconds'][-1]:.2f}s, {len(text)} chars", flush=True)

