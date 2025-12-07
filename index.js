import express from "express";
import axios from "axios";
import bodyParser from "body-parser";
import dotenv from "dotenv";
dotenv.config({ path: "secrets.env" });


const app = express();
const port = 3000;
const API_Weather_URL = "https://api.openweathermap.org/data/2.5/weather";
const API_Geocoding_API = "http://api.openweathermap.org/geo/1.0/direct?";


const apiKey = process.env.API_KEY;

app.use(bodyParser.urlencoded({ extended: true }));


app.get("/", (req, res) => {
  res.render("index.ejs", { content: "Waiting for data..." });
});

app.post("/get-weather", async (req, res) => {
  const city = req.body.city;
  const units = req.body.units;
  try {
    const coordinates = await axios.get(
      `${API_Geocoding_API}q=${city}&limit=1&appid=${apiKey}`
    );
    try {
      const result = await axios.get(
        `${API_Weather_URL}?lat=${coordinates.data[0].lat}&lon=${coordinates.data[0].lon}&appid=${apiKey}`
      );
      const content = result.data;
      const temp = content.main.temp;
      let temperature = "";
      switch (units) {
        case "metric":
          temperature = (temp - 273.15).toFixed(1) + " °C";
          break;
        case "imperial":
          temperature = ((temp - 273.15) * 9 / 5 + 32).toFixed(1) + " °F";
          break;
        default:
          temperature = temp.toFixed(1) + " K";
      }
      res.render("index.ejs", {
        temperature: temperature,
        weather: content.weather[0].main,
        description: content.weather[0].description,
        location: `${content.name}, ${content.sys.country}`
      });
    } catch (error) {
      console.error(error);
      res.render("index.ejs", {
        content: `Error: ${error.response?.data?.message || error.message}`,
        temperature: null,
        weather: null,
        description: null,
        location: null
      });
    }
  } catch (error) {
    res.render("index.ejs", { content: JSON.stringify(error.response.data) });
  }
});


app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
