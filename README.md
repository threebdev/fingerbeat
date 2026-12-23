# Fingerbeat

See your pulse with your phone camera: **https://fingerbeat.threeb.dev**

[![Screen recording of Fingerbeat finding a fingertip and showing about 84 beats per minute](docs/demo.gif)](https://fingerbeat.threeb.dev)

*A real reading, recorded with an earlier version of the page.*

Rest a fingertip on the back camera and the page shows your heart rate and a live pulse wave. The heart rate maths is written in [Blood](https://github.com/anomalyco/blood), an early pre-alpha language, and compiled to WebAssembly. JavaScript only opens the camera and draws the result. Camera frames are processed on the phone and are not uploaded.

**Not for medical use.** This is a demo for adults, not a medical device.

## Files

- `site/index.html`: the whole page as published, with the WebAssembly inside it. `site/demo.mp4` and `site/demo.jpg` are the demo recording shown on it. Open it over https or localhost.
- `hr.wasm`: the compiled Blood module (26 KB, no imports).
- `blood/`: the Blood source.
  - `core.blood`: the beat finder (resampling, band-pass filter, beat period, beats, movement, signal quality).
  - `frame.blood`: reads raw camera pixels, checks for a fingertip and picks the red or green channel.
  - `settle.blood`: picks the number to show.
  - `exports.blood`: the functions JavaScript calls.
  - `core_tests.blood`: unit tests. Run them with `blood test`.
- `template.html` and `build.py`: rebuild the page.
- `tests/`: the accuracy and browser test scripts.

## Build

Rebuild the page (Python 3, nothing to install):

```
python3 build.py template.html hr.wasm blood/core.blood site/index.html
```

Rebuild the WebAssembly with Blood 0.0.19. It needed Clang 19 or newer (Clang 18 rejected `getelementptr nuw`). It was built with the Clang 19 in zig 0.14.1, through `tests/zig-cc-wrapper.sh`:

```
BLOOD_CC=zig-cc-wrapper.sh blood build hr --target wasm32-unknown-unknown --emit cdylib -o hr.wasm
```

## Accuracy

Measured on 23 December 2026 on recorded and made-up data.

| Data | Average error | Within 5 bpm |
| --- | --- | --- |
| MTHS: fingertip videos of 62 adults (iPhone 5s, flash on) against a pulse oximeter | 5.0 bpm (median 2.2) | 78% |
| NeuroKit: 5-minute finger sensor recording against ECG | 2.1 bpm | 92% |
| The same recording degraded to resemble a phone camera | 2.4 bpm | 91% |
| Made-up clean pulses, 40 to 180 bpm | 0.13 bpm | |

- On MTHS, a number was on screen 72% of the time, 90% of numbers were within 10 bpm, and the first number took a median of 7 seconds. 57 of the 62 people got a number.
- Most of the MTHS error comes from a few recordings that were read at half the real rate.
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
