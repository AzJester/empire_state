# Empire State Building: 3D blueprint set

A measured reconstruction of the 1930-31 design, built from plans the architects (Shreve, Lamb & Harmon) published in The Architectural Forum. It is not a copy of the original construction documents and is not for building work.

## Files

| File | Use |
|---|---|
| `Empire_State_Blueprint_Set.pdf` | 25 sheets, 36 x 24 in: plans, elevations, sections, mast, window detail, axonometric, framing, wind bracing, elevators |
| `docs\` | **The digital twin as a web site.** GitHub Pages or any web host can serve this folder as it is |
| `Empire_State_Digital_Twin.html` | The same twin in one 22 MB file that works offline: the building in real Midtown by day, night and weather, walkable lobby, offices and 86th floor deck, steel, elevators, and a simulation checked against reported energy use |
| `Empire_State_3D_Viewer.html` | Interactive model. Open in any modern browser; works offline (a web font loads if online) |
| `Empire_State_3D_Model.dxf` | 3D faces on 10 layers. `FLOORS` and `CORE_WALLS_TRACED` start switched off |
| `Empire_State_Floor_Plans.dxf` | 11 plans side by side, one set of layers |
| `Empire_State_3D_Model.obj`, `.mtl` | Mesh for Blender, SketchUp, Rhino and similar. Y is up |
| `source\` | Geometry model, traced 1930 line work, and the generators |

`DATA_AND_CREDITS.md` lists the source and terms of every data set and picture. The MIT license covers the code only.

Units are feet. Zero is the center of the tower at the Fifth Avenue sidewalk. In the DXF files, +x is east (Fifth Avenue), +y is north (34th Street), +z is up.

## Digital twin

Open `Empire_State_Digital_Twin.html`, or put `docs\` on the web (next section). The single file works offline, except for things that belong to someone else's service: live weather and forecasts (National Weather Service and Open-Meteo), **Street View** and **Google Earth**. Without internet the weather is made up, typical for the date, and the page says so.

**Nothing is connected to the building.** Temperatures, air, people and elevator movements are simulated.

The page opens on New York as it is now: the time, the weather last measured in Central Park (or at LaGuardia or Newark when that station has no recent reading), and the sun or moon where it stands. Changing the time or date stops it following; **New York now** goes back.

### Weather and visiting

The panel on the right has three tabs.

- **Weather** shows conditions on the street and an estimate for the 86th floor deck, how far you can see, the next 24 hours, seven days, and any National Weather Service alert. Click an hour or a day and the city takes on that weather. Dates back to 1940 use recorded weather. **Go back to a famous day** has six of them, from the fog of July 28, 1945 to the orange sky of June 2023. **Set the scene** picks weather and tower lights by hand.
- **Visit** says what the deck is like now, ranks the best hour of each of the next five days, gives sunrise, sunset and the moon, and lists 28 landmarks with their direction and distance. Click one to face it. Links go to the building's own pages for hours, tickets and tonight's lights.
- **Building** has the floors, energy, elevators and readings.

In the picture, cloud comes down to its real base, so on some days the top of the tower is gone; one button shows it in clear weather. Rain, snow lying on roofs, lightning, haze, the moon's phase and the bright stars follow the data. Lightning strikes at made-up times and places.

- **Names** labels the landmarks that have a clear line of sight in the present visibility.
- On the deck, **Uptown, East Side, Downtown** and **West Side** turn you to each parapet.
- **Sound** adds wind, rain, traffic and thunder, made in the page. It is off until you turn it on.
- **Copy link** copies a link to the exact view, with its date, weather and lights.

The page asks two public services for weather when it opens and every 10 to 60 minutes after that. It sends the building's position and nothing about the viewer beyond a normal web request.

### Put it on the web

**GitHub Pages.** On github.com open this repository, then Settings, Pages. Under Build and deployment choose Deploy from a branch, branch `main`, folder `/docs`, and Save. The page appears at `https://YOUR-NAME.github.io/empire_state/` a minute or two later. On GitHub's free plan the repository must be public for this.

**Any other host.** Upload everything inside `docs\` to a folder. It is plain files with relative addresses, so no server code or settings are needed. Opening `docs\index.html` by double-click does not work, because browsers block the city data for local files; use the single file for that.

The first page is about 0.7 MB. City data, surfaces and pictures follow while a message says what is loading.

### Getting around

- **- and +** zoom out and in. Hold to keep going. The mouse wheel and the - and + keys do the same. Indoors the buttons narrow or widen the view.
- The corner-arrows button hides the side panels.
- On a phone, **Menu** opens the side panel.
- **Street View** covers the model with Google's real street pictures, starting at the saved view nearest to where you are looking from. Seven spots around the building are saved, and the arrows walk along the street from there. The other button opens your exact spot in Google Maps. Ctrl-click the Street View button to go straight to Google Maps.
- **Google Earth** opens the view you are looking at, in a new tab.
- **Satellite** shows the city as a satellite map does: real pictures of the ground out to 50 miles, an even clear light, and names on about 70 places. It opens over Midtown looking across the harbor, and zooms out to 45,000 ft. It keeps one clear June morning whatever the clock and weather say, so choosing weather, an hour in the forecast, Golden hour or a view from the street goes back to **Stone and glass**. The walls are still drawn, not photographed: free pictures from the air see roofs and ground only.
- **Photos** shows 14 photographs from 1931 to 2018, from the Library of Congress. Five of them have **Compare with the model**: the camera moves to where the photographer stood and a slider fades between the two.
- **Blueprints** draws any floor, or the 86th floor deck, as a simulated 1930s blueprint. Tick floors to save one PDF, 36 x 24 in a sheet, or save one sheet as an image. Every sheet is marked as a simulated drawing. Lettering, room names and paper wear are invented; outlines, columns, core lines and heights come from the model below.

### Simulation

Each floor has its own heat, air and power balance: walls and windows by direction, sun position, wind and air leakage, people, lights, equipment, fans, cooling and radiators. Weather drives both the building and the picture. Elevators group riders by destination.

The model was tuned to the energy use the owner reported to New York City for 2024, then checked on 2025.

| | 2024 (tuned) | 2025 (not used for tuning) |
|---|---|---|
| Electricity, simulated and reported | 30.8 and 30.9 million kWh | 30.6 and 31.0 million kWh |
| Largest monthly gap | 7% | 7% |
| Steam, simulated against reported | 4% low | **13% high** |

Steam for 2025 misses the 10% goal. The hourly power peak, the split between uses, and the number of workers have no published figure, so those are estimates. Every input is listed as published, tuned or assumed in `source\sim_data\SOURCES.md`.

#### Real readings

Load a CSV under **Connect real readings**, with the columns `time,floor,temp_f,co2_ppm,power_kw,people`. **Save CSV** writes all 85 floors in that format, as an example to start from. Any column but `floor` can be left out, and any cell can be blank.

- `time` is New York time, such as `2026-12-23 14:15`. Times with a zone (`2026-12-23T19:15:00Z`) are converted. Without the column, readings count from the clock's time when you load them.
- A reading counts from its time until a newer one arrives or it is one day old. The limit can be 15 minutes, 1 hour, 1 day, or until replaced. After that the floor is simulated again.
- Readings drive the model. People set the lights, equipment, fresh air and elevator traffic. Temperature sets how much heating or cooling the floor is getting. Power sets the floor's meter, with its share of cooling. The headline, the breakdown and the 24-hour chart all use them.

Code on the page can call `twin.setFloor(30, {temp: 71.5, co2: 640, kw: 52, ppl: 88})`, which is the place to attach a live sensor feed. Add `time: '2026-12-23 14:15'` for a reading from another moment.

Floor 47's air handling and elevator C3 start switched off on purpose, as examples of a fault.

### Picture

- **Measured or recorded:** the tower's shape (`source\model.py`), about 15,400 nearby buildings with setbacks and heights, sidewalks, streets, trees, the far skyline, shorelines and hills.
- **Real pictures:** roofs, and streets and ground seen from a distance, take their color from New York State's aerial photo of spring 2018. Its shadows are brightened so they do not fight the model's sun. It stops at the Hudson, where New Jersey's photo of 2020 takes over. Past three miles the ground comes from the European Sentinel-2 satellite, with water painted one even color. Turn it off under Take it apart. `python source\make_ground.py` makes these pictures again.
- **From landmark reports and photographs:** the entrance, mast, floodlit tiers, and lobby marbles, relief and ceiling theme. Ornament is drawn approximately.
- **Invented:** office layouts, people, traffic, shops, rooftop equipment, antenna parts, and the colors and windows of neighboring buildings, in the Satellite look too. One Vanderbilt's roof and spire heights are published; its slopes are by eye. Nearby ground is flat.

The four outdoor comparisons were lined up from landmarks in each picture; most of those land within 1% of the picture's width in the model. The lobby was lined up by eye. The comparisons also show where the model is only approximate: the real lobby's marble is much darker and more golden than the model's.

**Image detail** has Auto, High, Medium and Low. Auto steps down if the display cannot keep up.

### Earlier versions

`backup_v1\` is the first twin. `backup_v2\` is the version before the simulation and picture were rebuilt. `backup_v3\` is the version before zoom, the compact layout and blueprints. The backups are not in the transfer zip.

## How sure each part is

Sheets carry these tags:

- **P, published:** 1,050 ft main roof, 1,250 ft top of mast, mast stages, 30th floor at 350 ft and 80th at 950 ft, lot 197.5 ft deep, shaft about 185 x 135 ft, elevator counts, window size.
- **S, scaled from the scans:** tier outlines, column grid, core walls. Accuracy is about half a foot. Core lines were traced by software, so they may include some lettering or fixtures.
- **I, interpolated or assumed:** most individual story heights, both basements, the depth of the setbacks at floors 72 and 81, the location of each lettered elevator bank, floors 2 to 5 inside, the west wall of the base, and which bays carry wind bracing.

No published source gave steel member sizes, mechanical, electrical or plumbing layouts, so the set does not show them.

Floors without a published plan reuse the core line work of the nearest published one (ground, 7th, 24th, 30th, 61st).

## Checks against published figures

| Item | Model | Published |
|---|---|---|
| Shaft, north to south (30th floor scan) | 133.9 ft | 135 ft |
| Shaft, east to west (30th floor scan) | 182.3 ft | about 185 ft |
| Lot, north to south | 196.6 ft | 197.5 ft |
| Passenger elevators | 58 | 58 |
| Columns at the base | 220 | 210 |
| Windows, with 480 in the mast | 6,616 | 6,400 to 6,514 |
| Gross floor area, floors 1 to 85 | 2.62 million sq ft | 2.25 or 2.77 million sq ft (sources disagree) |

The city's 3D survey puts the shaft at about 185 x 134 ft, which agrees. Its roof heights at the setbacks run roughly 6 to 18 ft above the model's, once both are measured from Fifth Avenue. Some of that is parapet. The model was not changed.

Two published statements do not match the plans. The 60 ft setback above the fifth floor applies on the Fifth Avenue and west sides; the side streets get about 17 ft. Shreve's July 1930 text also swaps which shaft faces are 185 ft long.

## Sources

- The Architectural Forum, June 1930 (ground, 7th, 30th and 61st floor plans): https://usmodernist.org/AF/AF-1930-06-1.pdf
- July 1930 (Shreve, window detail): https://usmodernist.org/AF/AF-1930-07.pdf
- August 1930 (Edwards, structural frame): https://usmodernist.org/AF/AF-1930-08-2.pdf
- January 1931 (Lamb, 24th floor and other plans): https://usmodernist.org/AF/AF-1931-01-1.pdf
- January 1931 (Jones, elevators): https://usmodernist.org/AF/AF-1931-01-2.pdf
- February 1931 (Clavan, mast): https://usmodernist.org/AF/AF-1931-02-2.pdf
- July 1931 (Lamb, ground floor): https://usmodernist.org/AF/AF-1931-07.pdf
- New York Landmarks Preservation Commission reports: http://s-media.nyc.gov/agencies/lpc/lp/2000.pdf and http://s-media.nyc.gov/agencies/lpc/lp/2001.pdf
- National Historic Landmark nomination: https://npgallery.nps.gov/GetAsset/2d35443d-3ac7-4039-b79e-85904ed5fa4c
- New York City 3D Building Model: http://maps.nyc.gov/download/3dmodel/DA_WISE_GML.zip
- NYC Open Data: building footprints 5zhs-2jue, sidewalks 52n9-sdep, street centerlines inkn-q76z, trees uvpi-gqnh, borough boundaries gthc-hcne
- Reported energy use: NYC Open Data, Local Law 84, datasets 5zyy-y8am and fvp3-gcb2, property 4398177
- Hourly weather: ERA5 through Open-Meteo (CC BY 4.0). Forecast: Open-Meteo. Live weather and alerts: National Weather Service, stations KNYC, KLGA and KEWR
- Far skyline and shorelines: © OpenStreetMap contributors, US Census Bureau county boundaries, AWS Terrain Tiles
- Aerial photo, spring 2018: NYS ITS Geospatial Services, https://orthos.its.ny.gov
- Photographs: Library of Congress, Prints and Photographs Division; records linked in `source\photos\photos.json`
- Surface textures from Poly Haven (CC0): brushed_concrete, asphalt_02, concrete_pavement, tarred_gravel, red_brick_03

## Rebuild

Needs Python with `reportlab` and `ezdxf`, plus a copy of three.js r128 (`three.min.js`).

    python source\build_drawings.py Empire_State_Blueprint_Set.pdf
    python source\build_3d.py . path\to\three.min.js path\to\web_output

    python source\build_twin.py
    python source\build_twin.py web_version

The first writes the single file and `docs\`. Commit both and GitHub Pages updates itself.

To add a photograph, put it in `source\photos\`, add an entry to `source\photos\photos.json`, and build. Use only pictures you have the right to publish.

The twin needs only standard Python. Its page is `source\twin\page_head.html` plus every script in `source\twin\`, joined in name order. It takes three.js from `Empire_State_3D_Viewer.html`, the city from `source\city_data.json` and surfaces from `source\textures\`. The scripts that made `city_data.json` are kept in `source\city_pipeline\`; they need the original downloads.

The second form also writes `web_version\index.html`, the copy for claude.ai. It has no live weather, forecast, aerial photo or Street View frame (the Street View button opens Google Maps), because claude.ai pages cannot reach outside services, and it loads three.js from a public library site.

To test it (needs Google Chrome):

    python source\tests\run.py

The weather services are replaced by stand-ins in the tests, so no test needs them. `source\tests\forecast_sample.json` is a real Open-Meteo answer kept for this.

The same tests run on GitHub after every push, on a computer with no graphics card, so they check everything but the picture itself.

Change a dimension in `source\model.py`, rerun all three, and every output follows.
