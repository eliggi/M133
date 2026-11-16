// ===== Uhr in der Navbar =====
function updateClock() {
    document.getElementById('clock').textContent = new Date().toLocaleTimeString('de-CH');
}
updateClock();
setInterval(updateClock, 1000);

// ===== Log-Eintrag hinzufügen (neuester oben) =====
function log(text) {
    const li = document.createElement('li');
    li.className = 'list-group-item';
    li.textContent = new Date().toLocaleTimeString('de-CH') + ' – ' + text;
    document.getElementById('log').prepend(li);
}

// ===== Status-Badge setzen =====
function setStatus(text, color) {
    const badge = document.getElementById('status');
    badge.textContent = text;
    badge.className = 'badge bg-' + color;
}

// ===== Startsequenz =====
const launchBtn = document.getElementById('launchBtn');
const abortBtn = document.getElementById('abortBtn');
const countdownEl = document.getElementById('countdown');

let seconds = 10;
let timer = null;

launchBtn.addEventListener('click', function () {
    launchBtn.disabled = true;
    abortBtn.disabled = false;
    setStatus('COUNTDOWN', 'warning');
    log('Startsequenz eingeleitet.');

    timer = setInterval(function () {
        seconds--;
        countdownEl.textContent = '00:' + String(seconds).padStart(2, '0');

        if (seconds === 0) {
            clearInterval(timer);
            abortBtn.disabled = true;
            setStatus('IM FLUG', 'success');
            log('Abheben! 🚀');
            startFlight();
        }
    }, 1000);
});

abortBtn.addEventListener('click', function () {
    clearInterval(timer);
    seconds = 10;
    countdownEl.textContent = '00:10';
    launchBtn.disabled = false;
    abortBtn.disabled = true;
    setStatus('ABGEBROCHEN', 'danger');
    log('Start abgebrochen!');
});

// ===== Telemetrie während des Flugs simulieren =====
function startFlight() {
    let altitude = 0;
    let speed = 0;
    let fuel = 100;

    const flight = setInterval(function () {
        altitude += 5;
        speed += 300;
        fuel -= 2;

        document.getElementById('altitude').textContent = altitude;
        document.getElementById('speed').textContent = speed;
        document.getElementById('fuel').textContent = fuel;

        const bar = document.getElementById('fuelBar');
        bar.style.width = fuel + '%';
        bar.className = 'progress-bar bg-' + (fuel > 50 ? 'success' : fuel > 20 ? 'warning' : 'danger');

        if (fuel <= 0) {
            clearInterval(flight);
            setStatus('IM ORBIT', 'info');
            log('Orbit erreicht. Triebwerke aus.');
        }
    }, 500);
}
