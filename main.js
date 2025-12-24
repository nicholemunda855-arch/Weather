const api = {
    key: '69080a7a19d0c07801e31d17a217f75f',
    base: 'https://api.openweathermap.org/data/2.5/',
};

// DOM Elements
const searchBox = document.querySelector('.search-box');
const searchBtn = document.querySelector('.search-btn');
const loadingState = document.getElementById('loadingState');
const errorMessage = document.getElementById('errorMessage');
const weatherContent = document.getElementById('weatherContent');
const weatherIcon = document.getElementById('weatherIcon');
const appWrap = document.querySelector('.app-wrap');
const recentSearches = document.getElementById('recentSearches');
const unitToggle = document.getElementById('unitToggle');
const forecastSection = document.getElementById('forecastSection');
const forecastContainer = document.getElementById('forecastContainer');
const localTimeEl = document.getElementById('localTime');
const heroEmpty = document.getElementById('heroEmpty');
const weatherCard = document.getElementById('weatherCard');

// State
let currentUnit = 'c'; // 'c' for Celsius, 'f' for Fahrenheit
let currentWeatherData = null;

// Initialize
loadRecentSearches();
displayRecentSearches();

// Event listeners
searchBox.addEventListener('keypress', (event) => {
    if (event.keyCode === 13) {
        handleSearch();
    }
});

searchBtn.addEventListener('click', () => handleSearch());

// Unit toggle
unitToggle.addEventListener('click', (e) => {
    const clickedUnit = e.target.closest('.unit');
    if (clickedUnit && clickedUnit.dataset.unit) {
        const newUnit = clickedUnit.dataset.unit;
        if (newUnit !== currentUnit) {
            currentUnit = newUnit;
            updateUnitToggle();
            if (currentWeatherData) {
                updateTemperatureDisplay(currentWeatherData);
                updateExtraInfo(currentWeatherData);
                updateHighLow(currentWeatherData);
                // Update forecast if it exists
                if (forecastSection.style.display !== 'none') {
                    updateForecastUnits();
                }
            }
        }
    }
});

function updateUnitToggle() {
    document.querySelectorAll('.unit').forEach(unit => {
        if (unit.dataset.unit === currentUnit) {
            unit.classList.add('active');
        } else {
            unit.classList.remove('active');
        }
    });
}

function handleSearch(queryOverride) {
    const query = (queryOverride ?? searchBox.value).trim();
    if (query) {
        addToRecentSearches(query);
        getResults(query);
    }
}

function getResults(query) {
    showLoading();
    
    Promise.all([
        fetch(`${api.base}weather?q=${query}&units=metric&APPID=${api.key}`),
        fetch(`${api.base}forecast?q=${query}&units=metric&APPID=${api.key}`)
    ])
        .then(([weatherRes, forecastRes]) => {
            if (!weatherRes.ok) {
                throw new Error('City not found');
            }
            return Promise.all([weatherRes.json(), forecastRes.json()]);
        })
        .then(([weather, forecast]) => {
            currentWeatherData = weather;
            displayResults(weather, forecast);
        })
        .catch(handleError);
}

function showLoading() {
    appWrap.classList.add('has-results');
    appWrap.classList.remove('default-state');
    heroEmpty.style.display = 'none';
    weatherCard.style.display = 'block';
    loadingState.style.display = 'flex';
    errorMessage.style.display = 'none';
    weatherContent.style.display = 'none';
    forecastSection.style.display = 'none';
}

function hideLoading() {
    loadingState.style.display = 'none';
    weatherContent.style.display = 'flex';
}

function handleError(error) {
    loadingState.style.display = 'none';
    errorMessage.style.display = 'flex';
    weatherContent.style.display = 'none';
    forecastSection.style.display = 'none';
    weatherCard.style.display = 'block';
    appWrap.classList.add('has-results');
    appWrap.classList.remove('default-state');
    console.error('Error:', error);
}

function displayResults(weather, forecast) {
    hideLoading();
    errorMessage.style.display = 'none';
    currentWeatherData = weather;
    appWrap.classList.add('has-results');
    appWrap.classList.remove('default-state');
    heroEmpty.style.display = 'none';
    weatherCard.style.display = 'block';
    
    // Update city and date
    let city = document.querySelector('.location .city');
    city.innerText = `${weather.name}, ${weather.sys.country}`;

    let now = new Date();
    let date = document.querySelector('.location .date');
    date.innerText = dateBuilder(now);

    // Update local time
    updateLocalTime(weather.timezone);

    // Update temperature
    updateTemperatureDisplay(weather);

    // Update weather condition
    let weather_el = document.querySelector('.current .weather');
    weather_el.innerText = weather.weather[0].main;

    // Update weather icon
    const iconCode = weather.weather[0].icon;
    weatherIcon.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
    weatherIcon.alt = weather.weather[0].description;
    weatherIcon.style.display = 'block';

    // Update extra info
    updateExtraInfo(weather);

    // Update high-low
    updateHighLow(weather);

    // Update dynamic background
    updateBackground(weather);

    // Display forecast
    displayForecast(forecast);
}

function updateTemperatureDisplay(weather) {
    let temp = document.querySelector('.current .temp');
    const tempValue = currentUnit === 'c' 
        ? Math.round(weather.main.temp)
        : Math.round((weather.main.temp * 9/5) + 32);
    const unitSymbol = currentUnit === 'c' ? '°C' : '°F';
    temp.innerHTML = `${tempValue}<span>${unitSymbol}</span>`;
}

function updateExtraInfo(weather) {
    const feelsLike = document.getElementById('feelsLike');
    const feelsLikeValue = currentUnit === 'c'
        ? Math.round(weather.main.feels_like)
        : Math.round((weather.main.feels_like * 9/5) + 32);
    const unitSymbol = currentUnit === 'c' ? '°C' : '°F';
    feelsLike.textContent = `${feelsLikeValue}${unitSymbol}`;

    const humidity = document.getElementById('humidity');
    humidity.textContent = `${weather.main.humidity}%`;

    const windSpeed = document.getElementById('windSpeed');
    windSpeed.textContent = `${weather.wind.speed} m/s`;
}

function updateHighLow(weather) {
    let highLow = document.querySelector('.current .high-low');
    const minTemp = currentUnit === 'c'
        ? Math.round(weather.main.temp_min)
        : Math.round((weather.main.temp_min * 9/5) + 32);
    const maxTemp = currentUnit === 'c'
        ? Math.round(weather.main.temp_max)
        : Math.round((weather.main.temp_max * 9/5) + 32);
    const unitSymbol = currentUnit === 'c' ? '°C' : '°F';
    highLow.innerHTML = `${minTemp}${unitSymbol} / ${maxTemp}${unitSymbol}`;
}

function updateLocalTime(timezoneOffset) {
    // timezoneOffset is in seconds from UTC
    // Calculate local time: UTC + offset
    const updateTime = () => {
        const now = new Date();
        // Get UTC time in milliseconds
        const utcMs = Date.UTC(
            now.getUTCFullYear(),
            now.getUTCMonth(),
            now.getUTCDate(),
            now.getUTCHours(),
            now.getUTCMinutes(),
            now.getUTCSeconds()
        );
        // Add timezone offset (convert seconds to milliseconds)
        const localMs = utcMs + (timezoneOffset * 1000);
        const localDate = new Date(localMs);
        
        const hours = String(localDate.getUTCHours()).padStart(2, '0');
        const minutes = String(localDate.getUTCMinutes()).padStart(2, '0');
        localTimeEl.textContent = `Local Time: ${hours}:${minutes}`;
    };
    
    updateTime();
    
    // Clear any existing interval
    if (window.timeUpdateInterval) {
        clearInterval(window.timeUpdateInterval);
    }
    
    // Update time every minute
    window.timeUpdateInterval = setInterval(updateTime, 60000);
}

let currentForecastData = null;

function displayForecast(forecast) {
    currentForecastData = forecast;
    updateForecastDisplay();
    forecastSection.style.display = 'block';
}

function updateForecastDisplay() {
    if (!currentForecastData) return;
    
    forecastContainer.innerHTML = '';
    
    // Get next 5 forecast items (every 8 hours, so roughly 1-2 per day)
    const forecastItems = currentForecastData.list.slice(0, 5);
    
    forecastItems.forEach((item, index) => {
        const forecastItem = document.createElement('div');
        forecastItem.className = 'forecast-item';
        
        const date = new Date(item.dt * 1000);
        const dayName = index === 0 ? 'Today' : date.toLocaleDateString('en-US', { weekday: 'short' });
        const time = date.toLocaleTimeString('en-US', { hour: 'numeric', hour12: true });
        
        const tempValue = currentUnit === 'c'
            ? Math.round(item.main.temp)
            : Math.round((item.main.temp * 9/5) + 32);
        const unitSymbol = currentUnit === 'c' ? '°C' : '°F';
        
        forecastItem.innerHTML = `
            <div class="forecast-day">${dayName}</div>
            <div class="forecast-time">${time}</div>
            <img class="forecast-icon" src="https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png" alt="${item.weather[0].description}">
            <div class="forecast-temp">${tempValue}${unitSymbol}</div>
        `;
        
        forecastContainer.appendChild(forecastItem);
    });
}

function updateForecastUnits() {
    if (currentForecastData) {
        updateForecastDisplay();
    }
}

function updateBackground(weather) {
    appWrap.classList.remove('clear', 'clouds', 'rain', 'night');
    
    const condition = weather.weather[0].main.toLowerCase();
    const currentHour = new Date().getHours();
    const isNight = currentHour < 6 || currentHour > 20;
    
    if (isNight) {
        appWrap.classList.add('night');
    } else if (condition.includes('clear')) {
        appWrap.classList.add('clear');
    } else if (condition.includes('cloud')) {
        appWrap.classList.add('clouds');
    } else if (condition.includes('rain') || condition.includes('drizzle') || condition.includes('thunderstorm')) {
        appWrap.classList.add('rain');
    } else {
        appWrap.classList.add('clouds');
    }
}

// Recent Searches Functions
function loadRecentSearches() {
    const stored = localStorage.getItem('weatherRecentSearches');
    return stored ? JSON.parse(stored) : [];
}

function saveRecentSearches(searches) {
    localStorage.setItem('weatherRecentSearches', JSON.stringify(searches));
}

function addToRecentSearches(city) {
    let searches = loadRecentSearches();
    
    // Remove if already exists
    searches = searches.filter(s => s.toLowerCase() !== city.toLowerCase());
    
    // Add to beginning
    searches.unshift(city);
    
    // Keep only last 5
    searches = searches.slice(0, 5);
    
    saveRecentSearches(searches);
    displayRecentSearches();
}

function displayRecentSearches() {
    const searches = loadRecentSearches();
    recentSearches.innerHTML = '';
    
    if (searches.length === 0) {
        recentSearches.style.display = 'none';
        return;
    }
    recentSearches.style.display = 'flex';
    
    searches.forEach(city => {
        const chip = document.createElement('div');
        chip.className = 'recent-chip';
        
        const chipName = document.createElement('span');
        chipName.className = 'recent-chip-name';
        chipName.textContent = city;
        chipName.addEventListener('click', (e) => {
            e.stopPropagation();
            searchBox.value = city;
            handleSearch(city);
        });
        
        const removeBtn = document.createElement('span');
        removeBtn.className = 'recent-chip-remove';
        removeBtn.textContent = '✕';
        removeBtn.setAttribute('aria-label', `Remove ${city}`);
        removeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            removeFromRecentSearches(city);
        });
        
        chip.addEventListener('click', () => {
            searchBox.value = city;
            handleSearch(city);
        });
        
        chip.appendChild(chipName);
        chip.appendChild(removeBtn);
        recentSearches.appendChild(chip);
    });
}

function removeFromRecentSearches(city) {
    let searches = loadRecentSearches();
    searches = searches.filter(s => s.toLowerCase() !== city.toLowerCase());
    saveRecentSearches(searches);
    displayRecentSearches();
}

function dateBuilder(d) {
    let months = [
        'January',
        'February',
        'March',
        'April',
        'May',
        'June',
        'July',
        'August',
        'September',
        'October',
        'November',
        'December',
    ];
    let days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    let day = days[d.getDay()];
    let date = d.getDate();
    let month = months[d.getMonth()];
    let year = d.getFullYear();

    return `${day} ${date} ${month} ${year}`;
}
