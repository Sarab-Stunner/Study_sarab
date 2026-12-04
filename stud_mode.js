/* ==================================================
   Study Mode - Real YOLOv11 Phone Detection
   Study with Sarab
================================================== */

document.addEventListener("DOMContentLoaded", () => {

    // ===================== ELEMENTS =====================
    const startBtn          = document.getElementById("start-btn");
    const pauseBtn          = document.getElementById("pause-btn");
    const endBtn            = document.getElementById("end-btn");

    const phoneStatus       = document.getElementById("phone-status");
    const focusTimeEl       = document.getElementById("focus-time");
    const breakTimerEl      = document.getElementById("break-timer");
    const focusScoreEl      = document.getElementById("focus-score");
    const eventsList        = document.getElementById("events-list");
    const phoneAlert        = document.getElementById("phone-alert");
    const cameraPlaceholder = document.getElementById("camera-placeholder");
    const videoFeed         = document.getElementById("video-feed");

    // ===================== STATE =====================
    let isRunning           = false;
    let isPaused            = false;
    let focusSeconds        = 0;
    let focusScore          = 100;
    let phoneDetections     = 0;
    let focusInterval       = null;
    let detectionInterval   = null;
    let breakSeconds        = 15 * 60;

    // ===================== HELPERS =====================
    function formatTime(totalSeconds) {
        const h = String(Math.floor(totalSeconds / 3600)).padStart(2, "0");
        const m = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, "0");
        const s = String(totalSeconds % 60).padStart(2, "0");
        return `${h}:${m}:${s}`;
    }

    function formatBreak(seconds) {
        const m = String(Math.floor(seconds / 60)).padStart(2, "0");
        const s = String(seconds % 60).padStart(2, "0");
        return `${m}:${s}`;
    }

    function addEvent(message, type = "normal") {
        const empty = eventsList.querySelector(".event-empty");
        if (empty) empty.remove();

        const li = document.createElement("li");
        const icon = type === "danger"
            ? "fa-solid fa-triangle-exclamation"
            : type === "success"
            ? "fa-solid fa-circle-check"
            : "fa-solid fa-circle-info";

        li.innerHTML = `<i class="${icon}"></i> ${message}`;
        if (type === "danger") li.classList.add("event-danger");
        if (type === "success") li.classList.add("event-success");

        eventsList.prepend(li);

        while (eventsList.children.length > 8) {
            eventsList.removeChild(eventsList.lastChild);
        }
    }

    function updateFocusScore(penalty = 0) {
        focusScore = Math.max(0, focusScore - penalty);
        focusScoreEl.textContent = `${focusScore}%`;

        if (focusScore >= 80) {
            focusScoreEl.style.color = "#159947";
        } else if (focusScore >= 50) {
            focusScoreEl.style.color = "#e58b00";
        } else {
            focusScoreEl.style.color = "#dc4b4b";
        }
    }

    function showPhoneAlert() {
        phoneAlert.classList.remove("hidden");
        phoneStatus.textContent = "Phone Detected!";
        phoneStatus.style.color = "#dc4b4b";
    }

    function hidePhoneAlert() {
        phoneAlert.classList.add("hidden");
        phoneStatus.textContent = "No Phone";
        phoneStatus.style.color = "";
    }

    // ===================== REAL PHONE DETECTION =====================
    function startRealPhoneDetection() {
        detectionInterval = setInterval(async () => {
            if (!isRunning || isPaused) return;

            try {
                const res = await fetch("http://127.0.0.1:5050/check_phone");
                const data = await res.json();

                if (data.detected) {
                    phoneDetections++;
                    showPhoneAlert();
                    updateFocusScore(8);
                    addEvent("Phone Detected! Stay focused.", "danger");

                    // Hide alert after 4 seconds
                    setTimeout(() => {
                        if (isRunning && !isPaused) {
                            hidePhoneAlert();
                            addEvent("Focus regained.", "success");
                        }
                    }, 4000);
                }
            } catch (err) {
                console.log("Backend not reachable. Make sure backend.py is running.");
            }
        }, 1000);
    }

    function stopRealPhoneDetection() {
        clearInterval(detectionInterval);
        detectionInterval = null;
        hidePhoneAlert();
    }

    // ===================== CAMERA (Backend Stream) =====================
 // ===================== CAMERA (Backend Stream) =====================
function startCamera() {
    // Start the live YOLO stream only now
    videoFeed.src = "http://127.0.0.1:5050/video_feed?" + new Date().getTime();
    videoFeed.style.display = "block";
    cameraPlaceholder.style.display = "none";
    addEvent("Camera + YOLO detection started.", "success");
}

function stopCamera() {
    // Stop the stream
    videoFeed.src = "";
    videoFeed.style.display = "none";
    cameraPlaceholder.style.display = "flex";
}

    // ===================== TIMER =====================
    function startFocusTimer() {
        focusInterval = setInterval(() => {
            if (!isRunning || isPaused) return;

            focusSeconds++;
            focusTimeEl.textContent = formatTime(focusSeconds);

            if (breakSeconds > 0) {
                breakSeconds--;
                breakTimerEl.textContent = formatBreak(breakSeconds);
            }
        }, 1000);
    }

    function stopFocusTimer() {
        clearInterval(focusInterval);
        focusInterval = null;
    }

    // ===================== BUTTONS =====================
    startBtn.addEventListener("click", () => {
        if (isRunning) return;

        isRunning = true;
        isPaused = false;
        focusScore = 100;
        phoneDetections = 0;
        focusSeconds = 0;
        breakSeconds = 15 * 60;

        focusScoreEl.textContent = "100%";
        focusScoreEl.style.color = "#159947";
        focusTimeEl.textContent = "00:00:00";
        breakTimerEl.textContent = "15:00";

        startBtn.disabled = true;
        pauseBtn.disabled = false;
        endBtn.disabled = false;

        addEvent("Session started. Focus mode on!", "success");
        startCamera();
        startFocusTimer();
        startRealPhoneDetection();
    });

    pauseBtn.addEventListener("click", () => {
        if (!isRunning) return;

        isPaused = !isPaused;

        if (isPaused) {
            pauseBtn.innerHTML = `<i class="fa-solid fa-play"></i> Resume`;
            addEvent("Session paused.");
        } else {
            pauseBtn.innerHTML = `<i class="fa-solid fa-pause"></i> Pause`;
            addEvent("Session resumed.", "success");
        }
    });

    endBtn.addEventListener("click", () => {
        if (!isRunning) return;

        isRunning = false;
        isPaused = false;

        stopFocusTimer();
        stopRealPhoneDetection();
        stopCamera();

        // Reset timers
        focusSeconds = 0;
        breakSeconds = 15 * 60;
        focusTimeEl.textContent = "00:00:00";
        breakTimerEl.textContent = "15:00";

        startBtn.disabled = false;
        pauseBtn.disabled = true;
        endBtn.disabled = true;
        pauseBtn.innerHTML = `<i class="fa-solid fa-pause"></i> Pause`;

        cameraPlaceholder.innerHTML = `
            <i class="fa-solid fa-video"></i>
            <p>Session Ended</p>
            <span>Focus Score: ${focusScore}% · Detections: ${phoneDetections}</span>
        `;
        cameraPlaceholder.style.display = "flex";

        addEvent(`Session ended. Final Focus Score: ${focusScore}%`, "success");

        if (phoneDetections > 0) {
            addEvent(`Phone was detected ${phoneDetections} time(s).`, "danger");
        } else {
            addEvent("Perfect session! No phone detected.", "success");
        }
    });

});