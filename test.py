from demo import *
t=1700000000
p={'serial':'REMOVED','type':'obs_st','obs':[[t,0,2,4,0,0,0,10,50,0,0,0,25.4]]}
a=tempest(p,t)
assert a['row']==[t*1000,50,4.5,50,8.9,1.0] and 'REMOVED' not in str(a)
for bad in [t-181,t+16,True,None,0]:
 p['obs'][0][0]=bad
 try:tempest(p,t)
 except (ValueError,TypeError):pass
 else:raise AssertionError
x=json.loads(pathlib.Path('example.json').read_text())
x['time']=t
x['extra']='REMOVED'
assert 'REMOVED' not in str(normalize(x,'station',t))
print('Station conversions, time bounds and projection tests passed')


day=json.loads(pathlib.Path('day.json').read_text())
assert len(day)==384 and all(item[0]==i for i,item in enumerate(day))
assert day[0][1]==day[-1][1] and day[0][3]==day[-1][3]=='Dawn'
assert max(item[2] for item in day)==57
assert any(item[4]=='snow' and item[2]<32 for item in day)
assert day[-1][4]=='none' and day[-1][5]>.9
print('Snow and sunrise timeline regression passed')

from outlook import forecast, HOUR, DAY
assert forecast(None, None) == {'source':'sample'}
def fixture(url):
 assert 'forecast_days=11' in url
 result={'extra':'DO NOT FORWARD'}
 for k,fields in [('hourly',HOUR),('daily',DAY)]:
  result[k]={'time':[1700000000],fields[0]:[0]}
  snow=next(x for x in fields if x.startswith('snowfall'))
  result[k][snow]=[2.54]
  result[k+'_units']={snow:'cm'}
 return result
data=forecast((40,-105),fixture)
assert data['hours'][0][1:3]==[0,None] and data['hours'][0][9]==data['days'][0][7]==1
assert 'DO NOT FORWARD' not in str(data)
print('Offline sample, projection, missing values and snow units passed')
