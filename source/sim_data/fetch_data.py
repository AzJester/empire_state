"""Download the reported energy use and recorded weather, and write energy_reported.json and
../twin/11_weather_data.js. Usage: python source/sim_data/fetch_data.py
"""
import base64
import json
import os
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
MONTHLY = 'https://data.cityofnewyork.us/resource/fvp3-gcb2.json?property_id=4398177&$limit=500'
YEARLY = 'https://data.cityofnewyork.us/resource/5zyy-y8am.json?property_id=4398177&$limit=50'
OLD = {y: f'https://data.cityofnewyork.us/resource/{s}.json?$q=ESRT%20-%20Empire%20State&$limit=5'
       for y, s in ((2019, 'wcm8-aq5w'), (2020, 'usc3-8zwd'), (2021, '7x5e-2fxh'))}
WX = ('https://archive-api.open-meteo.com/v1/archive?latitude=40.7484&longitude=-73.9857&start_date={0}-01-01'
      '&end_date={0}-12-31&hourly=temperature_2m,dew_point_2m,cloud_cover,wind_speed_10m,wind_direction_10m,precipitation'
      '&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=America%2FNew_York')
MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']


def get(u):
    with urllib.request.urlopen(u, timeout=90) as r:
        return json.load(r)


def num(v):
    return float(v) if v and v[0].isdigit() else None


months = {}
for r in get(MONTHLY):
    y, i = r['calendar_year'], MON.index(r['month'][-3:])
    m = months.setdefault(y, {'electricity_gwh': [None] * 12, 'steam_mmbtu': [None] * 12})
    e = num(r.get('electricity_use_grid_kbtu_') or r.get('electricity_use_kbtu'))
    s = num(r.get('district_steam_use_kbtu_'))
    if e:
        m['electricity_gwh'][i] = round(e / 3412142, 4)
    if s:
        m['steam_mmbtu'][i] = round(s / 1000, 1)
years = {}
for rows in [get(YEARLY)] + [get(u) for u in OLD.values()]:
    for r in rows:
        if 'Empire State Building' not in r.get('property_name', ''):
            continue
        kwh = num(r.get('electricity_use_grid_purchase_1'))
        years[r['year_ending'][:4]] = {
            'electricity_gwh': round(kwh / 1e6, 3) if kwh else None,
            'steam_mmbtu': round(num(r.get('district_steam_use_kbtu')) / 1000),
            'site_eui_kbtu_ft2': num(r.get('site_eui_kbtu_ft')), 'gross_area_ft2': num(r.get('property_gfa_self_reported'))}
json.dump({'source': 'NYC Open Data, Local Law 84 energy benchmarking, property 4398177 (ESRT - Empire State Building)',
           'urls': [MONTHLY, YEARLY, *OLD.values()], 'monthly': months, 'annual': dict(sorted(years.items()))},
          open(os.path.join(HERE, 'energy_reported.json'), 'w'), indent=1)

out = {}
for y in (2021, 2024, 2025):
    h = get(WX.format(y))['hourly']
    n = len(h['time'])
    b = bytearray()
    for k, f in (('temperature_2m', lambda v: v + 60), ('dew_point_2m', lambda v: v + 60), ('cloud_cover', lambda v: v),
                 ('wind_speed_10m', lambda v: v * 3), ('wind_direction_10m', lambda v: v / 2), ('precipitation', lambda v: v * 10)):
        b += bytes(max(0, min(255, round(f(v or 0)))) for v in h[k])
    assert len(b) == 6 * n
    out[y] = base64.b64encode(bytes(b)).decode()
with open(os.path.join(HERE, '..', 'twin', '11_weather_data.js'), 'w', encoding='utf-8', newline='\n') as f:
    f.write('/* Hourly weather at the building, New York time. ERA5 reanalysis via Open-Meteo.com (CC BY 4.0). Made by sim_data/fetch_data.py.\n'
            '   Six byte arrays per year: deg F + 60, dew point + 60, cloud %, wind mph x 3, wind from deg / 2, precipitation mm x 10 */\n')
    f.write('const WXD=' + json.dumps(out, separators=(',', ':')) + ';\n')
# monthly figures the page compares itself with
print({y: round(sum(x or 0 for x in m['electricity_gwh']), 2) for y, m in months.items()}, years)
