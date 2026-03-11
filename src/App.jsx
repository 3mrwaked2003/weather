import './App.css'
import Typography from '@mui/material/Typography';
import { createTheme, ThemeProvider } from '@mui/material';
import Container from '@mui/material/Container';
import Button from '@mui/material/Button';
import axios from 'axios';
import moment from 'moment';
import "moment/min/locales";
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

moment.locale("ar")

const theme = createTheme({ typography: { fontFamily: "ibm" } });
let cancelAxios = null

function App() {
  const { t, i18n } = useTranslation();

  const [DateAndTime, setDateAndTime] = useState("")
  const [temp, setTemp] = useState({ number: null, min: null, max: null, description: null, icon: null, country: null })
  const [forecast, setForecast] = useState([])
  const [locale, setLocal] = useState("ar")

  function handelLanguageClick() {
    if (locale === "en") { setLocal("ar"); moment.locale("ar"); i18n.changeLanguage("ar") }
    else { setLocal("en"); moment.locale("en"); i18n.changeLanguage("en") }
    setDateAndTime(moment().format("MMMM Do YYYY"));
  }

  useEffect(() => { i18n.changeLanguage(locale) }, [])

  useEffect(() => {
    setDateAndTime(moment().format("MMMM Do YYYY"));
    const apiKey = "181350222249a8d816eecf6b67b1813a";
    const city = "cairo";

    // Current weather
    axios.get(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`,
      { cancelToken: new axios.CancelToken((c) => { cancelAxios = c }) })
      .then(res => {
        const data = res.data;
        setTemp({
          number: Math.round(data.main.temp),
          min: Math.round(data.main.temp_min),
          max: Math.round(data.main.temp_max),
          description: data.weather[0].description,
          icon: `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`,
          country: data.name,
        });
      }).catch(console.log);

    // coming days
    axios.get(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`,
      { cancelToken: new axios.CancelToken((c) => { cancelAxios = c }) }
    ).then(res => {
      const data = res.data.list;
      const dailyMap = {};
      const daily = [];

      // data
      for (let i = 0; i < data.length; i++) {
        const dateStr = moment(data[i].dt_txt).format('YYYY-MM-DD');
        if (!dailyMap[dateStr]) {
          dailyMap[dateStr] = true;
          daily.push({
            date: moment(data[i].dt_txt).format('ddd'),
            temp: Math.round(data[i].main.temp),
            icon: `https://openweathermap.org/img/wn/${data[i].weather[0].icon}.png`,
            description: data[i].weather[0].description
          });
        }
        if (daily.length === 7) break; 
      }
      setForecast(daily);
    }).catch(console.log);

    return () => cancelAxios && cancelAxios();
  }, [])

  const textDirection = locale === "ar" ? "rtl" : "ltr"

  return (
    <ThemeProvider theme={theme}>
      <Container maxWidth="md" className='p-0'>
        <div className='h-screen flex flex-col justify-center items-center p-4 bg-gray-100'>

          {/* card*/}
          <div dir={textDirection} className="bg-white/90 backdrop-blur-sm text-gray-800 p-8 rounded-3xl w-full shadow-lg flex flex-col items-center">

            {/* date&CITE*/}
            <div className='flex flex-col sm:flex-row items-center justify-between w-full mb-6'>
              <Typography variant="h3" className='font-semibold'>{temp.country || t("cairo")}</Typography>
              <Typography variant="h6" className='text-gray-600'>{DateAndTime}</Typography>
            </div>

            <hr className='border-gray-300 w-full mb-6' />

            {/* Current weather*/}
            <div className='flex flex-col sm:flex-row justify-between w-full items-center'>
              <div className='flex flex-col items-center sm:items-start mb-6 sm:mb-0'>
                <div className='flex items-center mb-3 relative'>
                  <Typography variant="h1" className='text-6xl font-bold mr-2'>
                    {temp.number}°C
                  </Typography>
                  <img src={temp.icon} alt="weather icon" className='w-24 h-24 animate-bounce-slow' />
                </div>
                <Typography variant="h6" className='capitalize mb-2'>{t(temp.description)}</Typography>
                <div className='flex gap-6 text-sm text-gray-600'>
                  <span>{t("min")}: {temp.min}°C</span>
                  <span>|</span>
                  <span>{t("max")}: {temp.max}°C</span>
                </div>
              </div>

              {/*coming days*/}
              <div className='flex gap-4 justify-center w-full sm:w-auto overflow-x-auto'>
                {forecast.map((day, i) => (
                  <div key={i} className='flex flex-col items-center text-gray-700 min-w-17.5'>
                    <Typography variant="body1" className='font-medium'>{t(day.date)}</Typography>
                    <img src={day.icon} alt="forecast icon" className='w-14 h-14 animate-bounce-slow' />
                    <Typography variant="body2" className='capitalize text-center'>{t(day.description)}</Typography>
                    <Typography variant="body2">{day.temp}°C</Typography>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* lang button*/}
          <div className='flex justify-end w-full mt-4'>
            <Button variant="contained" style={{ backgroundColor: '#4DD0E1', color: '#fff' }} onClick={handelLanguageClick}>
              {locale === "en" ? "العربية" : "English"}
            </Button>
          </div>

        </div>
      </Container>
    </ThemeProvider>
  )
}

export default App