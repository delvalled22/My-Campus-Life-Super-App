const MMI_LOCATION = {
    latitude: 32.6247,
    longitude: -87.3185,
    timezone: "America/Chicago"
};

document.addEventListener("DOMContentLoaded", () => {
    if (document.body.dataset.page === "sunrise") {
        loadSunriseAndWeather();
    }
});

// This page loads both solar information and weather information when the page opens.
async function loadSunriseAndWeather() {
    await Promise.all([
        loadSunriseData(),
        loadWeatherData()
    ]);
}

// Sunrise-sunset.org does not support direct browser CORS, so this request is proxied.
async function loadSunriseData() {
    const today = new Date();
    const dateString = formatDateForApi(today);
    const sunriseUrl = `https://api.sunrise-sunset.org/json?lat=${MMI_LOCATION.latitude}&lng=${MMI_LOCATION.longitude}&date=${dateString}&formatted=0&tzid=${encodeURIComponent(MMI_LOCATION.timezone)}`;
    const proxiedUrl = `https://corsproxy.io/?url=${encodeURIComponent(sunriseUrl)}`;

    try {
        const response = await fetch(proxiedUrl);
        const data = await response.json();

        if (data.status !== "OK") {
            throw new Error("Sunrise API did not return OK status.");
        }

        const results = data.results;

        document.getElementById("solar-date-text").textContent = `Showing solar information for ${formatLongDate(today)}.`;
        document.getElementById("sunrise-time").textContent = formatClockTime(results.sunrise);
        document.getElementById("sunset-time").textContent = formatClockTime(results.sunset);
        document.getElementById("solar-noon-time").textContent = formatClockTime(results.solar_noon);
        document.getElementById("day-length").textContent = formatDuration(results.day_length);
        document.getElementById("civil-begin-time").textContent = formatClockTime(results.civil_twilight_begin);
        document.getElementById("civil-end-time").textContent = formatClockTime(results.civil_twilight_end);
    } catch (error) {
        console.error("Unable to load sunrise data:", error);
        document.getElementById("solar-date-text").textContent = "Solar data could not be loaded right now.";
    }
}

// This uses the exact WeatherAPI endpoint requested by the user.
async function loadWeatherData() {
    const weatherUrl = "https://api.weatherapi.com/v1/current.json?key=d4a0413ed9fa47ada3b200730261904&q=64068&aqi=no";
    const proxiedUrl = `https://corsproxy.io/?url=${encodeURIComponent(weatherUrl)}`;

    try {
        const response = await fetch(proxiedUrl);
        const data = await response.json();

        document.getElementById("weather-status").textContent = `Showing weather data for ${data.location.name}, ${data.location.region}.`;
        document.getElementById("weather-condition").textContent = data.current.condition.text;
        document.getElementById("weather-temp").textContent = `${data.current.temp_f} F`;
        document.getElementById("weather-feels-like").textContent = `${data.current.feelslike_f} F`;
        document.getElementById("weather-wind-chill").textContent = `${data.current.windchill_f} F`;
    } catch (error) {
        console.error("Unable to load weather data:", error);
        document.getElementById("weather-status").textContent = "Weather data could not be loaded right now.";
    }
}

function formatDateForApi(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function formatLongDate(date) {
    return new Intl.DateTimeFormat("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric"
    }).format(date);
}

function formatClockTime(dateTimeString) {
    return new Intl.DateTimeFormat("en-US", {
        hour: "numeric",
        minute: "2-digit",
        timeZone: MMI_LOCATION.timezone
    }).format(new Date(dateTimeString));
}

function formatDuration(totalSeconds) {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
}
