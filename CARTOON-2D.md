# Cartoon cast

In Script to Reel, choose Characters and select 2D. Create shows the same selection under Visual style. Changing the style affects newly rendered shots. Existing MP4 clips keep their original frames until regenerated. The Create dropdown retains the earlier Ink mode for older projects.

## Rendering

- Toon draws the six originals and 17 portraits as layered vectors. The two families have separate proportions. Portraits use the selected costume.
- The cutout JSON in src/rig defines pivots, proportions, motion constraints and mouth labels. PixiJS v8 provides joint transforms. Canvas draws the character layers and the existing scene camera composites them. This keeps shot controls and frame seeking on the production path.
- Cafe, Home, Beach, Club, Library and Office have illustrated backgrounds. Special blocking, vehicles and other sets may retain the original stage. Imported GLB and VRM characters use cel shading on the original skeleton. Low 3D uses faceted shading.
- Rhubarb cues drive the face when available. Adjust mouth lead in Create. Existing word timing remains available when cues or optional alignment are missing.
- Review checks rig motion, stress timing, expression and gaze signals. Watch the rendered clip to check likeness, lip contact, prop occlusion and scene continuity. A clean report alone cannot establish these.

## Optional local English alignment

After setting up the ReelForge speech environment, run these PowerShell commands once from the project root. They download the optional Python packages and English model into .local. Normal alignment runs locally on CPU.

```powershell
python -m pip install --python-version 3.12 --only-binary=:all: --no-deps --target .local/ai/word-sync whisperx==3.4.2 pandas==2.2.3 nltk==3.9.2 python-dateutil pytz tzdata six click joblib tqdm regex
$env:TORCH_HOME="$PWD\.local\ai\word-model"
.local\ai\speech\venv\Scripts\python.exe -c "import torchaudio; torchaudio.pipelines.WAV2VEC2_ASR_BASE_960H.get_model()"
```

Toon requests alignment for timed narration before compiling shots. Missing packages or weights, word count mismatches, low confidence and out-of-range onsets preserve existing timing. The aligner does not change the script or synthesize speech.

## Verification

Run npm test and npm run build. With the local server running, use these commands in a fresh PowerShell session.

```powershell
$env:ALL_CAST='1'
node tests/character-looks.mjs
node tests/cartoon-sets.mjs
$env:CARTOON='1'
node tests/script-studio.mjs
```

The last test uses fixture AI responses and a real browser export. Check the installed speech service separately using a real take.
