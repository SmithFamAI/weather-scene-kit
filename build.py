import json, pathlib, re
p=pathlib.Path(__file__).resolve().parent
def read(n):return (p/n).read_text()
m=json.loads(read('manifest.json'))
assert m['schema']==2 and len(m['assets'])==len(set(a[0] for a in m['assets']))
for name,path,layer in m['assets']:
 assert path in m['habitats'] and layer in m['layers']
assert set(m['effects'])<=set(['solstice-lights'])
assert all(re.fullmatch('#[0-9a-fA-F]{6}',v) for colors in m['materials'].values() for v in colors)
fixtures=json.loads(read('fixtures.json'))
assert all(x[0].startswith('%02d-'%i) for i,x in enumerate(fixtures,1))
data=read('solar.js')+'\n'+read('kit.js').replace('__MANIFEST__',json.dumps(m)).replace('__PACKS__',read('holiday.js'))
(p/'scene.js').write_text(data)
print('Built scene.js from manifest and local assets')

