import test from "node:test"
import assert from "node:assert/strict"
import { parseWeather, weatherUrl } from "./weather.js"

test("parseWeather maps Open-Meteo fields",()=>{
  assert.deepEqual(parseWeather({elevation:12.4,current:{temperature_2m:7.26,relative_humidity_2m:81,surface_pressure:1019.6}}),
    {temp:7.3,humidity:81,pressureHpa:1020,alt:12})
})
test("parseWeather without temperature returns null",()=>{
  assert.equal(parseWeather({}),null)
})
test("weatherUrl carries coordinates",()=>{
  assert.match(weatherUrl(45.6712345,12.37),/latitude=45\.6712&longitude=12\.3700/)
})
