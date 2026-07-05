# Quantum DSP: Acoustic Physical Modeling Engine

An advanced, real-time Digital Signal Processing (DSP) and additive synthesis framework built to simulate the complex acoustical physics and structural shell dynamics of a traditional 4ths-and-5ths Low Tenor Steelpan.

## 🔬 Core Engineering Architecture

Unlike basic sample-playback tools or simple geometric waveform applications, this engine uses the native **Web Audio API** to construct a real-time mathematical simulation of physical acoustic material interaction.

### 1. Multi-Voice Overtone Mapping Matrix
When an acoustic steelpan note is struck, the physically tuned note-groove does not vibrate on a single frequency. It produces a fundamental tone accompanied by non-linear longitudinal and lateral overtones. This engine instantiates **three parallel, multi-voice oscillator nodes** per note trigger to model these mechanics:
* **Fundamental Mode :** The primary resonant root frequency.
* **Longitudinal Ring-Model Octave:** Modeled via a high-precision parallel node tracking an exact 2:1 harmonic ratio.
* **Symmetric Shell Side-Tone Fifth:** lateral overtone tracking a 3:2 ratio modeled via an asymmetric triangle wave.

### 2. Frequency-Dependent Dissipation Curves
In physical acoustic instruments, higher-frequency overtones lose energy and dissipate exponentially faster than the lower fundamental resonance. This framework implements a dynamic decay matrix where the $2f_0$ and $1.5f_0$ upper partial overtones fade within **35%** and **15%** of the master shell damping timeline, eliminating artificial digital ring and replicating an authentic strike transient.

### 3. Integrated Control Deck Subsystems
* **Shell Absorption:** Modulates global exponential gain dissipation parameters.
* **Sympathetic Overtones:** Controls the amplitude mixing balance of high partial configurations.
* **Metal Density (`BiquadFilterNode`):** Real-time physical modeling via an automated low-pass filter topology simulating material density constraints.
* **Rim Resonance:** Dynamically scales the feedback loop of secondary structural overtones.
* **Diatonic Key Filters:** A programmatic scale configuration matrix mapping all 12 major and minor scales, visually highlighting valid modal pathways while cleanly isolating extraneous notes.

## 🛠️ Tech Stack & Optimization
* **Audio Engine:** Web Audio API (OscillatorNode, GainNode, BiquadFilterNode)
* **Visualization Render:** HTML5 Canvas API with hardware scale sub-sampling (`devicePixelRatio`) tracking time-domain waveform data loops at 60Hz.
* **Architecture:** Clean, modular, zero-dependency vanilla ES6+ JavaScript.
