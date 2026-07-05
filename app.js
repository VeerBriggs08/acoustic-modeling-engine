/**
 * Advanced DSP Acoustic Modeling Engine
 * Additive Overtone Shell Matrix Mapping Framework
 * Designed & Implemented by VeerBriggs08
 */

const EngineConfig = {
    fftSize: 1024,
    traceColor: '#00f2fe',
    glowColor: '#0072ff',
    bg: '#040609'
};

// Chromatic Frequency Architecture mapping an authentic 29-Note Low Tenor Pan
const ChromaticFrequencies = {
    "C4": 261.63,  "C#4": 277.18, "D4": 293.66,  "D#4": 311.13, "E4": 329.63, 
    "F4": 349.23,  "F#4": 369.99, "G4": 392.00,  "G#4": 415.30, "A4": 440.00, 
    "A#4": 466.16, "B4": 493.88,  "C5": 523.25,  "C#5": 554.37, "D5": 587.33, 
    "D#5": 622.25, "E5": 659.25,  "F5": 698.46,  "F#5": 739.99, "G5": 783.99, 
    "G#5": 830.61, "A5": 880.00,  "A#5": 932.33, "B5": 987.77,  "C6": 1046.50,
    "C#6": 1109.73,"D6": 1174.66, "D#6": 1244.51,"E6": 1318.51
};

// Circle of 4ths and 5ths spatial positioning matrix for authentic ring layout geometry
const LowTenorRingLayout = [
    { note: "C4",  angle: 90,  radius: 175, size: 75 },
    { note: "G4",  angle: 60,  radius: 175, size: 72 },
    { note: "D5",  angle: 30,  radius: 175, size: 66 },
    { note: "A5",  angle: 0,   radius: 175, size: 60 },
    { note: "E6",  angle: 330, radius: 175, size: 54 },
    { note: "B5",  angle: 300, radius: 175, size: 60 },
    { note: "F#5", angle: 270, radius: 175, size: 64 },
    { note: "C#5", angle: 240, radius: 175, size: 68 },
    { note: "G#4", angle: 210, radius: 175, size: 72 },
    { note: "D#4", angle: 180, radius: 175, size: 74 },
    { note: "A#4", angle: 150, radius: 175, size: 74 },
    { note: "F4",  angle: 120, radius: 175, size: 75 },

    // Middle Ring Overtones
    { note: "C5",  angle: 90,  radius: 110, size: 54 },
    { note: "G5",  angle: 60,  radius: 110, size: 54 },
    { note: "D6",  angle: 30,  radius: 110, size: 48 },
    { note: "A4",  angle: 0,   radius: 110, size: 64 },
    { note: "E5",  angle: 330, radius: 110, size: 54 },
    { note: "B4",  angle: 300, radius: 110, size: 64 },
    { note: "F#4", angle: 270, radius: 110, size: 68 },
    { note: "C#6", angle: 240, radius: 110, size: 48 },
    { note: "G#5", angle: 210, radius: 110, size: 54 },
    { note: "D#5", angle: 180, radius: 110, size: 54 },
    { note: "A#5", angle: 150, radius: 110, size: 54 },
    { note: "F5",  angle: 120, radius: 110, size: 54 },

    // Innermost Ring Accidental Accents
    { note: "C6",  angle: 90,  radius: 50,  size: 40 },
    { note: "D#6", angle: 180, radius: 50,  size: 40 },
    { note: "E6",  angle: 330, radius: 50,  size: 40 },
    { note: "A#5", angle: 150, radius: 50,  size: 40 }
];

const NotesSemisMap = { "C":0, "C#":1, "D":2, "D#":3, "E":4, "F":5, "F#":6, "G":7, "G#":8, "A":9, "A#":10, "B":11 };
const BaseNotesOrdered = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

// Cache DOM elements explicitly matching your file inputs
const DOM = {
    canvas: document.getElementById('dspCanvas'),
    surface: document.getElementById('panSurface'),
    
    // Core Modulator Nodes
    damping: document.getElementById('dampingSlider'),
    harmonic: document.getElementById('harmonicSlider'),
    cutoff: document.getElementById('cutoffSlider'),
    feedback: document.getElementById('feedbackSlider'),
    
    // Data Matrix Text Nodes
    dampingVal: document.getElementById('dampingVal'),
    harmonicVal: document.getElementById('harmonicVal'),
    cutoffVal: document.getElementById('cutoffVal'),
    feedbackVal: document.getElementById('feedbackVal'),
    
    // Operational Nodes
    keySelector: document.getElementById('keySelector'),
    typeSelector: document.getElementById('typeSelector'),
    readout: document.getElementById('activeNoteReadout')
};

let audioCtx = null;
let mainAnalyser = null;
const ctx = DOM.canvas.getContext('2d');

// Initialize Web Audio Processing Pipeline
function initAudio() {
    if (!audioCtx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AudioContextClass();
        mainAnalyser = audioCtx.createAnalyser();
        mainAnalyser.fftSize = EngineConfig.fftSize;
        mainAnalyser.connect(audioCtx.destination);
        startVisualizerLoop();
    }
}

// Math Matrix: Diatonic Scale Array Engine for Key Filters
function computeActiveScaleNotes() {
    const root = DOM.keySelector.value;
    const type = DOM.typeSelector.value;
    const startIdx = NotesSemisMap[root];
    
    // Explicit chromatic interval patterns for Major and Minor profiles
    const intervals = type === 'major' ? [0, 2, 4, 5, 7, 9, 11] : [0, 2, 3, 5, 7, 8, 10];
    
    return intervals.map(interval => {
        const targetIdx = (startIdx + interval) % 12;
        return BaseNotesOrdered[targetIdx];
    });
}

// Generate UI Node Interfaces within the Chromatic Pan Ring
function renderPanLayout() {
    if (!DOM.surface) return;
    DOM.surface.innerHTML = "";
    const activeScaleBases = computeActiveScaleNotes();
    const centerX = DOM.surface.clientWidth / 2;
    const centerY = DOM.surface.clientHeight / 2;

    LowTenorRingLayout.forEach(nodeData => {
        const freq = ChromaticFrequencies[nodeData.note];
        if (!freq) return;

        const btn = document.createElement('button');
        btn.className = 'pan-note-node';
        btn.textContent = nodeData.note;

        // Polar grid calculation wrapper mapping circle spacing accurately
        const rad = (nodeData.angle * Math.PI) / 180;
        const x = centerX + nodeData.radius * Math.cos(rad);
        const y = centerY - nodeData.radius * Math.sin(rad);

        btn.style.left = `${x}px`;
        btn.style.top = `${y}px`;
        btn.style.width = `${nodeData.size}px`;
        btn.style.height = `${nodeData.size}px`;

        const noteBase = nodeData.note.replace(/[0-9]/g, '');
        if (activeScaleBases.includes(noteBase)) {
            btn.classList.add('scale-highlight');
        } else {
            btn.classList.add('muted-node');
        }

        btn.addEventListener('click', () => {
            triggerPhysicalModel(freq, nodeData.note);
        });

        DOM.surface.appendChild(btn);
    });
}

// Multi-Voice Additive Acoustic Modeling Engine (Enhanced Authenticity Matrix)
function triggerPhysicalModel(fundamental, noteName) {
    initAudio();
    const now = audioCtx.currentTime;
    
    // Read clean, operational variables straight from sliders
    const masterDecay = DOM.damping ? parseFloat(DOM.damping.value) : 1.2;
    const harmonicMix = DOM.harmonic ? parseFloat(DOM.harmonic.value) : 0.45;
    const cutoffFreq = DOM.cutoff ? parseFloat(DOM.cutoff.value) : 3500;
    const feedbackGain = DOM.feedback ? parseFloat(DOM.feedback.value) / 100 : 0.75;

    // 1. Build advanced DSP Low-Pass Filter to map "Metal Density"
    const lowPassFilter = audioCtx.createBiquadFilter();
    lowPassFilter.type = "lowpass";
    lowPassFilter.frequency.setValueAtTime(cutoffFreq, now);

    // 2. Physical Modeling Structure: Higher frequencies fade exponentially faster than base tone
    const acousticPartials = [
        { 
            f: fundamental,        
            g: 0.45,           
            t: 'sine', 
            decayRatio: 1.0     // Fundamental resonance (f0)
        },
        { 
            f: fundamental * 2.0,  
            g: harmonicMix * 0.7,   
            t: 'sine', 
            decayRatio: 0.35 * (1 + feedbackGain) // High octave partial tracks Rim Feedback length
        },
        { 
            f: fundamental * 1.5,  
            g: harmonicMix * 0.25,  
            t: 'triangle', 
            decayRatio: 0.15    // Lateral side-tone structure
        }
    ];

    if (DOM.readout) {
        DOM.readout.textContent = `DSP Wave Matrix — Note: ${noteName} | Fundamental: ${fundamental}Hz | Cutoff: ${cutoffFreq}Hz`;
    }

    acousticPartials.forEach(p => {
        const osc = audioCtx.createOscillator();
        const envelope = audioCtx.createGain();

        osc.type = p.t;
        osc.frequency.setValueAtTime(p.f, now);

        const partialDecay = Math.max(0.02, masterDecay * p.decayRatio);

        // Acoustic Excitation Profile: Soft-mallet impact attack timeline (12ms) with exponential decay
        envelope.gain.setValueAtTime(0, now);
        envelope.gain.linearRampToValueAtTime(p.g * 0.35, now + 0.012); 
        envelope.gain.exponentialRampToValueAtTime(0.00001, now + partialDecay);

        // Signal Flow: Oscillator -> Envelope -> LowPass -> Analyzer -> Destination Speakers
        osc.connect(envelope);
        envelope.connect(lowPassFilter);
        lowPassFilter.connect(mainAnalyser);

        osc.start(now);
        osc.stop(now + partialDecay);
    });
}

// High-Performance Device-Pixel Scaled Canvas Visualizer Frame
function startVisualizerLoop() {
    if (!DOM.canvas) return;
    
    const displayWidth = DOM.canvas.width = DOM.canvas.clientWidth * window.devicePixelRatio;
    const displayHeight = DOM.canvas.height = DOM.canvas.clientHeight * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

    const logicalW = DOM.canvas.clientWidth;
    const logicalH = DOM.canvas.clientHeight;
    const dataArray = new Uint8Array(mainAnalyser.frequencyBinCount);

    function draw() {
        requestAnimationFrame(draw);
        mainAnalyser.getByteTimeDomainData(dataArray);

        ctx.fillStyle = EngineConfig.bg;
        ctx.fillRect(0, 0, logicalW, logicalH);

        ctx.lineWidth = 3;
        ctx.strokeStyle = EngineConfig.traceColor;
        ctx.shadowBlur = 14;
        ctx.shadowColor = EngineConfig.glowColor;
        ctx.lineJoin = 'round';

        ctx.beginPath();
        const sliceWidth = logicalW / dataArray.length;
        let x = 0;

        for (let i = 0; i < dataArray.length; i++) {
            const v = dataArray[i] / 128.0;
            const y = (v * logicalH) / 2;

            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);

            x += sliceWidth;
        }
        ctx.lineTo(logicalW, logicalH / 2);
        ctx.stroke();
    }
    draw();
}

// Explicit Slider Control Sync Listeners
if (DOM.damping) {
    DOM.damping.addEventListener('input', (e) => {
        if (DOM.dampingVal) DOM.dampingVal.textContent = parseFloat(e.target.value).toFixed(2) + "s";
    });
}
if (DOM.harmonic) {
    DOM.harmonic.addEventListener('input', (e) => {
        if (DOM.harmonicVal) DOM.harmonicVal.textContent = Math.round(e.target.value * 100) + "% mix";
    });
}
if (DOM.cutoff) {
    DOM.cutoff.addEventListener('input', (e) => {
        if (DOM.cutoffVal) DOM.cutoffVal.textContent = e.target.value + "Hz";
    });
}
if (DOM.feedback) {
    DOM.feedback.addEventListener('input', (e) => {
        if (DOM.feedbackVal) DOM.feedbackVal.textContent = e.target.value + "%";
    });
}

if (DOM.keySelector) DOM.keySelector.addEventListener('change', renderPanLayout);
if (DOM.typeSelector) DOM.typeSelector.addEventListener('change', renderPanLayout);

// Initialize interface layout on window activation
window.addEventListener('load', renderPanLayout);
window.addEventListener('resize', () => {
    if (DOM.surface) renderPanLayout();
});