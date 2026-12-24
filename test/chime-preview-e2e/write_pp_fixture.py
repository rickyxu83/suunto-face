import json, sys, datetime

out_path, mode = sys.argv[1], sys.argv[2]
arg = sys.argv[3] if len(sys.argv) > 3 else None

def short(t):
    return {'shortText': {'text': t}}

def comp(cat, item, idx, prop):
    return {'instanceId': '0', 'properties': {
        'category': short(cat), 'item': short(item),
        'index': {'numericValue': {'value': idx}}, 'property': short(prop)
    }}

sources = {}
if mode == 'phone':
    lvl = int(arg or 73)
    sources['preferences/complications'] = [comp('phone', 'phone_state', 0, 'battery_level')]
    sources['phone/phone_state'] = [{'instanceId': 'phone', 'properties': {
        'battery_level': {'numericValue': {'value': float(lvl), 'unit': '%', 'min': 0.0, 'max': 100.0}, 'shortText': {'text': '%d%%' % lvl}},
        'cell': short('5G'), 'wifi': short('Wi-Fi'), 'mobile_data': short('Off')
    }}]
elif mode == 'calendar':
    label = arg or '16:20'
    hh, mm = [int(x) for x in label.split(':')]
    now = datetime.datetime.now().astimezone()
    d = now.replace(hour=hh, minute=mm, second=0, microsecond=0)
    sources['preferences/complications'] = [comp('calendar', 'event', 0, 'starts_at')]
    sources['calendar/event'] = [{'instanceId': '0', 'properties': {
        'name': short('Design Review'), 'location': short('Hall B'),
        'starts_at': {'shortText': {'text': label}, 'timestamp': {'value': int(d.timestamp())}},
        'ends_at': short('16:45'), 'all_day': {'boolean': {'value': False}}
    }}]
elif mode == 'weather':
    sources['preferences/complications'] = [comp('weather', 'location', 0, 'temperature')]
    sources['weather/location'] = [{'instanceId': 'loc0', 'properties': {
        'name': short('Palo Alto'), 'temperature': {'shortText': {'text': arg or '19°C'}, 'numericValue': {'value': 19.0, 'unit': '°C'}},
        'feels_like': short('20°C'), 'humidity': {'numericValue': {'value': 62.0, 'unit': '%'}},
        'condition': short('Sunny')
    }}]
elif mode == 'music':
    title = arg or 'Blue Sky'
    sources['preferences/complications'] = [comp('music', 'track', 0, 'title')]
    sources['music/track'] = [{'instanceId': '0', 'properties': {
        'title': {'shortText': {'text': title}, 'longText': {'text': title}},
        'artist': {'shortText': {'text': 'Demo Band'}, 'longText': {'text': 'Demo Band'}},
        'album': short('Test Album'), 'playing': {'boolean': {'value': True}}
    }}]
elif mode == 'empty_cal':
    sources['preferences/complications'] = [comp('calendar', 'event', 0, 'starts_at')]
    sources['calendar/event'] = []
elif mode == 'no_prefs':
    sources['preferences/complications'] = []
else:
    raise SystemExit('unknown mode ' + mode)

json.dump(sources, open(out_path, 'w'), ensure_ascii=False)
print('fixture written', mode)
