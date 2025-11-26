const express = require('express');
const axios = require('axios');

const app = express();
const config = require('./config.json');
const weatherCodes = require('./weatherCodes.json');
const emojiCodes = require('./emojiCodes.json');

app.set('view engine', 'ejs');
app.use(express.static("public"));

app.get('/', async (req, res) => {
    let weather = await fetchCurrentData();
	let forecast = await fetchWeekForecast();
    let temps = weather.hourly.temperature_2m;
    temps.sort((a, b) => a - b);

	let dailyForecast = [];
	
	
	for(let index in forecast.daily.time) { 
		const todayDay = new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(new Date(forecast.daily.time[index]));

		dailyForecast.push({
			dayName: todayDay,
			icon: emojiCodes[forecast.daily.weather_code[index]],
			minTemp: Math.round(forecast.daily.temperature_2m_min[index]),
			maxTemp: Math.round(forecast.daily.temperature_2m_max[index])
		})
	}

    const now = new Date();

    const today = new Intl.DateTimeFormat("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    }).format(now);

    let currentWeather = {
        currentTemp: Math.round(weather.current.temperature_2m),
        apparentTemp: Math.round(weather.current.apparent_temperature),
        precipitationProb: Math.round(weather.daily.precipitation_probability_mean[0]),
        minTemp: Math.round(temps[0]),
        maxTemp: Math.round(temps[temps.length-1]),
        weatherStatus: weatherCodes['' + weather.current.weather_code]
    }

    res.render('index', {
		apiKey: config.apiKey,
        date: today,
        currentWeather: currentWeather,
		dailyForecast: dailyForecast
    });

});

app.listen(config.port, () => {
  console.log(`Example app listening on port ${config.port}`);
});


async function fetchCurrentData() {
    let longitude = -8.4706;
    let latitude = 51.898;
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=precipitation_probability_mean&hourly=temperature_2m&current=temperature_2m,apparent_temperature,weather_code&timezone=auto&forecast_days=1`;
    let weatherData;
    try {
        const response = await axios.get(url);
        weatherData = response.data;
    } catch (error) { 
        console.log(error);
    }
    return weatherData;
}

async function fetchWeekForecast() {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=51.898&longitude=-8.4706&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto`
    let weatherData;
    try {
        const response = await axios.get(url);
        weatherData = response.data;
    } catch (error) { 
        console.log(error);
    }
    return weatherData;
}
