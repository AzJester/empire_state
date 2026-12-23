# Data and credits

`LICENSE` (MIT) covers the code written for this project. It does not cover the data, pictures and libraries below. Each keeps its own terms.

| What | Where it is | Source | Terms |
|---|---|---|---|
| Building shapes, footprints, sidewalks, street lines, trees, boroughs | `source/city_data.json`, `docs/data/city.json` | City of New York, NYC Open Data | [NYC Open Data terms](https://opendata.cityofnewyork.us/overview/) |
| New Jersey buildings, far skyline and shorelines | same files | © OpenStreetMap contributors | [ODbL 1.0](https://www.openstreetmap.org/copyright). Credit must stay on the page |
| County outlines | same files | US Census Bureau | Public domain |
| Hills | same files | AWS Terrain Tiles | [Attribution list](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) |
| Aerial photo, spring 2018 | `source/aerial/`, `docs/aerial/` | NYS ITS Geospatial Services, [orthos.its.ny.gov](https://orthos.its.ny.gov/arcgis/rest/services/wms/2018/MapServer) | New York State public imagery. Credit "NYS ITS Geospatial Services". Turned to the model's axes and shadows brightened |
| Photographs | `source/photos/`, `docs/photos/` | Library of Congress, Prints and Photographs Division | Per photo, in `source/photos/photos.json`, with a link to each record. Carol M. Highsmith's are in the public domain; the Rizzuto and Underhill prints are marked "No known restrictions on publication" |
| Hourly weather 2021, 2024, 2025 | `source/twin/11_weather_data.js` | ERA5 through [Open-Meteo](https://open-meteo.com/) | CC BY 4.0. Credit must stay on the page |
| Live weather | fetched on request | National Weather Service, station KNYC | Public domain |
| Reported energy use | `source/twin/13_building.js` | NYC Open Data, Local Law 84 | NYC Open Data terms |
| Surface textures | `source/textures/`, `docs/textures/` | [Poly Haven](https://polyhaven.com/) | CC0 |
| three.js r128 | `docs/data/three.min.js` | [threejs.org](https://threejs.org/) | MIT |
| Jost typeface | loaded from Google Fonts | indestructible type* | SIL OFL 1.1 |
| 1930-31 floor plans | traced into `source/model.py` | The Architectural Forum | See the sources in `README.md` |

## Google Street View and Google Earth

Nothing from Google is stored in this repository. Street View opens in Google's own frame, using the address that Google Maps gives under Share, Embed a map. Two rules shape how it is used here:

- Google's pictures are never copied into the model, traced, or used as textures.
- Street View covers the whole model when it is open, because Google does not allow its imagery beside a map that is not Google's.

"Empire State Building" and its likeness are associated with the building's owner. This project is not connected to the owner.
