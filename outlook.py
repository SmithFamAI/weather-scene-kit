import json, math, time, datetime, pathlib, urllib.parse
from zoneinfo import ZoneInfo

HOUR = 'temperature_2m wind_speed_10m relative_humidity_2m wind_direction_10m precipitation_probability precipitation rain showers snowfall weather_code wind_gusts_10m'.split()
DAY = 'temperature_2m_max temperature_2m_min precipitation_probability_max precipitation_sum rain_sum showers_sum snowfall_sum wind_speed_10m_max wind_gusts_10m_max weather_code'.split()


def forecast(point, read):
    if not point:
        return {'source': 'sample'}
    lat, lon = point
    if not (-90 <= lat <= 90 and -180 <= lon <= 180):
        raise ValueError('Invalid town')
    zone = json.loads(pathlib.Path(__file__).with_name('manifest.json').read_text())['zone']
    tz = ZoneInfo(zone)
    query = dict(latitude=round(lat, 2), longitude=round(lon, 2), timezone=zone,
                 temperature_unit='fahrenheit', wind_speed_unit='mph', precipitation_unit='inch',
                 hourly=','.join(HOUR), daily=','.join(DAY), timeformat='unixtime', forecast_days=11)
    data = read('https://api.open-meteo.com/v1/forecast?' + urllib.parse.urlencode(query))

    def rows(key, fields):
        section = data[key]
        units = data[key + '_units']
        result = []
        for i, epoch in enumerate(section['time']):
            if type(epoch) is not int:
                raise ValueError('Invalid timestamp')
            row = [epoch if key == 'hourly' else datetime.datetime.fromtimestamp(epoch + 43200, tz).date().isoformat()]
            for field in fields:
                value = section[field][i] if field in section else None
                if type(value) not in (int, float) or not math.isfinite(value):
                    value = None
                if value is not None and field.startswith('snowfall'):
                    if units[field] == 'cm':
                        value /= 2.54
                    elif units[field] != 'inch':
                        raise ValueError('Unknown snow unit')
                row.append(value)
            result.append(row)
        return result

    return dict(source='regional', updated=int(time.time()), hours=rows('hourly', HOUR), days=rows('daily', DAY))
