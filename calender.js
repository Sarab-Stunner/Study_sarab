document.addEventListener("DOMContentLoaded", () => {

    const calendarGrid   = document.getElementById("calendar-grid");
    const calendarTitle  = document.getElementById("calendar-title");
    const upcomingList   = document.getElementById("upcoming-list");
    const prevBtn        = document.getElementById("prev-month");
    const nextBtn        = document.getElementById("next-month");
    const todayBtn       = document.getElementById("today-btn");

    let currentDate = new Date();   // Real current date

    // Sample events (you can later load from localStorage or backend)
    const events = [
        { date: "2026-08-19", title: "Focus review", type: "blue" },
        { date: "2026-08-20", title: "Study session", type: "green" },
        { date: "2026-08-22", title: "Skill practice", type: "violet" },
        { date: "2026-08-25", title: "Weekly review", type: "orange" },
        { date: "2026-08-28", title: "DSA Practice", type: "blue" },
        { date: "2026-09-02", title: "Study session", type: "green" },
        { date: "2026-09-05", title: "Project work", type: "violet" }
    ];

    function formatDate(year, month, day) {
        const m = String(month + 1).padStart(2, "0");
        const d = String(day).padStart(2, "0");
        return `${year}-${m}-${d}`;
    }

    function renderCalendar(date) {
        const year  = date.getFullYear();
        const month = date.getMonth();

        // Set title
        const monthNames = [
            "January", "February", "March", "April", "May", "June",
            "July", "August", "September", "October", "November", "December"
        ];
        calendarTitle.textContent = `${monthNames[month]} ${year}`;

        // First day of the month
        const firstDay = new Date(year, month, 1);
        const startingDay = firstDay.getDay(); // 0 = Sunday

        // Last day of the month
        const lastDay = new Date(year, month + 1, 0);
        const totalDays = lastDay.getDate();

        // Previous month days
        const prevMonthLastDay = new Date(year, month, 0).getDate();

        calendarGrid.innerHTML = "";

        // Days from previous month
        for (let i = startingDay - 1; i >= 0; i--) {
            const day = prevMonthLastDay - i;
            const cell = document.createElement("div");
            cell.className = "calendar-day muted";
            cell.innerHTML = `<span>${day}</span>`;
            calendarGrid.appendChild(cell);
        }

        // Current month days
        const today = new Date();
        for (let day = 1; day <= totalDays; day++) {
            const cell = document.createElement("div");
            cell.className = "calendar-day";

            const fullDate = formatDate(year, month, day);

            // Highlight today
            if (day === today.getDate() &&
                month === today.getMonth() &&
                year === today.getFullYear()) {
                cell.classList.add("today");
            }

            let html = `<span>${day}</span>`;

            // Add events for this day
            const dayEvents = events.filter(e => e.date === fullDate);
            dayEvents.forEach(event => {
                html += `<small class="event ${event.type}-event">${event.title}</small>`;
            });

            cell.innerHTML = html;
            calendarGrid.appendChild(cell);
        }

        // Next month days to fill the grid
        const totalCells = calendarGrid.children.length;
        const remaining = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);

        for (let i = 1; i <= remaining; i++) {
            const cell = document.createElement("div");
            cell.className = "calendar-day muted";
            cell.innerHTML = `<span>${i}</span>`;
            calendarGrid.appendChild(cell);
        }

        renderUpcoming(date);
    }

    function renderUpcoming(date) {
        const year  = date.getFullYear();
        const month = date.getMonth();

        // Get upcoming events from today onwards
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const upcoming = events
            .filter(e => {
                const eventDate = new Date(e.date);
                return eventDate >= today;
            })
            .sort((a, b) => new Date(a.date) - new Date(b.date))
            .slice(0, 4);

        upcomingList.innerHTML = "";

        if (upcoming.length === 0) {
            upcomingList.innerHTML = `<p style="color:#9aa5b5;font-size:13px;">No upcoming events</p>`;
            return;
        }

        upcoming.forEach(event => {
            const eventDate = new Date(event.date);
            const day = eventDate.getDate();
            const monthShort = eventDate.toLocaleString("default", { month: "short" });

            const item = document.createElement("div");
            item.className = "upcoming-item";
            item.innerHTML = `
                <span class="date-badge ${event.type}-badge">
                    ${day}<span>${monthShort}</span>
                </span>
                <div>
                    <strong>${event.title}</strong>
                    <p>${eventDate.toLocaleDateString("en-IN", { weekday: "long" })}</p>
                </div>
            `;
            upcomingList.appendChild(item);
        });
    }

    // Navigation
    prevBtn.addEventListener("click", () => {
        currentDate.setMonth(currentDate.getMonth() - 1);
        renderCalendar(currentDate);
    });

    nextBtn.addEventListener("click", () => {
        currentDate.setMonth(currentDate.getMonth() + 1);
        renderCalendar(currentDate);
    });

    todayBtn.addEventListener("click", () => {
        currentDate = new Date();
        renderCalendar(currentDate);
    });

    // Initial render
    renderCalendar(currentDate);
});