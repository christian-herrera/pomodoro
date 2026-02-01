let timeLeft;
let timerId = null;
let isRunning = false;
let currentMinutes = 25;

const display = document.getElementById("display"); // Reloj
const mainBtn = document.getElementById("mainBtn"); // Boton principal
const resetBtn = document.getElementById("resetBtn"); // Boton reset

// Colores desde CSS
const rootStyles = getComputedStyle(document.documentElement);
const colorCyan = rootStyles.getPropertyValue("--secondary-cyan").trim();
const colorCoral = rootStyles.getPropertyValue("--primary-coral").trim();
const colorAmber = rootStyles.getPropertyValue("--accent-amber").trim();
const bgMainDark = rootStyles.getPropertyValue("--bg-main").trim();

// Inicializar
resetTimer();

function updateDisplay(seconds) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    const timeString = `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
    display.textContent = timeString;
    document.title = `${timeString} | Pomodoro`;
}

function toggleTimer() {
    if (isRunning) {
        // PAUSAR
        clearInterval(timerId);
        isRunning = false;
        mainBtn.textContent = "Continuar";
        // Estilos de Pausa
        mainBtn.style.background = colorAmber;
        mainBtn.style.color = bgMainDark;
        mainBtn.style.boxShadow = `0 8px 20px -5px ${colorAmber}80`; // 80 es 50% opacidad hex
    } else {
        // INICIAR / CONTINUAR
        isRunning = true;
        mainBtn.textContent = "Pausar";
        // Estilos de running
        mainBtn.style.background = colorCoral;
        mainBtn.style.color = "#fff";
        mainBtn.style.boxShadow = `0 8px 20px -5px ${colorCoral}80`;

        resetBtn.style.display = "inline-block";

        timerId = setInterval(() => {
            timeLeft--;
            updateDisplay(timeLeft);

            if (timeLeft <= 0) {
                timerFinished();
            }
        }, 1000);
    }
}

function resetTimer() {
    clearInterval(timerId);
    isRunning = false;
    timeLeft = currentMinutes * 60;
    updateDisplay(timeLeft);
    mainBtn.textContent = "INICIAR";
    // Estilo de inicio
    mainBtn.style.background = `linear-gradient(135deg, ${colorCyan}, #3dbcb3)`;
    mainBtn.style.color = bgMainDark;
    mainBtn.style.boxShadow = `0 8px 20px -5px ${colorCyan}80`;

    resetBtn.style.display = "none";
    document.title = "Timer Pomodoro";
}

function setMode(minutes) {
    currentMinutes = minutes;
    document.querySelectorAll(".btn-mode").forEach((btn) => btn.classList.remove("active"));
    event.target.classList.add("active");
    resetTimer();
}

function setCustom() {
    const input = document.getElementById("customInput");
    const val = parseInt(input.value);
    if (val && val > 0) {
        currentMinutes = val;
        resetTimer();
        document.querySelectorAll(".btn-mode").forEach((btn) => btn.classList.remove("active"));
    }
}

function timerFinished() {
    clearInterval(timerId);
    isRunning = false;
    updateDisplay(0);
    mainBtn.textContent = "TIEMPO TERMINADO!";
    mainBtn.style.background = colorCoral;
    mainBtn.style.color = "#fff";
    resetBtn.style.display = "inline-block";
    playAlarm();
    setTimeout(() => {
        alert("Pomodoro terminado!");
    }, 100);
}

// Web Audio API Alarm (Sin cambios)
function playAlarm() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    if (ctx.state === 'suspended') ctx.resume();

    const now = ctx.currentTime;

    // Configuración
    const frequencies = [523.25, 659.25, 783.99, 1046.50]; // Arpegio
    const noteDuration = 0.1; // Duración de cada "bip"
    const gapBetweenRepetitions = 0.3; // Silencio entre cada ciclo (segundos)
    const sequenceDuration = (frequencies.length * noteDuration) + gapBetweenRepetitions;

    // Loop para las 3 repeticiones
    for (let r = 0; r < 3; r++) {
        const repetitionStart = now + (r * sequenceDuration);

        frequencies.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.connect(gain);
            gain.connect(ctx.destination);

            osc.type = "square";
            osc.frequency.value = freq;

            // Calculamos el momento exacto de esta nota
            const startTime = repetitionStart + (i * noteDuration);

            // Volumen (bajo para square wave) y caída rápida
            gain.gain.setValueAtTime(0.2, startTime);
            gain.gain.exponentialRampToValueAtTime(0.001, startTime + noteDuration);

            osc.start(startTime);
            osc.stop(startTime + noteDuration);
        });
    }
}