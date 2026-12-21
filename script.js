const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

const form = document.getElementById('search-form');
const cityInput = document.getElementById('city-input');
const searchButton = document.getElementById('search-button');
const statusElement = document.getElementById('status');
const weatherContent = document.getElementById('weather-content');

// Open-Meteo weather interpretation codes (WMO).
const weatherCodes = {
  0: ['Clear sky', '☀️'],
  1: ['Mainly clear', '🌤️'], 2: ['Partly cloudy', '⛅'], 3: ['Overcast', '☁️'],
  45: ['Fog', '🌫️'], 48: ['Depositing rime fog', '🌫️'],
  51: ['Light drizzle', '🌦️'], 53: ['Moderate drizzle', '🌦️'], 55: ['Dense drizzle', '🌧️'],
  56: ['Freezing drizzle', '🌧️'], 57: ['Heavy freezing drizzle', '🌧️'],
  61: ['Slight rain', '🌦️'], 63: ['Moderate rain', '🌧️'], 65: ['Heavy rain', '🌧️'],
  66: ['Freezing rain', '🌧️'], 67: ['Heavy freezing rain', '🌧️'],
  71: ['Slight snow', '🌨️'], 73: ['Moderate snow', '❄️'], 75: ['Heavy snow', '❄️'],
  77: ['Snow grains', '🌨️'], 80: ['Rain showers', '🌦️'], 81: ['Moderate showers', '🌧️'],
  82: ['Violent showers', '⛈️'], 85: ['Snow showers', '🌨️'], 86: ['Heavy snow showers', '❄️'],
  95: ['Thunderstorm', '⛈️'], 96: ['Thunderstorm with hail', '⛈️'], 99: ['Thunderstorm with heavy hail', '⛈️']
};

function getWeatherInfo(code) {
  return weatherCodes[code] || ['Unknown conditions', '🌡️'];
}

async function findCity(name) {
  const url = `${GEOCODING_URL}?name=${encodeURIComponent(name)}&count=1&language=en&format=json`;
  const response = await fetch(url);
  if (!response.ok) throw new Error('The city search service is not responding. Please try again.');
  const data = await response.json();
  if (!data.results || data.results.length === 0) throw new Error('City not found. Check the spelling and try another city.');
  const city = data.results[0];
  return { name: city.name, country: city.country || '', latitude: city.latitude, longitude: city.longitude, timezone: city.timezone };
}

async function getWeather(latitude, longitude) {
  const params = new URLSearchParams({
    latitude, longitude,
    current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min',
    forecast_days: '5', timezone: 'auto'
  });
  const response = await fetch(`${FORECAST_URL}?${params}`);
  if (!response.ok) throw new Error('Could not load the weather forecast. Please try again.');
  return response.json();
}

function setStatus(message, isError = false) {
  statusElement.textContent = message;
  statusElement.classList.toggle('error', isError);
}

function renderWeather(city, data) {
  const current = data.current;
  const [description, icon] = getWeatherInfo(current.weather_code);
  document.getElementById('location-name').textContent = `${city.name}${city.country ? `, ${city.country}` : ''}`;
  document.getElementById('local-date').textContent = new Date(current.time).toLocaleString(undefined, { weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: data.timezone });
  document.getElementById('current-icon').textContent = icon;
  document.getElementById('current-description').textContent = description;
  document.getElementById('current-temperature').textContent = `${Math.round(current.temperature_2m)}°`;
  document.getElementById('feels-like').textContent = `${Math.round(current.apparent_temperature)}°C`;
  document.getElementById('humidity').textContent = `${current.relative_humidity_2m}%`;
  document.getElementById('wind-speed').textContent = `${Math.round(current.wind_speed_10m)} km/h`;

  const forecastList = document.getElementById('forecast-list');
  forecastList.replaceChildren();
  data.daily.time.forEach((date, index) => {
    const [label, dayIcon] = getWeatherInfo(data.daily.weather_code[index]);
    const dateObject = new Date(`${date}T12:00:00`);
    const card = document.createElement('article');
    card.className = 'forecast-card';
    const day = document.createElement('div'); day.className = 'forecast-day';
    day.textContent = index === 0 ? 'Today' : dateObject.toLocaleDateString(undefined, { weekday: 'short' });
    const dateText = document.createElement('div'); dateText.className = 'forecast-date';
    dateText.textContent = dateObject.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    const iconElement = document.createElement('span'); iconElement.className = 'forecast-icon'; iconElement.setAttribute('aria-hidden', 'true'); iconElement.textContent = dayIcon;
    const descriptionElement = document.createElement('div'); descriptionElement.className = 'forecast-label'; descriptionElement.textContent = label;
    const temperatures = document.createElement('div'); temperatures.className = 'forecast-temps';
    const high = document.createElement('span'); high.textContent = `${Math.round(data.daily.temperature_2m_max[index])}°`;
    const low = document.createElement('span'); low.className = 'low'; low.textContent = `${Math.round(data.daily.temperature_2m_min[index])}°`;
    temperatures.append(high, low);
    card.append(day, dateText, iconElement, descriptionElement, temperatures);
    forecastList.append(card);
  });
  weatherContent.hidden = false;
}

async function searchWeather(cityName) {
  const name = cityName.trim();
  if (!name) {
    setStatus('Please type a city name before searching.', true);
    cityInput.focus();
    return;
  }
  if (name.length < 2) {
    setStatus('Please enter at least two characters.', true);
    return;
  }

  searchButton.disabled = true;
  searchButton.textContent = 'Loading…';
  setStatus(`Finding the latest weather for ${name}…`);
  try {
    const city = await findCity(name);
    const weather = await getWeather(city.latitude, city.longitude);
    renderWeather(city, weather);
    setStatus(`Weather updated for ${city.name}.`);
    localStorage.setItem('skycast-last-city', city.name);
  } catch (error) {
    setStatus(error instanceof TypeError ? 'Network problem. Check your internet connection and try again.' : error.message, true);
  } finally {
    searchButton.disabled = false;
    searchButton.innerHTML = 'Search <span aria-hidden="true">→</span>';
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  searchWeather(cityInput.value);
});

document.querySelectorAll('.city-chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    cityInput.value = chip.dataset.city;
    searchWeather(chip.dataset.city);
  });
});

// Restore the most recently searched city when the page is opened again.
const savedCity = localStorage.getItem('skycast-last-city');
if (savedCity) {
  cityInput.value = savedCity;
  searchWeather(savedCity);
}
