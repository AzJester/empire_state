# Simulation inputs

Every input is marked **published** (someone else's figure), **tuned** (adjusted until the 2024 year matched the owner's filing), or **assumed** (a typical value with no source for this building). Constants are in `twin/13_building.js`, `10_sim.js`, `12_weather.js` and `14_elevators.js`.

## Data files

| File | Content | Source |
|---|---|---|
| `energy_reported.json` | Monthly electricity 2018-2021, 2024, 2025; monthly steam 2021; yearly totals 2019-2025 | NYC Local Law 84 filings, NYC Open Data, property 4398177. Dataset URLs are in the file. |
| `../twin/11_weather_data.js` | Hourly weather for 2021, 2024 and 2025 | ERA5 through Open-Meteo, CC BY 4.0 |

`fetch_data.py` downloads both again. It sends no personal information.

The page also fetches a forecast and recorded weather (Open-Meteo) and the latest station report and alerts (National Weather Service). See `twin/16_forecast.js`. Weather for 2021, 2024 and 2025 always comes from the file above, so the checked energy figures do not change.

## Weather at the deck, and the view

Nobody publishes readings from the 86th floor. These are **assumed**, from standard rules of thumb:

| Figure | How it is worked out |
|---|---|
| Wind on the deck | From the forecast wind at 591 ft (328 ft for recorded dates), raised to 1,050 ft by the .2 power of height. With only a street reading, the .25 power from 33 ft. The parapet and fence give shelter that is not counted |
| Temperature on the deck | Street temperature less 3.6 °F per 1,000 ft |
| Feels like | National Weather Service wind chill and heat index formulas |
| Cloud base | Measured by the station when it reports one. Otherwise estimated, and the page says so: 227 ft for each degree between temperature and dew point, when low cloud covers 60% of the sky |
| Visibility | From the station or the forecast. The station stops at 10 miles, so the forecast is used beyond that. For recorded dates, estimated from rain, snow and humidity |
| View rating | No view with the cloud base under 1,110 ft; then by visibility: under 1 mile poor, 4 limited, 9 fair, 15 good, above that excellent |
| Best hour | A score for view, rain, wind, cold or heat, and light near sunset, from 9 AM to 10 PM. The weights are this project's own |
| Auto tower lights | The building's customary colors for holidays, white otherwise. The real choice changes most nights and is not fetched |

Sun and moon positions are good to a small fraction of a degree. Lightning strikes at random times and places while the weather is a thunderstorm.

## Published

| Input | Value | Source |
|---|---|---|
| Glass solar gain | .36 north, .27 other faces | [Retrofit study](https://www.researchgate.net/publication/271621727_Strategies_and_Challenges_for_Energy_Efficient_Retrofitting_Study_of_the_Empire_State_Building), a secondary paper |
| Peak power before the retrofit, and savings | 9.5 MW, less 3.5 MW and 1,600 tons | [RMI case study](https://rmi.org/app/uploads/2017/04/Pathways-to-Zero_ESBOverviewDeck_Case-Study_2009.pdf). Used as context, not as an input. |
| Observatory visits | 2.6 million a year | [Owner's 2024 10-K](https://www.sec.gov/Archives/edgar/data/1541401/000154140125000003/esrt-20241231.htm) |
| Destination dispatch and regenerative drives | In use | [Otis](https://www.otis.com/documents/256045/1643671/Elevators,+Mod+Empire+State.pdf/1622114f-7cc4-5bc5-cbd0-5422a23f5331?t=1588732397136) |
| Elevator speeds | 800 to 1,200 ft/min by bank | [Popular Science, 1931](https://www.popsci.com/popular-science-empire-state-building-opening/). Current speeds were not found. |

## Tuned to 2024

| Input | Value |
|---|---|
| Lighting | .56 W per sq ft |
| Equipment, in use and always on | .36 and .36 W per sq ft |
| Base load: basements, pumps, hot water, common areas | 745 kW |
| Air leakage | .30 cfm per sq ft of face at 0.3 in. of water |
| Radiators | 1.2 times design loss, off above 60 °F |
| Steam delivered as useful heat | 52% |
| Chillers, and pumps with towers | .70 and .24 kW per ton |

The 2021 monthly steam shape was also used while tuning steam. The year held out is 2025.

## Assumed

- Whole-window U-value of .38 and wall U-value of .21.
- Cooling plant of 2,500 tons, and 200 tons of server-room cooling that never stops.
- About 185 sq ft a desk, 93% leased, and hybrid-week attendance. The building's worker count was not found.
- One floor in five runs long hours.
- Broadcast load 260 kW, observatory 55 kW, tower lights 35 kW.
- 13 riders to a car, 4 ft/s² acceleration, 6 ft/s³ jerk.
- The hourly peak and the split between uses. Neither is published, so the model's figures are estimates.
