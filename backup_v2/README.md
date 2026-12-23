# Empire State Building: 3D blueprint set

A measured reconstruction of the 1930-31 design, built from plans the architects (Shreve, Lamb & Harmon) published in The Architectural Forum. It is not a copy of the original construction documents and is not for building work.

## Files

| File | Use |
|---|---|
| `Empire_State_Blueprint_Set.pdf` | 25 sheets, 36 x 24 in: plans, elevations, sections, mast, window detail, axonometric, framing, wind bracing, elevators |
| `Empire_State_Digital_Twin.html` | Detailed twin: stone and glass exterior, day and night, steel, moving elevators, walkable floors, readings by floor. Works offline |
| `Empire_State_3D_Viewer.html` | Interactive model. Open in any modern browser; works offline (a web font loads if online) |
| `Empire_State_3D_Model.dxf` | 3D faces on 10 layers. `FLOORS` and `CORE_WALLS_TRACED` start switched off |
| `Empire_State_Floor_Plans.dxf` | 11 plans side by side, one set of layers |
| `Empire_State_3D_Model.obj`, `.mtl` | Mesh for Blender, SketchUp, Rhino and similar. Y is up |
| `source\` | Geometry model, traced 1930 line work, and the generators |

Units are feet. Zero is the center of the tower at the Fifth Avenue sidewalk. In the DXF files, +x is east (Fifth Avenue), +y is north (34th Street), +z is up.

## Digital twin

The shape comes from `source\model.py`. People, temperature, air, power, weather and elevator traffic are **simulated**; nothing is connected to the building. The Weather menu changes only the picture. Furniture, traffic, people, street lamps, water tanks, entrance ornament, the antenna's shape and New Jersey are illustrative. Storefronts, interior finishes, mast ornament, elevator speeds and beam layout are assumed.

To replace simulated values with real ones, load a CSV with the columns `floor,temp_f,co2_ppm,power_kw,people`. Code on the page can also call `twin.setFloor(30, {temp: 71.5, co2: 640, kw: 52, ppl: 88})`, which is the place to attach a live sensor feed.

The surrounding city is real data: about 15,400 building shapes with setbacks, heights and years built, plus sidewalks, street layout and directions, and street trees. Facades, colors and windows are generated to suit the year built, so they do not match the real ones. Ground is drawn flat.

**Image detail** has Auto, High, Medium and Low. Auto steps down if the display cannot keep up.

`backup_v1\` holds the twin, template, build script and README from before the realism update.

Floor 47's air handling and elevator C3 start switched off on purpose, as examples of a fault.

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
- Surface textures from Poly Haven (CC0): brushed_concrete, asphalt_02, concrete_pavement, tarred_gravel, red_brick_03

## Rebuild

Needs Python with `reportlab` and `ezdxf`, plus a copy of three.js r128 (`three.min.js`).

    python source\build_drawings.py Empire_State_Blueprint_Set.pdf
    python source\build_3d.py . path\to\three.min.js path\to\web_output

    python source\build_twin.py

The twin needs only standard Python; it takes three.js from `Empire_State_3D_Viewer.html`, the city from `source\city_data.json` and surfaces from `source\textures\`. The scripts that made `city_data.json` are kept for reference in `source\city_pipeline\`; they expect the downloaded NYC files in a `dl` folder.

Change a dimension in `source\model.py`, rerun all three, and every output follows.
