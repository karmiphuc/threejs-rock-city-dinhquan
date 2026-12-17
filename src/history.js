// Each interval is a staging choice, inclusive at the start and exclusive
// at the end. Nothing here dates the construction of an individual property.
// Construct once in a fixed order. Time travel never consumes random numbers.
const periods=[], streetMat=material('WOOD'), bladeMat=material('LEAF');
let activePeriod, crownMat;
function during(from,to,build){
 const part={from,to,objects:[],marks:[]};
 periods.push(part);
 const first=scene.children.length;
 activePeriod=part;
 build();
 timber.finish(streetMat);fronds.finish(bladeMat);herbs.finish(bladeMat);crowns.finish(crownMat);
 timber=new Batch();fronds=new Batch();herbs=new Batch();crowns=new Batch();
 part.objects=scene.children.slice(first);
 activePeriod=null
}
// Full asphalt width is illustrative. Keep the existing bend, contact with
// the outcrops and the same road level. Later works extend the paved edges.
const surfacing=[
 // year, half width, edge finish, paint, concrete apron
 [1970,2.39,0,0,0],[1978,2.58,.08,0,0],[1986,2.88,.21,0,0],
 [1995,3.09,.33,0,0],[2001,3.34,.52,1,0],[2007,3.56,.63,1,0],
 [2010,3.74,.72,1,0],[2015,3.98,.82,2,0],[2020,4.22,.92,2,1],
 [2024,4.46,1,2,1]
];
let shadowsDirty=true;
function setStreet(year){
 let profile=surfacing[0];
 for(const row of surfacing)if(year>=row[0])profile=row;
 common.roadwork.value.fromArray(profile,1);
 for(const period of periods){
   const show=year>=period.from&&year<period.to;
   if(period.visible===show)continue;
   period.visible=show;
   for(const obj of period.objects)obj.visible=show;
   shadowsDirty=true
 }
}

const evidence={
 1970:'Town photos · Apr 1970',
 1988:'Designation · inferred scene',
 1989:'Regional satellite · 9 Jan',
 1994:'Regional satellite · 7 Jan',
 2011:'Photo reference · 11 Jun',
 2015:'Regional road opening · 28 Apr',
 2025:'Photo reference · 24 Jan',
 2026:'Photo report · 22 Feb 2026'
};
const firstYear=1970,lastYear=2026,yearPins=[1970,1988,2011,2026],slider=$('scrub');
let year=1988,playing=false,lastStep=null;
function showYear(next){
 year=clamp(Math.round(next),firstYear,lastYear);
 const status=evidence[year]||'Inferred reconstruction';
 $('year').textContent=year;
 $('evidence').textContent=status;
 slider.value=year;
 slider.style.setProperty('--at',100*(year-firstYear)/(lastYear-firstYear)+'%');
 slider.setAttribute('aria-valuetext',year+', interpretation, '+status);
 for(const n of yearPins)$('y'+n).setAttribute('aria-current',year===n);
 $('prev').disabled=year===firstYear;
 $('next').disabled=year===lastYear;
 setStreet(year);dirty=true
}
function playYears(on){
 playing=on;lastStep=null;
 if(on){
   holdCamera();
   if(year===lastYear)showYear(firstYear)
 }
 const label=on?'Pause years':'Play years';
 $('play').title=label+' (Space)';
 $('play').setAttribute('aria-label',label);
 $('play').setAttribute('aria-pressed',on);
 $('runIcon').setAttribute('d',on?'M9 6v12m6-12v12':'M7 4l12 8-12 8z')
}
function holdCamera(){
 stop();flight=null;hintOff()
}
function seek(next){
 playYears(false);holdCamera();showYear(next)
}
function tickYears(t){
 // Slow renderers dwell longer instead of skipping unseen years.
 if(!playing)return;
 if(lastStep===null)lastStep=t;
 if(t-lastStep>=550){
   lastStep=t;showYear(year+1);
   if(year===lastYear)playYears(false)
 }
}
function timeline(){
 for(const n of yearPins)$('y'+n).onclick=()=>seek(n);
 for(const n of Object.keys(evidence))$('ref'+n).onclick=()=>{$('story').close();seek(+n)};
 $('prev').onclick=()=>seek(year-1);
 $('next').onclick=()=>seek(year+1);
 $('play').onclick=()=>playYears(!playing);
 slider.onpointerdown=()=>{playYears(false);holdCamera()};
 slider.oninput=()=>seek(+slider.value);
 showYear(1988)
}
