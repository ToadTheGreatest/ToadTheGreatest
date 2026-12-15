const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

let audioBuffer = null;
let octaveOffset = -1; // Ranges from -3 to +2

const scale = [
    { label: 'Root (C)', semitones: 0, key: '1' },
    { label: '2nd (D)', semitones: 2, key: '2' },
    { label: '3rd (E)', semitones: 4, key: '3' },
    { label: '5th (G)', semitones: 7, key: '4' },
    { label: '6th (A)', semitones: 9, key: '5' },
    { label: 'Oct (C)', semitones: 12, key: '6' }
];

async function loadSample() {
    try {
        const response = await fetch('tone.mp3');
        if (!response.ok) throw new Error('File not found');
        const arrayBuffer = await response.arrayBuffer();
        audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);
    } catch (err) {
    }
}

loadSample();

function playSample(totalSemitones) {
    if (!audioBuffer) return;
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const source = audioCtx.createBufferSource();
    source.buffer = audioBuffer;

    // Negative semitones slow down playbackRate below 1.0 (e.g., -24 st = 0.25x speed)
    source.playbackRate.value = Math.pow(2, totalSemitones / 12);

    source.connect(audioCtx.destination);
    source.start(0);
}

function triggerSample(item, customOctave = octaveOffset) {
    const totalSemitones = item.semitones + (customOctave * 12);
    playSample(totalSemitones);

    const btn = document.getElementById('btn-' + item.key);
    if (btn) {
        btn.classList.add('active');
        setTimeout(() => btn.classList.remove('active'), 150);
    }
}

// Random note in current octave
function random() {
    const randomItem = scale[Math.floor(Math.random() * scale.length)];
    triggerSample(randomItem, octaveOffset);
}
function loop() {
    random();
    setTimeout(() => { window.requestAnimationFrame(loop) }, (Math.floor(Math.random() * 150) + 100))
}
window.requestAnimationFrame(loop)