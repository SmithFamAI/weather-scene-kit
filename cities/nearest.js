// City tuples: [slug, latitude, longitude]. Keep the first entry on an exact tie.
function nearestCity(latitude,longitude,candidates){
 const valid=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a)<=90&&Math.abs(b)<=180;
 if(!valid(latitude,longitude))return null;
 const rad=Math.PI/180,sq=x=>Math.sin(x*rad/2)**2;
 let best=Infinity,key=null;
 for(const [id,a,b] of candidates){
  if(!valid(a,b))continue;
  const h=sq(a-latitude)+Math.cos(latitude*rad)*Math.cos(a*rad)*sq(b-longitude);
  const angle=2*Math.asin(Math.sqrt(Math.max(0,Math.min(1,h))));
  if(angle<best-1e-12){best=angle;key=id}
 }
 return key
}
if(typeof module!=='undefined')module.exports=nearestCity;
