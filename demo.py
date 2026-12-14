"""Opt-in, loopback-only current data example. No secrets or remote browser inputs."""
from outlook import forecast
import argparse, time, json, math, urllib.request, urllib.parse, pathlib, http.server, os, threading
def scalar(x,a,b):
 if type(x) not in (int,float) or not math.isfinite(x) or not a<=x<=b:raise ValueError()
 return x
def normalize(d,source,now):
 # Never copy upstream objects wholesale.
 t=scalar(d['time'],now-180 if source!='model' else now-2700,now+15)
 if type(t)!=int:raise ValueError()
 r=[t*1000]+[scalar(d[k],a,b) for k,a,b in [('fahrenheit',-148,176),('mph',0,336),('humidity',0,100),('gust',0,336),('rainIn',0,20)]]
 return {'source':source,'row':r}
def tempest(packet,now):
 if packet.get('type')!='obs_st':raise ValueError()
 x=packet['obs'][-1]
 return normalize(dict(time=x[0],fahrenheit=round(32+1.8*scalar(x[7],-100,80),1),mph=round(scalar(x[2],0,150)*2.23694,1),humidity=x[8],gust=round(scalar(x[3],0,150)*2.23694,1),rainIn=round(scalar(x[12],0,500)/25.4,4)),'station',now)
class NoRedirect(urllib.request.HTTPRedirectHandler):
 def redirect_request(self,*a,**kw):return None
def read(url):
 u=urllib.parse.urlsplit(url)
 if u.scheme!='https' or not u.hostname or u.username or u.password or u.fragment:raise ValueError()
 with urllib.request.build_opener(NoRedirect).open(url,timeout=6) as r:return json.loads(r.read(65536))
def request(args):
 now=int(time.time())
 if args.tempest:
  with open(args.tempest,'rb') as f:return tempest(json.loads(f.read(65536)),now)
 if args.generic:return normalize(read(args.generic),'station',now)
 lat,lon=args.city
 params=dict(latitude=round(scalar(lat,-90,90),2),longitude=round(scalar(lon,-180,180),2),current='temperature_2m,wind_speed_10m,relative_humidity_2m,wind_gusts_10m,precipitation,weather_code,cloud_cover',temperature_unit='fahrenheit',wind_speed_unit='mph',precipitation_unit='inch',timeformat='unixtime')
 c=read('https://api.open-meteo.com/v1/forecast?'+urllib.parse.urlencode(params))['current']
 d=normalize(dict(time=c['time'],fahrenheit=c['temperature_2m'],mph=c['wind_speed_10m'],humidity=c['relative_humidity_2m'],gust=c['wind_gusts_10m'],rainIn=c['precipitation']),'model',now)
 d['cloud']=scalar(c['cloud_cover'],0,100);d['code']=scalar(c['weather_code'],0,99)
 return d
def run():
 parser=argparse.ArgumentParser();parser.add_argument('--port',type=int,default=8765);g=parser.add_mutually_exclusive_group()
 g.add_argument('--tempest');g.add_argument('--city',type=float,nargs=2);g.add_argument('--generic')
 parser.add_argument('--forecast',type=float,nargs=2)
 parser.add_argument('--consent',action='store_true');args=parser.parse_args()
 if (args.forecast or args.city or args.generic or args.tempest) and not args.consent:parser.error('Review permissions, license and limits, then pass --consent.')
 predictions=[0,None]
 cache=[0,None];lock=threading.Lock()
 class Demo(http.server.BaseHTTPRequestHandler):
  def log_message(self,*a):pass
  def do_GET(self):
   if self.headers.get('Host')!='127.0.0.1:'+str(self.server.server_port):return self.send_error(403)
   path=self.path
   if path=='/outlook':
    with lock:
     if predictions[0]<=time.monotonic():
      try:predictions[1]=forecast(args.forecast,read)
      except Exception:predictions[1]=None
      predictions[0]=time.monotonic()+900
     b=json.dumps(predictions[1],allow_nan=False).encode();mime='application/json'
   elif path=='/current':
    with lock:
     if cache[0]<=time.monotonic():
      enabled=args.city or args.tempest or args.generic
      try:cache[1]=request(args) if enabled else {'source':'fixture'}
      except Exception:cache[1]=None
      cache[0]=time.monotonic()+(900 if args.city else 30)
     b=json.dumps(cache[1],allow_nan=False).encode();mime='application/json'
   elif path in ['/','/app.js','/dashboard.js','/edition.js','/dashboard.css','/scene.js','/fixtures.json','/day.json']:
    b=(pathlib.Path(__file__).parent/('index.html' if path=='/' else path[1:])).read_bytes()
    mime='text/css' if path.endswith('.css') else 'text/html' if path=='/' else 'application/json' if path.endswith('json') else 'text/javascript'
   else:return self.send_error(404)
   self.send_response(200);self.send_header('Content-Type',mime+'; charset=utf-8');self.send_header('Cache-Control','no-store');self.send_header('Content-Length',str(len(b)));self.end_headers();self.wfile.write(b)
 server=http.server.ThreadingHTTPServer(('127.0.0.1',args.port),Demo)
 print('Open http://127.0.0.1:'+str(server.server_port)+'/',flush=True)
 server.serve_forever()
if __name__=='__main__':run()
