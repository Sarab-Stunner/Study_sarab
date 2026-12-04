document.addEventListener("DOMContentLoaded", () => {
    const speedometer = document.getElementById("progress-speedometer");
    const value = document.getElementById("progress-value");
    const summary = document.getElementById("progress-summary");
    const refreshButton = document.getElementById("progress-refresh");
    const targetProgress = 85;
    let animationId;

    function setProgress(progress) {
        const roundedProgress = Math.round(progress);
        const needleAngle = -90 + (progress / 100) * 180;

        speedometer.style.setProperty("--needle-angle", `${needleAngle}deg`);
        speedometer.setAttribute("aria-label", `Current progress: ${roundedProgress} percent`);
        value.textContent = `${roundedProgress}%`;
        summary.textContent = `${roundedProgress}%`;
    }

    function animateProgress() {
        cancelAnimationFrame(animationId);
        setProgress(0);
        refreshButton.classList.add("is-refreshing");

        const startTime = performance.now();
        const duration = 1800;

        function frame(now) {
            const progress = Math.min((now - startTime) / duration, 1);
            const easedProgress = 1 - Math.pow(1 - progress, 3);

            setProgress(easedProgress * targetProgress);

            if (progress < 1) {
                animationId = requestAnimationFrame(frame);
            } else {
                refreshButton.classList.remove("is-refreshing");
            }
        }

        animationId = requestAnimationFrame(frame);
    }

    refreshButton.addEventListener("click", animateProgress);
    animateProgress();
});