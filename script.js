
const form = document.getElementById("form");
const cityInput = document.getElementById("city");
const status = document.getElementById("status");
const currentWeather = document.getElementById("currentWeather");
const forecast = document.getElementById("forecast");
const forecastTitle = document.getElementById("forecastTitle");
const searchBtn = document.getElementById("searchBtn");

// Weather code descriptions
const weatherCodes = {
    0: "Clear Sky",
    1: "Mainly Clear",
    2: "Partly Cloudy",
    3: "Cloudy",
    45: "Foggy",
    48: "Rime Fog",
    51: "Light Drizzle",
    53: "Moderate Drizzle",
    55: "Heavy Drizzle",
    61: "Slight Rain",
    63: "Moderate Rain",
    65: "Heavy Rain",
    71: "Slight Snow",
    73: "Moderate Snow",
    75: "Heavy Snow",
    80: "Rain Showers",
    81: "Moderate Showers",
    82: "Heavy Showers",
    95: "Thunderstorm",
    96: "Thunderstorm with Hail",
    99: "Heavy Thunderstorm"
};

// Find city
async function findCity(name) {

    const url =
        "https://geocoding-api.open-meteo.com/v1/search?count=1&name=" +
        encodeURIComponent(name);

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Search service is not responding.");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found. Try another city.");
    }

    const city = data.results[0];

    return {
        name: city.name,
        country: city.country,
        lat: city.latitude,
        lon: city.longitude
    };
}

// Get weather data
async function getWeather(lat, lon) {

    const url =
        "https://api.open-meteo.com/v1/forecast?latitude=" +
        lat +
        "&longitude=" +
        lon +
        "&current=temperature_2m,weather_code" +
        "&daily=temperature_2m_max,temperature_2m_min" +
        "&forecast_days=5&timezone=auto";

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Could not load weather data.");
    }

    return await response.json();
}

// Display weather
function displayWeather(city, data) {

    currentWeather.textContent = "";

    const heading = document.createElement("h2");
    heading.textContent = city.name + ", " + city.country;

    const temperature = document.createElement("p");
    temperature.className = "temperature";
    temperature.textContent =
        data.current.temperature_2m + " °C";

    const condition = document.createElement("p");
    condition.textContent =
        weatherCodes[data.current.weather_code] || "Unknown";

    currentWeather.append(heading, temperature, condition);

    // Five-day forecast
    forecast.textContent = "";
    forecastTitle.textContent = "5-Day Weather Forecast";

    for (let i = 0; i < 5; i++) {

        const card = document.createElement("div");
        card.className = "forecast-card";

        const date = document.createElement("h3");
        date.textContent = new Date(
            data.daily.time[i] + "T12:00:00"
        ).toLocaleDateString("en-IN", {
            weekday: "short",
            day: "numeric"
        });

        const max = document.createElement("p");
        max.textContent =
            "Max: " + data.daily.temperature_2m_max[i] + " °C";

        const min = document.createElement("p");
        min.textContent =
            "Min: " + data.daily.temperature_2m_min[i] + " °C";

        card.append(date, max, min);
        forecast.appendChild(card);
    }
}

// Search form
form.addEventListener("submit", async function(event) {

    event.preventDefault();

    const cityName = cityInput.value.trim();

    if (!cityName) {
        status.textContent = "Please enter a city name.";
        return;
    }

    searchBtn.disabled = true;
    status.textContent = "Loading weather...";
    currentWeather.textContent = "";
    forecast.textContent = "";
    forecastTitle.textContent = "";

    try {

        const city = await findCity(cityName);

        const data = await getWeather(city.lat, city.lon);

        displayWeather(city, data);

        status.textContent = "Weather updated successfully!";

        localStorage.setItem("lastCity", cityName);

    } catch (error) {

        status.textContent =
            error instanceof TypeError
                ? "Network problem. Check your internet connection."
                : error.message;

    } finally {

        searchBtn.disabled = false;

    }

});

// Load last searched city
const lastCity = localStorage.getItem("lastCity");

if (lastCity) {
    cityInput.value = lastCity;
}
