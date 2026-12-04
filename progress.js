document.addEventListener("DOMContentLoaded", () => {

    const studyBars = document.querySelectorAll(".bar-column > span");
    const barAnimationStart = performance.now();
    const barAnimationDuration = 1000;
    const barStagger = 90;

    function animateStudyBars(now) {
        studyBars.forEach((bar, index) => {
            const targetHeight = parseFloat(bar.style.height) || 0;
            const elapsed = now - barAnimationStart - (index * barStagger);
            const progress = Math.max(0, Math.min(elapsed / barAnimationDuration, 1));
            const easedProgress = 1 - Math.pow(1 - progress, 3);

            bar.style.transform = `scaleY(${easedProgress})`;
            bar.setAttribute("aria-label", `${Math.round(targetHeight * easedProgress)} percent`);
        });

        const animationFinished = now - barAnimationStart >= barAnimationDuration + (studyBars.length - 1) * barStagger;
        if (!animationFinished) {
            requestAnimationFrame(animateStudyBars);
        }
    }

    studyBars.forEach(bar => {
        bar.setAttribute("role", "progressbar");
        bar.setAttribute("aria-valuemin", "0");
        bar.setAttribute("aria-valuemax", "100");
        bar.style.transform = "scaleY(0)";
    });
    requestAnimationFrame(animateStudyBars);

    const goalBars = document.querySelectorAll(".goal-progress > span");
    const goalAnimationStart = performance.now();
    const goalAnimationDuration = 1000;
    const goalStagger = 140;

    function animateGoalBars(now) {
        goalBars.forEach((bar, index) => {
            const targetWidth = parseFloat(bar.style.width) || 0;
            const elapsed = now - goalAnimationStart - (index * goalStagger);
            const progress = Math.max(0, Math.min(elapsed / goalAnimationDuration, 1));
            const easedProgress = 1 - Math.pow(1 - progress, 3);

            bar.style.transform = `scaleX(${easedProgress})`;
            bar.setAttribute("role", "progressbar");
            bar.setAttribute("aria-valuemin", "0");
            bar.setAttribute("aria-valuemax", "100");
            bar.setAttribute("aria-valuenow", Math.round(targetWidth * easedProgress));
        });

        const animationFinished = now - goalAnimationStart >= goalAnimationDuration + (goalBars.length - 1) * goalStagger;
        if (!animationFinished) {
            requestAnimationFrame(animateGoalBars);
        }
    }

    goalBars.forEach(bar => {
        bar.style.transform = "scaleX(0)";
    });
    requestAnimationFrame(animateGoalBars);

    const weeklySpeedometer = document.getElementById("weekly-speedometer");
    const weeklyProgressValue = document.getElementById("weekly-progress-value");
    const weeklyTarget = 85;

    if (weeklySpeedometer && weeklyProgressValue) {
        const startTime = performance.now();
        const duration = 1800;

        function animateWeeklyProgress(now) {
            const progress = Math.min((now - startTime) / duration, 1);
            const easedProgress = 1 - Math.pow(1 - progress, 3);
            const percentage = Math.round(easedProgress * weeklyTarget);
            const needleAngle = -90 + (easedProgress * weeklyTarget / 100) * 180;

            weeklySpeedometer.style.setProperty("--weekly-needle-angle", `${needleAngle}deg`);
            weeklySpeedometer.setAttribute("aria-label", `Weekly goals: ${percentage} percent complete`);
            weeklyProgressValue.textContent = `${percentage}%`;

            if (progress < 1) {
                requestAnimationFrame(animateWeeklyProgress);
            }
        }

        requestAnimationFrame(animateWeeklyProgress);
    }

    const buttons = document.querySelectorAll(".connect-btn");

    // Simulated progress data
    const progressData = {
        classroom: 78,
        moodle: 64,
        nptel: 51,
        coursera: 89
    };

    buttons.forEach(btn => {
        btn.addEventListener("click", function () {
            if (this.classList.contains("connected") || this.classList.contains("connecting")) {
                return;
            }

            const platform = this.dataset.platform;
            const statusEl = document.getElementById(`status-${platform}`);
            const progressEl = document.getElementById(`progress-${platform}`);

            // Start connecting
            this.textContent = "Connecting...";
            this.classList.add("connecting");

            // Simulate API delay (1.5 seconds)
            setTimeout(() => {
                this.textContent = "Connected";
                this.classList.remove("connecting");
                this.classList.add("connected");

                statusEl.textContent = "Connected";
                statusEl.classList.add("connected");

                // Show progress bar
                progressEl.style.display = "flex";

            }, 1500);
        });
    });

});