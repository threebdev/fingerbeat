# Fingerbeat

See your pulse with your phone camera: **https://fingerbeat.threeb.dev**

[![Screen recording of Fingerbeat finding a fingertip and showing about 84 beats per minute](docs/demo.gif)](https://fingerbeat.threeb.dev)

*A real reading, recorded with an earlier version of the page.*

Rest a fingertip on the back camera, or look at the front camera, and the page shows your heart rate and a live pulse wave. The heart rate maths is written in [Blood](https://github.com/anomalyco/blood), an early pre-alpha language, and compiled to WebAssembly. JavaScript only opens the camera and draws the result. Camera frames are processed on the phone and are not uploaded.

**Not for medical use.** This is a demo for adults, not a medical device.

## How to use it

- **Finger, back camera:** rest a fingertip lightly over the back camera and keep still. This is the steadier way.
- **Finger, front camera:** cover the front camera instead. The white screen is the light.
- **Face:** tap "Use my face", hold the phone at arm's length in even light, look at it, and don't talk or move. White boxes show the skin being read.

## How face mode works

Each heartbeat changes the colour of your skin by about a tenth of a percent.

1. A face finder ([pico](https://github.com/nenadmarkus/pico), ported to Blood) looks for your face in every third frame.
2. The page averages the skin pixels on your forehead and cheeks.
3. Two methods, POS and CHROM, each mix red, green and blue so that light and movement mostly cancel out.
4. A number is shown only when both methods find a clear pulse and agree within 4 bpm.

## Files

- `site/index.html`: the whole page as published, with the WebAssembly inside it. `site/demo.mp4` and `site/demo.jpg` are the demo recording shown on it. Open it over https or localhost.
- `hr.wasm`: the compiled Blood module (49 KB, no imports).
- `blood/`: the Blood source.
  - `core.blood`: the beat finder (resampling, band-pass filter, beat period, beats, movement, signal quality).
  - `frame.blood`: reads raw camera pixels, checks for a fingertip and picks the red or green channel.
  - `settle.blood`: picks the number to show.
  - `exports.blood`: the functions JavaScript calls.
  - `face_find.blood`: the face finder, a port of pico.
  - `face_colour.blood`: averages the skin colour of the forehead and cheeks.
  - `face_pulse.blood`: POS and CHROM, the check that they agree, and the number to show.
  - `face_exports.blood`: the face functions JavaScript calls.
  - `core_tests.blood` and `face_tests.blood`: unit tests. Run them with `blood test`.
- `facefinder.bin`: pico's decision trees for finding a face.
- `template.html` and `build.py`: rebuild the page.
- `tests/`: the accuracy and browser test scripts. The face ones are in `tests/face/`.

## Build

Rebuild the page (Python 3, nothing to install):

```
python3 build.py template.html hr.wasm facefinder.bin site/index.html blood/core.blood blood/face_pulse.blood
```

Rebuild the WebAssembly with Blood 0.0.19. It needed Clang 19 or newer (Clang 18 rejected `getelementptr nuw`). It was built with the Clang 19 in zig 0.14.1, through `tests/zig-cc-wrapper.sh`:

```
BLOOD_CC=zig-cc-wrapper.sh blood build hr --target wasm32-unknown-unknown --emit cdylib -o hr.wasm
```

## Accuracy

Measured on recorded and made-up data.

| Data | Average error | Within 5 bpm |
| --- | --- | --- |
| MTHS: fingertip videos of 62 adults (iPhone 5s, flash on) against a pulse oximeter | 5.0 bpm (median 2.2) | 78% |
| UBFC-rPPG: faces of 21 adults sitting still at a webcam, against a pulse oximeter | 1.4 bpm | 96% |
| NeuroKit: 5-minute finger sensor recording against ECG | 2.1 bpm | 92% |
| The same recording degraded to resemble a phone camera | 2.4 bpm | 91% |
| Made-up clean pulses, 40 to 180 bpm | 0.13 bpm | |

- On MTHS, a number was on screen 72% of the time, 90% of numbers were within 10 bpm, and the first number took a median of 7 seconds. 57 of the 62 people got a number.
- Most of the MTHS error comes from a few recordings that were read at half the real rate.
- In the face recordings, a number was on screen 89% of the time. They were ready-made colour averages of the whole face, so they test the pulse maths, not the face finder or the forehead and cheek areas. The whole chain was tried on only 3 short face videos (average error 1.3 bpm). **Face mode has not been measured on phones or on a wide range of skin tones yet.** Dim or uneven light, talking and movement make it show no number.
- With no finger, or flat light, it shows no number. Movement hides the number until it leaves the 10-second window. A very irregular rhythm shows as "Signal weak".
- Fast pulses with noise are harder. In `tests/eval_edge.js`, a made-up noisy 160 bpm pulse reads about 6 bpm low, and 170 bpm gives no number.

## Running the tests

These two need only Node:

```
node tests/synth.js hr.wasm
node tests/eval_edge.js hr.wasm
```

The other scripts need datasets or tools that are not included, and some have fixed `/tmp` or `/opt` paths to change first. The MTHS data (CC BY-NC-ND) and the NeuroKit recording are not copied here. `tests/conv.py` and `tests/nk_prep.py` show how they were read.

## Using it with a pulse sensor

The same code should take raw readings from a finger sensor such as the MAX30102, though it hasn't been tried on one yet. Call `hr_analyze(times, values, wave, beats, stats)` with raw IR or red counts and their times in seconds, at any rate. `stats` returns bpm, quality (0 to 1), autocorrelation bpm, motion, number of beats, start time, sample rate and whether green was used. Then call `hr_settle` for the number to show.

## Licence

[MIT](LICENSE)

The face finder and its decision trees come from [pico](https://github.com/nenadmarkus/pico), copyright (c) 2013 Nenad Markus, MIT licence. Its licence is in [pico-LICENSE](pico-LICENSE).
