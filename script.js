// --- Core Logic for Moon Phase Name ---
function getMoonPhaseName(fraction, angle) {
    const waxing = angle < 180;
    if (fraction < 0.02) return "New Moon"; 
    if (fraction > 0.98) return "Full Moon"; 
    if (fraction > 0.23 && fraction < 0.27 && waxing) return "First Quarter";
    if (fraction > 0.73 && fraction < 0.77 && !waxing) return "Last Quarter";
    if (fraction < 0.5) { 
        return waxing ? "Waxing Crescent" : "Waning Crescent";
    } else {
        return waxing ? "Waxing Gibbous" : "Waning Gibbous";
    }
}

// --- Phase Data Calculation ---
function getPhaseData(date) {
    const calculationDate = new Date(date);
    // Set to Noon IST (UTC+5:30) to represent the day consistently
    calculationDate.setHours(12, 0, 0, 0); 
    
    // Check if SunCalc is loaded
    if (typeof SunCalc === 'undefined') {
        console.error("SunCalc library is not loaded.");
        return { phaseName: "Error", fraction: 0, phaseAngle: 0 };
    }

    const moonData = SunCalc.getMoonIllumination(calculationDate);
    const fraction = moonData.fraction;
    const phaseAngle = moonData.phase * 360;

    const phaseName = getMoonPhaseName(fraction, phaseAngle);
    
    return { phaseName, fraction, phaseAngle };
}

// --- Moon Visual Renderer Function (The core visual logic) ---

function applyMoonVisuals(prefix, phaseName, fraction, angle) {
    const shadowElement = document.getElementById(`${prefix}-shadow`);
    const moonElement = document.getElementById(`${prefix}-moon`);
    
    if (!shadowElement || !moonElement) {
        // Elements not found (can happen if called before DOM creation)
        return; 
    }

    const isWaxing = angle < 180;

    // Reset styles
    shadowElement.style.clipPath = 'none';
    shadowElement.style.backgroundColor = '#111';
    moonElement.style.backgroundColor = '#FFF8DC';

    // Handle New and Full Moon
    if (phaseName === "New Moon" || phaseName === "Full Moon") {
        shadowElement.style.backgroundColor = 'transparent';
        moonElement.style.backgroundColor = (phaseName === "Full Moon") ? '#FFF8DC' : '#111';
        return; 
    }

    // Dynamic Shadow Logic 
    if (isWaxing) {
        if (fraction < 0.5) {
            // Waxing Crescent: Shadow on left side
            const xOffset = 50 + (50 * (1 - (fraction * 2))); 
            shadowElement.style.clipPath = `circle(49.5% at ${xOffset}% 50%)`;
        } else {
            // Waxing Gibbous: Small shadow on left side
            const xOffset = 50 - (50 * ((fraction - 0.5) * 2)); 
            shadowElement.style.clipPath = `circle(49.5% at ${xOffset}% 50%)`;
        }
    } else {
        if (fraction < 0.5) {
            // Waning Crescent: Shadow on right side
            const xOffset = 50 - (50 * (1 - (fraction * 2)));
            shadowElement.style.clipPath = `circle(49.5% at ${xOffset}% 50%)`;
        } else {
            // Waning Gibbous: Small shadow on right side
            const xOffset = 50 + (50 * ((1 - fraction) * 2));
            shadowElement.style.clipPath = `circle(49.5% at ${xOffset}% 50%)`;
        }
    }
}

// --- Today's Card Display ---

function displayTodayPhase() {
    const today = new Date();
    const data = getPhaseData(today);
    
    // Update text
    document.getElementById(`today-date`).textContent = today.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    document.getElementById(`day-0-phase-name`).textContent = data.phaseName;

    // Update visuals (using 'day-0' prefix)
    applyMoonVisuals('day-0', data.phaseName, data.fraction, data.phaseAngle);
}

// --- Forecast Generation ---

function generateForecastCards() {
    const container = document.getElementById('moon-phase-container');
    // Prevents regeneration on subsequent clicks
    if (container.children.length > 0) return; 

    // Start loop from Day 1 (tomorrow) and run 6 times
    for (let i = 1; i <= 6; i++) {
        const currentDate = new Date();
        currentDate.setDate(currentDate.getDate() + i);
        const data = getPhaseData(currentDate);
        const prefix = `day-${i}`; 

        // Create the card element for D+1 to D+6
        const card = document.createElement('div');
        card.className = 'phase-card';
        
        const dayText = currentDate.toLocaleDateString('en-US', { weekday: 'long' });
        const dateText = currentDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

        card.innerHTML = `
            <h2>${dayText}</h2>
            <p class="date-text">${dateText}</p>
            <div class="moon-container">
                <div class="moon" id="${prefix}-moon">
                    <div class="shadow" id="${prefix}-shadow"></div>
                </div>
            </div>
            <p class="phase-name" id="${prefix}-phase-name">${data.phaseName}</p>
        `;
        container.appendChild(card);
        
        // Update visuals (must be called AFTER the card is added to the DOM)
        applyMoonVisuals(prefix, data.phaseName, data.fraction, data.phaseAngle);
    }
}

// --- Toggle Function ---

window.toggleForecast = function() {
    const forecastContainer = document.getElementById('moon-phase-container');
    const toggleButton = document.getElementById('toggle-button');
    
    // Generate cards on the first click
    generateForecastCards(); 
    forecastContainer.classList.toggle('hidden');
    
    if (forecastContainer.classList.contains('hidden')) {
        toggleButton.textContent = 'Show 7-Day Forecast';
    } else {
        toggleButton.textContent = 'Hide 7-Day Forecast';
    }
}

// --- Custom Date Functionality ---

window.checkCustomDatePhase = function() {
    const dateInput = document.getElementById('date-input');
    const customCard = document.getElementById('custom-date-card');
    const dateString = dateInput.value;
    const prefix = 'custom'; 

    if (!dateString) {
        customCard.classList.add('hidden');
        return;
    }

    // Convert date string to Date object
    const selectedDate = new Date(dateString);
    const data = getPhaseData(selectedDate);
    
    // 1. Update text content
    const dayName = selectedDate.toLocaleDateString('en-US', { weekday: 'long' });
    const dateText = selectedDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

    document.getElementById('custom-card-day-name').textContent = dayName;
    document.getElementById('custom-date-text').textContent = dateText;
    document.getElementById('custom-phase-name').textContent = data.phaseName;

    // 2. Update visuals 
    applyMoonVisuals(prefix, data.phaseName, data.fraction, data.phaseAngle);

    // 3. Show the result card
    customCard.classList.remove('hidden');
}


// --- Execution ---

document.addEventListener('DOMContentLoaded', displayTodayPhase);