/* Main Application Logic */

let gba;
let runCommands = [];

const KEY_MAP = {
    'A': 0, 'B': 1, 'SELECT': 2, 'START': 3,
    'RIGHT': 4, 'LEFT': 5, 'UP': 6, 'DOWN': 7,
    'R': 8, 'L': 9
};

function init() {
    try {
        gba = new GameBoyAdvance();
        gba.keypad.eatInput = true;
        gba.setLogger(function (level, error) {
            console.log(level, error);
            // gba.pause();
        });
    } catch (exception) {
        gba = null;
        console.error("Failed to init GBA", exception);
    }

    if (gba && window.FileReader) {
        const canvas = document.getElementById('screen');
        gba.setCanvas(canvas);
        gba.logLevel = gba.LOG_ERROR;

        // Setup UI
        setupControls();
        setupFileLoaders();
    }
}

// Helpers for reading files as ArrayBuffer
function loadFileAsBuffer(file, callback) {
    const reader = new FileReader();
    reader.onload = function (e) {
        callback(e.target.result);
    };
    reader.readAsArrayBuffer(file);
}

function setupFileLoaders() {
    const biosInput = document.getElementById('bios-input');
    const romInput = document.getElementById('rom-input');
    const overlay = document.getElementById('overlay-message');

    biosInput.addEventListener('change', function () {
        const file = this.files[0];
        if (!file) return;

        loadFileAsBuffer(file, (data) => {
            gba.setBios(data);
            alert("BIOS cargada correctamente. Ahora carga un juego.");
            overlay.innerText = "BIOS Cargada. Toca ROM para jugar.";
        });
    });

    romInput.addEventListener('change', function () {
        const file = this.files[0];
        if (!file) return;

        overlay.innerText = "Cargando juego...";

        gba.loadRomFromFile(file, (result) => {
            if (result) {
                overlay.style.display = 'none';
                gba.runStable();
                console.log("Juego corriendo");
            } else {
                overlay.innerText = "Error cargando ROM. ¿Falta BIOS?";
                console.error("Load failed");
            }
        });
    });

    document.getElementById('reset-btn').addEventListener('click', () => {
        if (gba) {
            gba.reset();
        }
    });
}


function setupControls() {
    const buttons = document.querySelectorAll('button[data-key]');

    buttons.forEach(btn => {
        const keyName = btn.getAttribute('data-key');

        // Touch events
        btn.addEventListener('touchstart', (e) => {
            e.preventDefault(); // Prevent standard click/simulated mouse
            handleInput(keyName, true);
            btn.classList.add('pressed');
        }, { passive: false });

        btn.addEventListener('touchend', (e) => {
            e.preventDefault();
            handleInput(keyName, false);
            btn.classList.remove('pressed');
        }, { passive: false });

        // Mouse events for desktop testing
        btn.addEventListener('mousedown', (e) => {
            handleInput(keyName, true);
            btn.classList.add('pressed');
        });
        btn.addEventListener('mouseup', (e) => {
            handleInput(keyName, false);
            btn.classList.remove('pressed');
        });
        btn.addEventListener('mouseleave', (e) => {
            if (btn.classList.contains('pressed')) {
                handleInput(keyName, false);
                btn.classList.remove('pressed');
            }
        });
    });

    // Keyboard support
    document.addEventListener('keydown', (e) => {
        const mapping = {
            'ArrowUp': 'UP', 'ArrowDown': 'DOWN', 'ArrowLeft': 'LEFT', 'ArrowRight': 'RIGHT',
            'z': 'A', 'x': 'B', 'a': 'L', 's': 'R', 'Enter': 'START', 'Backspace': 'SELECT'
        };
        if (mapping[e.key]) {
            handleInput(mapping[e.key], true);
            // Highlight button in UI
            const btn = document.querySelector(`button[data-key="${mapping[e.key]}"]`);
            if (btn) btn.classList.add('pressed');
        }
    });

    document.addEventListener('keyup', (e) => {
        const mapping = {
            'ArrowUp': 'UP', 'ArrowDown': 'DOWN', 'ArrowLeft': 'LEFT', 'ArrowRight': 'RIGHT',
            'z': 'A', 'x': 'B', 'a': 'L', 's': 'R', 'Enter': 'START', 'Backspace': 'SELECT'
        };
        if (mapping[e.key]) {
            handleInput(mapping[e.key], false);
            const btn = document.querySelector(`button[data-key="${mapping[e.key]}"]`);
            if (btn) btn.classList.remove('pressed');
        }
    });
}

function handleInput(keyName, pressed) {
    if (!gba || !gba.keypad) return;
    const bit = KEY_MAP[keyName];
    if (pressed) {
        gba.keypad.currentDown &= ~(1 << bit);
    } else {
        gba.keypad.currentDown |= (1 << bit);
    }
}

window.onload = function () {
    init();
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('./sw.js');
    }
};
