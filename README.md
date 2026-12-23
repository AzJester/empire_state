# Empire State Building: 3D blueprint set

A measured reconstruction of the 1930-31 design, built from plans the architects (Shreve, Lamb & Harmon) published in The Architectural Forum. It is not a copy of the original construction documents and is not for building work.

## Files

| File | Use |
|---|---|
| `Empire_State_Blueprint_Set.pdf` | 25 sheets, 36 x 24 in: plans, elevations, sections, mast, window detail, axonometric, framing, wind bracing, elevators |
| `Empire_State_Digital_Twin.html` | Digital twin: the building in real Midtown by day, night and weather, walkable lobby, offices and 86th floor deck, steel, elevators, and a simulation checked against reported energy use. Works offline |
| `Empire_State_3D_Viewer.html` | Interactive model. Open in any modern browser; works offline (a web font loads if online) |
| `Empire_State_3D_Model.dxf` | 3D faces on 10 layers. `FLOORS` and `CORE_WALLS_TRACED` start switched off |
| `Empire_State_Floor_Plans.dxf` | 11 plans side by side, one set of layers |
| `Empire_State_3D_Model.obj`, `.mtl` | Mesh for Blender, SketchUp, Rhino and similar. Y is up |
| `source\` | Geometry model, traced 1930 line work, and the generators |

Units are feet. Zero is the center of the tower at the Fifth Avenue sidewalk. In the DXF files, +x is east (Fifth Avenue), +y is north (34th Street), +z is up.

## Digital twin

Open `Empire_State_Digital_Twin.html`. It works offline, except the optional **Get live weather** button, which asks the National Weather Service for the latest Central Park reading when you press it.

**Nothing is connected to the building.** Temperatures, air, people and elevator movements are simulated.

### Getting around

- **- and +** zoom out and in. Hold to keep going. The mouse wheel and the - and + keys do the same. Indoors the buttons narrow or widen the view.
- The corner-arrows button hides the side panels.
- **Street View** opens Google Street View on Fifth Avenue at the entrance. The link gives a location, not a fixed photo, so Google picks the imagery. **Google Earth** opens the building there. Both need internet.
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

To replace simulated values with real ones, load a CSV with the columns `floor,temp_f,co2_ppm,power_kw,people`. Code on the page can also call `twin.setFloor(30, {temp: 71.5, co2: 640, kw: 52, ppl: 88})`, which is the place to attach a live sensor feed.

Floor 47's air handling and elevator C3 start switched off on purpose, as examples of a fault.

### Picture

- **Measured or recorded:** the tower's shape (`source\model.py`), about 15,400 nearby buildings with setbacks and heights, sidewalks, streets, trees, the far skyline, shorelines and hills.
- **From landmark reports and photographs:** the entrance, mast, floodlit tiers, and lobby marbles, relief and ceiling theme. Ornament is drawn approximately.
- **Invented:** office layouts, people, traffic, shops, rooftop equipment, antenna parts, and the colors and windows of neighboring buildings. Nearby ground is flat.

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
- Hourly weather: ERA5 through Open-Meteo (CC BY 4.0). Live weather: National Weather Service, station KNYC
- Far skyline and shorelines: © OpenStreetMap contributors, US Census Bureau county boundaries, AWS Terrain Tiles
- Surface textures from Poly Haven (CC0): brushed_concrete, asphalt_02, concrete_pavement, tarred_gravel, red_brick_03

## Rebuild

Needs Python with `reportlab` and `ezdxf`, plus a copy of three.js r128 (`three.min.js`).

    python source\build_drawings.py Empire_State_Blueprint_Set.pdf
    python source\build_3d.py . path\to\three.min.js path\to\web_output

    python source\build_twin.py
    python source\build_twin.py web_version

The twin needs only standard Python. Its page is `source\twin\page_head.html` plus every script in `source\twin\`, joined in name order. It takes three.js from `Empire_State_3D_Viewer.html`, the city from `source\city_data.json` and surfaces from `source\textures\`. The scripts that made `city_data.json` are kept in `source\city_pipeline\`; they need the original downloads.

The second form also writes `web_version\index.html`, the copy for claude.ai. It has no live weather button, because claude.ai pages cannot reach outside services, and it loads three.js from a public library site.

To test it (needs Google Chrome):

    python source\tests\run.py

Change a dimension in `source\model.py`, rerun all three, and every output follows.
