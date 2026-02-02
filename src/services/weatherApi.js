// Open-Meteo API - 무료, API 키 불필요
const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';

// WMO Weather Code를 아이콘과 설명으로 매핑
const weatherCodeMap = {
  0: { main: 'Clear', description: 'clear sky', icon: '01d' },
  1: { main: 'Clear', description: 'mainly clear', icon: '01d' },
  2: { main: 'Clouds', description: 'partly cloudy', icon: '02d' },
  3: { main: 'Clouds', description: 'overcast', icon: '04d' },
  45: { main: 'Fog', description: 'foggy', icon: '50d' },
  48: { main: 'Fog', description: 'depositing rime fog', icon: '50d' },
  51: { main: 'Drizzle', description: 'light drizzle', icon: '09d' },
  53: { main: 'Drizzle', description: 'moderate drizzle', icon: '09d' },
  55: { main: 'Drizzle', description: 'dense drizzle', icon: '09d' },
  61: { main: 'Rain', description: 'slight rain', icon: '10d' },
  63: { main: 'Rain', description: 'moderate rain', icon: '10d' },
  65: { main: 'Rain', description: 'heavy rain', icon: '10d' },
  66: { main: 'Rain', description: 'freezing rain', icon: '13d' },
  67: { main: 'Rain', description: 'heavy freezing rain', icon: '13d' },
  71: { main: 'Snow', description: 'slight snow', icon: '13d' },
  73: { main: 'Snow', description: 'moderate snow', icon: '13d' },
  75: { main: 'Snow', description: 'heavy snow', icon: '13d' },
  77: { main: 'Snow', description: 'snow grains', icon: '13d' },
  80: { main: 'Rain', description: 'slight rain showers', icon: '09d' },
  81: { main: 'Rain', description: 'moderate rain showers', icon: '09d' },
  82: { main: 'Rain', description: 'violent rain showers', icon: '09d' },
  85: { main: 'Snow', description: 'slight snow showers', icon: '13d' },
  86: { main: 'Snow', description: 'heavy snow showers', icon: '13d' },
  95: { main: 'Thunderstorm', description: 'thunderstorm', icon: '11d' },
  96: { main: 'Thunderstorm', description: 'thunderstorm with hail', icon: '11d' },
  99: { main: 'Thunderstorm', description: 'thunderstorm with heavy hail', icon: '11d' },
};

const getWeatherInfo = (code) => {
  return weatherCodeMap[code] || { main: 'Unknown', description: 'unknown', icon: '01d' };
};

// 도시 이름으로 좌표 검색
const getCoordinates = async (city) => {
  const response = await fetch(
    `${GEOCODING_URL}?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
  );

  if (!response.ok) {
    throw new Error('Failed to search for city');
  }

  const data = await response.json();

  if (!data.results || data.results.length === 0) {
    throw new Error('City not found. Please check the city name.');
  }

  return data.results[0];
};

export const getWeatherByCity = async (city) => {
  const location = await getCoordinates(city);

  const response = await fetch(
    `${WEATHER_URL}?latitude=${location.latitude}&longitude=${location.longitude}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,surface_pressure` +
    `&timezone=auto`
  );

  if (!response.ok) {
    throw new Error('Failed to fetch weather data');
  }

  const data = await response.json();
  const weatherInfo = getWeatherInfo(data.current.weather_code);

  // OpenWeatherMap 형식으로 변환
  return {
    name: location.name,
    sys: { country: location.country_code },
    dt: Math.floor(new Date(data.current.time).getTime() / 1000),
    main: {
      temp: data.current.temperature_2m,
      feels_like: data.current.apparent_temperature,
      humidity: data.current.relative_humidity_2m,
      pressure: Math.round(data.current.surface_pressure),
    },
    weather: [{
      main: weatherInfo.main,
      description: weatherInfo.description,
      icon: weatherInfo.icon,
    }],
    wind: {
      speed: (data.current.wind_speed_10m / 3.6).toFixed(1), // km/h to m/s
    },
  };
};

export const getForecastByCity = async (city) => {
  const location = await getCoordinates(city);

  const response = await fetch(
    `${WEATHER_URL}?latitude=${location.latitude}&longitude=${location.longitude}` +
    `&hourly=temperature_2m,relative_humidity_2m,weather_code` +
    `&daily=temperature_2m_max,temperature_2m_min,weather_code` +
    `&timezone=auto`
  );

  if (!response.ok) {
    throw new Error('Failed to fetch forecast data');
  }

  const data = await response.json();

  // OpenWeatherMap forecast 형식으로 변환 (3시간 간격 데이터)
  const list = data.hourly.time.slice(0, 40).map((time, index) => {
    const weatherInfo = getWeatherInfo(data.hourly.weather_code[index]);
    return {
      dt: Math.floor(new Date(time).getTime() / 1000),
      main: {
        temp: data.hourly.temperature_2m[index],
        humidity: data.hourly.relative_humidity_2m[index],
      },
      weather: [{
        main: weatherInfo.main,
        description: weatherInfo.description,
        icon: weatherInfo.icon,
      }],
    };
  });

  return {
    city: { name: location.name },
    list,
  };
};

export const getWeatherIcon = (iconCode) => {
  return `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
};

export const getActionRecommendations = (weather) => {
  const recommendations = [];
  const temp = weather.main.temp;
  const weatherMain = weather.weather[0].main.toLowerCase();
  const humidity = weather.main.humidity;
  const windSpeed = parseFloat(weather.wind.speed);

  // Temperature-based recommendations
  if (temp < 0) {
    recommendations.push({
      icon: '🧥',
      text: 'Wear heavy winter clothing and layers',
      category: 'clothing'
    });
    recommendations.push({
      icon: '⚠️',
      text: 'Be cautious of ice on roads and sidewalks',
      category: 'safety'
    });
  } else if (temp < 10) {
    recommendations.push({
      icon: '🧥',
      text: 'Wear a warm jacket and consider layers',
      category: 'clothing'
    });
  } else if (temp < 20) {
    recommendations.push({
      icon: '👕',
      text: 'Light jacket or sweater recommended',
      category: 'clothing'
    });
  } else if (temp < 30) {
    recommendations.push({
      icon: '👕',
      text: 'Comfortable weather for light clothing',
      category: 'clothing'
    });
  } else {
    recommendations.push({
      icon: '🩳',
      text: 'Wear light, breathable clothing',
      category: 'clothing'
    });
    recommendations.push({
      icon: '💧',
      text: 'Stay hydrated and avoid prolonged sun exposure',
      category: 'health'
    });
  }

  // Weather condition recommendations
  if (weatherMain.includes('rain') || weatherMain.includes('drizzle')) {
    recommendations.push({
      icon: '☔',
      text: 'Bring an umbrella or rain jacket',
      category: 'gear'
    });
    recommendations.push({
      icon: '🚗',
      text: 'Drive carefully - roads may be slippery',
      category: 'safety'
    });
  }

  if (weatherMain.includes('snow')) {
    recommendations.push({
      icon: '❄️',
      text: 'Wear waterproof boots and warm gloves',
      category: 'clothing'
    });
    recommendations.push({
      icon: '🚗',
      text: 'Allow extra travel time and drive slowly',
      category: 'safety'
    });
  }

  if (weatherMain.includes('thunder')) {
    recommendations.push({
      icon: '⚡',
      text: 'Stay indoors if possible during thunderstorms',
      category: 'safety'
    });
  }

  if (weatherMain.includes('clear') && temp > 20) {
    recommendations.push({
      icon: '🧴',
      text: 'Apply sunscreen if going outside',
      category: 'health'
    });
    recommendations.push({
      icon: '🕶️',
      text: 'Wear sunglasses to protect your eyes',
      category: 'gear'
    });
  }

  if (weatherMain.includes('fog') || weatherMain.includes('mist')) {
    recommendations.push({
      icon: '🌫️',
      text: 'Use low beam headlights while driving',
      category: 'safety'
    });
  }

  // Wind recommendations
  if (windSpeed > 10) {
    recommendations.push({
      icon: '💨',
      text: 'Strong winds - secure loose items outdoors',
      category: 'safety'
    });
  }

  // Humidity recommendations
  if (humidity > 80 && temp > 25) {
    recommendations.push({
      icon: '😓',
      text: 'High humidity - take breaks in air conditioning',
      category: 'health'
    });
  }

  // Activity recommendations
  if (weatherMain.includes('clear') && temp >= 15 && temp <= 25 && windSpeed < 8) {
    recommendations.push({
      icon: '🏃',
      text: 'Great weather for outdoor activities!',
      category: 'activity'
    });
  }

  if (weatherMain.includes('rain') || weatherMain.includes('snow') || temp < 5 || temp > 35) {
    recommendations.push({
      icon: '🏠',
      text: 'Good day for indoor activities',
      category: 'activity'
    });
  }

  return recommendations;
};
