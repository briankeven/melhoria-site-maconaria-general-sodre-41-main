const API_URL = 'api.php';
const monthNames = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

let currentDate = new Date();
let eventsData = [];

document.addEventListener('DOMContentLoaded', async () => {
    await fetchEvents();
    renderCalendar();
    
    document.getElementById('prevMonth').addEventListener('click', () => changeMonth(-1));
    document.getElementById('nextMonth').addEventListener('click', () => changeMonth(1));
});

async function fetchEvents() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('Erro ao carregar eventos');
        eventsData = await response.json();
    } catch (error) {
        console.error('Erro:', error);
        // Fallback empty array or show alert
        eventsData = [];
    }
}

function changeMonth(delta) {
    currentDate.setMonth(currentDate.getMonth() + delta);
    renderCalendar();
}

function renderCalendar() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    document.getElementById('currentMonthYear').textContent = `${monthNames[month]} ${year}`;

    const calendarValidation = getCalendarDays(year, month);
    const dayContainer = document.getElementById('calendarDays');
    dayContainer.innerHTML = '';

    // Create empty slots for days before the 1st
    for (let i = 0; i < calendarValidation.firstDayIndex; i++) {
        const emptyCell = document.createElement('div');
        emptyCell.classList.add('day-cell', 'empty');
        dayContainer.appendChild(emptyCell);
    }

    // Create day cells
    const today = new Date();
    
    for (let day = 1; day <= calendarValidation.daysInMonth; day++) {
        const cell = document.createElement('div');
        cell.classList.add('day-cell');
        
        // Highlight today
        if (day === today.getDate() && month === today.getMonth() && year === today.getFullYear()) {
            cell.classList.add('today');
        }

        const dayNumber = document.createElement('span');
        dayNumber.classList.add('day-number');
        dayNumber.textContent = day;
        cell.appendChild(dayNumber);

        // Filter events for this day
        const dayEvents = eventsData.filter(event => {
            return parseInt(event.dia) === day && 
                   parseInt(event.mes) === (month + 1) && 
                   parseInt(event.ano) === year;
        });

        // Sort events? They come from API, maybe sort by ID or insert order if not specified.
        // User requested: "caso tenha um evento no dia 2 e no dia 4 e o usuário adiciona no 'inserir' um evento no dia 3, esse evento tem que ficar ordenado corretamente"
        // This sorting happens naturally because we iterate day by day.
        // If there are multiple events ON THE SAME DAY, we can sort them if needed. 
        // Let's assume input order or just display them.

        dayEvents.forEach(event => {
            const eventDiv = document.createElement('div');
            eventDiv.classList.add('event-item');
            eventDiv.textContent = event.descricao;
            eventDiv.title = event.descricao; // Tooltip
            cell.appendChild(eventDiv);
        });

        dayContainer.appendChild(cell);
    }
}

function getCalendarDays(year, month) {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDayIndex = new Date(year, month, 1).getDay(); // 0 = Sunday
    
    return {
        daysInMonth,
        firstDayIndex
    };
}
