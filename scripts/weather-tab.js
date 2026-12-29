(function(){
  if(document.getElementById("weatherPage")) return;
  const css = "#weatherPage{color:#f3f5f7}#weatherPage .wxhero{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:22px;border-radius:20px;background:linear-gradient(120deg,#26394a,#202630);border:1px solid #3b4a58;margin:16px 0}#weatherPage .wxtemp{font-size:58px;font-weight:850}#weatherPage .wxmuted{color:#aeb9c4}#weatherPage .wxgrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:12px 0}#weatherPage .wxcard{background:#252e38;border:1px solid #3a4652;border-radius:15px;padding:13px}#weatherPage .wxval{font-size:19px;font-weight:800;margin-top:6px}#weatherPage .wxactivity{display:grid;grid-template-columns:112px 1fr;gap:16px;align-items:center;background:#202b35;border:1px solid #3b4a58;border-radius:18px;padding:16px}#weatherPage .wxgauge{width:100px;height:100px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(#82e84c var(--score,60%),#35424d 0);position:relative}#weatherPage .wxgauge:before{content:'';position:absolute;inset:9px;border-radius:50%;background:#202b35}#weatherPage .wxgauge b{position:relative;font-size:25px}#weatherPage .wxalert{border:2px solid #83e849;background:#1d382d;border-radius:15px;padding:14px;margin:14px 0}#weatherPage .wxhours{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:7px}#weatherPage .wxhour{background:#202a35;border:1px solid #354250;border-radius:12px;padding:9px 3px;text-align:center}#weatherPage .wxbtn{border:0;border-radius:11px;padding:10px 14px;background:#a9e83d;color:#17212b;font-weight:800;margin:4px}#weatherPage .wxbtn.alt{background:#34414d;color:#e8eef2}@media(max-width:560px){#weatherPage .wxgrid{gap:6px}#weatherPage .wxcard{padding:9px}#weatherPage .wxval{font-size:16px}#weatherPage .wxactivity{grid-template-columns:92px 1fr;gap:10px;padding:12px}#weatherPage .wxgauge{width:84px;height:84px}#weatherPage .wxhours{gap:5px}}";
  const style=document.createElement("style");style.textContent=css;document.head.appendChild(style);
  const side=document.getElementById("sideNav"), mobile=document.getElementById("mobileNav"), content=document.querySelector(".content");
  if(!content){console.error("My Fisher App: no se encontró .content");return;}
  if(side) side.insertAdjacentHTML("beforeend",'<button data-page="weather"><span class="ico">☀</span>Tiempo y actividad</button>');
  if(mobile) mobile.insertAdjacentHTML("beforeend",'<button data-page="weather"><span>☀</span>Tiempo</button>');
  content.insertAdjacentHTML("beforeend",'<section class="page" id="weatherPage"><div class="eyebrow">Condiciones para tu próxima jornada</div><h1 class="heading">Tiempo y actividad</h1><p class="sub" id="wxplace">Consulta la meteorología de tu zona.</p><button class="wxbtn" id="wxlocate">⌖ Usar mi ubicación</button><button class="wxbtn alt" id="wxrefresh">↻ Actualizar información</button><p class="wxmuted" id="wxstatus">Pulsa usar mi ubicación para cargar la previsión.</p><div class="wxhero"><div><div class="wxmuted">Previsión actual</div><div class="wxtemp" id="wxtemp">--°C</div><b id="wxcondition">Esperando ubicación</b></div><div style="text-align:right"><div class="wxmuted">Máx. / Mín.</div><b id="wxmaxmin">--° / --°</b><div style="font-size:34px" id="wxicon">🌤️</div></div></div><div class="wxgrid"><div class="wxcard"><span class="wxmuted">♧ Viento</span><div class="wxval" id="wxwind">-- km/h</div><small class="wxmuted" id="wxdir">--</small></div><div class="wxcard"><span class="wxmuted">◉ Presión</span><div class="wxval" id="wxpressure">-- hPa</div><small class="wxmuted">Atmosférica</small></div><div class="wxcard"><span class="wxmuted">♨ Humedad</span><div class="wxval" id="wxhumidity">-- %</div><small class="wxmuted">Relativa</small></div><div class="wxcard"><span class="wxmuted">☂ Lluvia</span><div class="wxval" id="wxrain">-- %</div><small class="wxmuted">Probabilidad</small></div></div><div class="wxcard" style="margin:14px 0"><label for="wxspecies" class="wxmuted">Especie para calcular su actividad</label><select id="wxspecies" style="display:block;width:100%;margin-top:8px;padding:12px;border-radius:10px;background:#202a35;color:#f3f5f7;border:1px solid #465563"><option value="blackbass">Black bass</option><option value="lucio">Lucio</option><option value="lucioperca">Lucioperca</option><option value="carpa">Carpa</option><option value="barbo">Barbo</option><option value="siluro">Siluro</option><option value="trucha">Trucha</option></select></div><div class="wxactivity"><div class="wxgauge" id="wxgauge"><b id="wxscore">--</b></div><div><div class="eyebrow">Actividad estimada</div><h2 id="wxlevel">Pendiente</h2><div class="wxmuted" id="wxtext">Se calculará al cargar la previsión.</div></div></div><div class="wxalert"><b>✓ Consejo de pesca</b><div id="wxalerttext">Carga tu ubicación para consultar las condiciones.</div></div><div class="section-head"><h3>Previsión para las próximas horas</h3></div><div class="wxhours" id="wxhours"><div class="wxhour">--</div><div class="wxhour">--</div><div class="wxhour">--</div><div class="wxhour">--</div><div class="wxhour">--</div></div><p class="wxmuted" style="font-size:12px;line-height:1.5;margin-top:14px">La actividad es una estimación orientativa basada en temperatura del aire, viento y presión; no garantiza picadas. No mostramos temperatura del agua porque no hay una medición fiable para cada ubicación.</p><p class="wxmuted" style="font-size:11px;line-height:1.5;margin-top:8px">Datos meteorológicos: <a href="https://www.7timer.info/doc.php" target="_blank" rel="noopener" style="color:#b7ed39">7Timer</a>. Probabilidad de lluvia: <a href="https://www.freeweatherapi.org/" target="_blank" rel="noopener" style="color:#b7ed39">Weather data by freeweatherapi.org</a> · Licencia CC BY 4.0.</p></section>');
  const $=id=>document.getElementById(id);let coords=null;
  function weather(code){if(code===0)return ["Despejado","☀️"];if(code===1||code===2)return ["Parcialmente nuboso","🌤️"];if(code===3)return ["Nublado","☁️"];if(code===45||code===48)return ["Niebla","🌫️"];if(code>=51&&code<=82)return ["Lluvia","🌧️"];if(code>=95)return ["Tormenta","⛈️"];return ["Variable","🌤️"];}
  function compass(deg){return ["N","NE","E","SE","S","SO","O","NO"][Math.round((deg||0)/45)%8];}
  // Amanecer y anochecer aproximados, recalculados para cada fecha y ubicación.
  function solarTimes(date,lat,lon){
    const start=new Date(date.getFullYear(),0,0),day=Math.floor((date-start)/86400000),g=2*Math.PI/365*(day-1);
    const eq=229.18*(0.000075+0.001868*Math.cos(g)-0.032077*Math.sin(g)-0.014615*Math.cos(2*g)-0.040849*Math.sin(2*g));
    const dec=0.006918-0.399912*Math.cos(g)+0.070257*Math.sin(g)-0.006758*Math.cos(2*g)+0.000907*Math.sin(2*g)-0.002697*Math.cos(3*g)+0.00148*Math.sin(3*g);
    const lr=lat*Math.PI/180,ch=Math.cos(90.833*Math.PI/180)/(Math.cos(lr)*Math.cos(dec))-Math.tan(lr)*Math.tan(dec);
    if(ch>=1)return {rise:Infinity,set:-Infinity}; if(ch<=-1)return {rise:-Infinity,set:Infinity};
    const ha=Math.acos(ch)*180/Math.PI*4,noon=720-4*lon-eq-date.getTimezoneOffset()*-1;
    return {rise:noon-ha,set:noon+ha};
  }
  function hourlyIcon(code,date,lat,lon){
    const [,dayIcon]=weather(Number(code)||0),solar=solarTimes(date,lat,lon),m=date.getHours()*60+date.getMinutes(),night=m<solar.rise||m>=solar.set;
    if(night&&Number(code)===0)return "🌙";
    if(night&&(Number(code)===1||Number(code)===2))return "☁️🌙";
    return dayIcon;
  }
  function seasonalActivity(species,temp,wind,pressure,date){
    const month=date.getMonth()+1;
    const seasons={blackbass:[3,4,5,6,9,10],lucio:[2,3,4,10,11,12],lucioperca:[3,4,5,9,10,11],carpa:[4,5,6,7,8,9],barbo:[4,5,6,7,9,10],siluro:[5,6,7,8,9],trucha:[3,4,5,6,9,10]};
    const ranges={blackbass:[16,26],lucio:[8,18],lucioperca:[10,20],carpa:[18,28],barbo:[15,25],siluro:[20,30],trucha:[8,16]};
    const [low,high]=ranges[species]||[14,24];
    const midpoint=(low+high)/2,half=(high-low)/2;
    const thermal=Math.max(0,100-Math.abs(temp-midpoint)/half*58);
    const seasonal=(seasons[species]||[]).includes(month)?100:58;
    const windScore=Math.max(25,100-Math.max(0,wind-8)*4.2);
    const hasPressure=pressure!==null&&pressure!==undefined&&Number.isFinite(Number(pressure));
    const pressureScore=hasPressure?Math.max(35,100-Math.abs(Number(pressure)-1013)*2.1):0;
    const score=Math.round(hasPressure?thermal*.48+seasonal*.27+windScore*.15+pressureScore*.10:thermal*.53+seasonal*.30+windScore*.17);
    return Math.max(5,Math.min(98,score));
  }
  function dateKey(date){
    return date.getFullYear()+"-"+String(date.getMonth()+1).padStart(2,"0")+"-"+String(date.getDate()).padStart(2,"0");
  }
  function pointTime(init,timepoint){
    const value=String(init||"");
    if(!/^\d{10}$/.test(value))throw new Error("7Timer ha devuelto una fecha no válida.");
    const base=Date.UTC(Number(value.slice(0,4)),Number(value.slice(4,6))-1,Number(value.slice(6,8)),Number(value.slice(8,10)));
    return new Date(base+Number(timepoint||0)*3600000);
  }
  function humidityPercent(raw){
    const text=String(raw===undefined||raw===null?"":raw).trim();
    if(!text)return null;
    if(text.endsWith("%")){
      const direct=Number(text.replace("%",""));
      return Number.isFinite(direct)?Math.max(0,Math.min(100,direct)):null;
    }
    const value=Number(text);
    if(!Number.isFinite(value)||value===-9999)return null;
    const bands={"-4":[0,5],"-3":[5,10],"-2":[10,15],"-1":[15,20],"0":[20,25],"1":[25,30],"2":[30,35],"3":[35,40],"4":[40,45],"5":[45,50],"6":[50,55],"7":[55,60],"8":[60,65],"9":[65,70],"10":[70,75],"11":[75,80],"12":[80,85],"13":[85,90],"14":[90,95],"15":[95,99],"16":[99,100]};
    if(Number.isInteger(value)&&bands[String(value)])return (bands[String(value)][0]+bands[String(value)][1])/2;
    return value>=0&&value<=100?value:null;
  }
  function windInfo(point){
    const wind=point&&point.wind10m?point.wind10m:{};
    const code=Number(wind.speed);
    const ranges={1:[0,1],2:[1,12],3:[12,29],4:[29,39],5:[39,62],6:[62,88],7:[88,117],8:[117,132],9:[132,149],10:[149,166],11:[166,183],12:[183,201],13:[201,220]};
    if(!Number.isFinite(code)||!ranges[code])return {value:null,label:"No disponible"};
    const low=ranges[code][0],high=ranges[code][1];
    const midpoint=(low+high)/2;
    const label=code===1?"Calma · <1 km/h":"Fuerza "+code+" · "+low+"–"+high+" km/h";
    return {value:midpoint,label:label};
  }
  function pressureValue(point){
    const raw=point.msl_pressure!==undefined?point.msl_pressure:(point.pressure!==undefined?point.pressure:point.mslp);
    const value=Number(raw);
    return Number.isFinite(value)&&value>=850&&value<=1100?value:null;
  }
  function weatherCode(point){
    const type=String(point.prec_type||"").toLowerCase(),weatherType=String(point.weather||"").toLowerCase();
    const lifted=Number(point.lifted_index),cloud=Number(point.cloudcover),humidity=humidityPercent(point.rh2m);
    if(weatherType.includes("thunder")||weatherType.startsWith("ts")||lifted<=-6)return 95;
    if(type==="snow"||weatherType.includes("snow"))return 71;
    if(type==="rain"&&Number(point.prec_amount)>0||weatherType.includes("rain")||weatherType.includes("shower"))return 61;
    if(weatherType.includes("humid")||humidity!==null&&humidity>=90&&cloud<=6)return 45;
    if(cloud<=2)return 0;
    if(cloud<=4)return 1;
    if(cloud<=6)return 2;
    return 3;
  }
  function precipitationLabel(point){
    const type=String(point.prec_type||"").toLowerCase(),amount=Number(point.prec_amount);
    if(type==="none"||!Number.isFinite(amount)||amount===0)return "Sin precipitación";
    const ranges={1:"0–0,25 mm/h",2:"0,25–1 mm/h",3:"1–4 mm/h",4:"4–10 mm/h",5:"10–16 mm/h",6:"16–30 mm/h",7:"30–50 mm/h",8:"50–75 mm/h",9:"más de 75 mm/h"};
    const label=ranges[amount]||"Precipitación prevista";
    return (type==="snow"?"Nieve · ":type==="rain"?"Lluvia · ":"Precipitación · ")+label;
  }
  function rainProbability(forecast,targetDate){
    if(!forecast)return null;
    const hours=Array.isArray(forecast.hourly)?forecast.hourly:[];
    let best=null,bestDelta=Infinity;
    for(const item of hours){
      const time=new Date(item.time);
      const probability=Number(item.precipitation_probability);
      if(!Number.isFinite(time.getTime())||!Number.isFinite(probability))continue;
      const delta=Math.abs(time.getTime()-targetDate.getTime());
      if(delta<bestDelta){bestDelta=delta;best=Math.max(0,Math.min(100,probability));}
    }
    if(best!==null&&bestDelta<=2*60*60*1000)return best;
    const days=Array.isArray(forecast.daily)?forecast.daily:[];
    const key=dateKey(targetDate);
    const daily=days.find(item=>String(item.date||"")===key);
    if(daily){
      const probability=Number(daily.precipitation_prob_max!==undefined?daily.precipitation_prob_max:daily.precipitation_probability_max);
      if(Number.isFinite(probability))return Math.max(0,Math.min(100,probability));
    }
    return null;
  }
  async function load(lat,lon){
    $("wxstatus").textContent="Consultando 7Timer y la probabilidad de lluvia…";
    const plugins=window.Capacitor&&window.Capacitor.Plugins;
    const weatherPlugin=plugins&&plugins.WeatherData;
    if(!weatherPlugin||typeof weatherPlugin.getForecast!=="function"){
      throw new Error("No se ha podido acceder al servicio meteorológico de My Fisher App. Abre la aplicación instalada y vuelve a intentarlo.");
    }
    const response=await weatherPlugin.getForecast({lat:lat,lon:lon});
    const seven=response&&response.sevenTimer;
    const rain=response&&response.rainForecast&&response.rainForecast!=="null"?response.rainForecast:null;
    const series=seven&&Array.isArray(seven.dataseries)?seven.dataseries:[];
    if(!series.length)throw new Error("7Timer no ha devuelto datos meteorológicos para esta ubicación.");
    const points=series.map(item=>{
      const time=pointTime(seven.init,item.timepoint);
      const wind=windInfo(item);
      return {
        time:time,
        temp:Number(item.temp2m),
        humidity:humidityPercent(item.rh2m),
        pressure:pressureValue(item),
        wind:wind,
        direction:item.wind10m?item.wind10m.direction:null,
        code:weatherCode(item),
        rainLabel:precipitationLabel(item),
        probability:rainProbability(rain,time)
      };
    }).filter(item=>Number.isFinite(item.temp)&&Number.isFinite(item.time.getTime())).sort((a,b)=>a.time-b.time);
    if(!points.length)throw new Error("7Timer no ha devuelto temperaturas válidas.");
    const now=new Date();
    const current=points.reduce((best,item)=>Math.abs(item.time-now)<Math.abs(best.time-now)?item:best,points[0]);
    const today=points.filter(item=>dateKey(item.time)===dateKey(now));
    const todayTemps=today.map(item=>item.temp);
    const maxTemp=todayTemps.length?Math.max(...todayTemps):current.temp;
    const minTemp=todayTemps.length?Math.min(...todayTemps):current.temp;
    const [description,icon]=weather(current.code);
    const direction=Number(current.direction);
    const directionText=Number.isFinite(direction)?compass(direction):(current.direction?String(current.direction):"Dirección no disponible");
    $("wxstatus").textContent=rain?"Actualizado · 7Timer + Free Weather API · "+now.toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit"}):"Actualizado · 7Timer · Probabilidad de lluvia no disponible";
    $("wxtemp").textContent=Math.round(current.temp)+"°C";
    $("wxcondition").textContent=description;
    $("wxicon").textContent=icon;
    $("wxmaxmin").textContent=Math.round(maxTemp)+"° / "+Math.round(minTemp)+"°";
    $("wxwind").textContent=current.wind.label;
    $("wxdir").textContent=directionText;
    $("wxpressure").textContent=current.pressure===null?"No disponible":Math.round(current.pressure)+" hPa";
    $("wxhumidity").textContent=current.humidity===null?"No disponible":Math.round(current.humidity)+" %";
    $("wxrain").textContent=current.probability===null?"No disponible":Math.round(current.probability)+" % · "+current.rainLabel;
    const selected=$("wxspecies").value;
    const pointsScore=seasonalActivity(selected,current.temp,current.wind.value===null?8:current.wind.value,current.pressure,now);
    const level=pointsScore>=72?"Alta":pointsScore>=48?"Moderada":"Baja";
    $("wxscore").textContent=pointsScore;
    $("wxgauge").style.setProperty("--score",pointsScore+"%");
    $("wxlevel").textContent=level;
    const names={blackbass:"Black bass",lucio:"Lucio",lucioperca:"Lucioperca",carpa:"Carpa",barbo:"Barbo",siluro:"Siluro",trucha:"Trucha"};
    $("wxtext").textContent=names[selected]+": estimación orientativa según época del año, temperatura, viento"+(current.pressure===null?"":" y presión")+". "+(level==="Alta"?"Época y condiciones relativamente favorables.":level==="Moderada"?"Actividad intermedia; ajusta horario y profundidad.":"Época o condiciones menos favorables.");
    $("wxalerttext").textContent=level==="Alta"?"Para "+names[selected]+", época y condiciones favorables según la estimación.":level==="Moderada"?"Para "+names[selected]+", condiciones intermedias. Revisa la previsión por horas.":"Para "+names[selected]+", época o condiciones menos favorables. Comprueba más tarde.";
    const upcoming=points.filter(item=>item.time>=now).slice(0,6);
    $("wxhours").innerHTML=upcoming.map(item=>{
      const emoji=hourlyIcon(item.code,item.time,lat,lon);
      const rainText=item.probability===null?"Prob. no disponible":Math.round(item.probability)+"% prob.";
      const detail=item.rainLabel!=="Sin precipitación"?item.rainLabel:rainText;
      return '<div class="wxhour"><b>'+item.time.toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit"})+'</b><div style="font-size:23px;margin:6px 0">'+emoji+'</div><b>'+Math.round(item.temp)+'°C</b><small class="wxmuted" style="display:block">'+detail+'</small></div>';
    }).join("")||'<div class="wxhour">Sin datos horarios</div>';
    $("wxplace").textContent="Previsión para tu ubicación · modelo 7Timer";
  }
  async function locate(){
    $("wxstatus").textContent="Solicitando permiso de ubicación…";
    try{
      const plugins=window.Capacitor&&window.Capacitor.Plugins;
      let latitude,longitude,locationError=null,obtained=false;
      if(plugins&&plugins.Geolocation){
        try{
          const permission=await plugins.Geolocation.requestPermissions();
          const state=permission&& (permission.location||permission.coarseLocation);
          if(state==="denied") throw new Error("Permiso de ubicación denegado. Actívalo en Ajustes de Android > Aplicaciones > My Fisher App > Permisos.");
          const position=await plugins.Geolocation.getCurrentPosition({enableHighAccuracy:true,timeout:25000,maximumAge:300000});
          latitude=position.coords.latitude;longitude=position.coords.longitude;obtained=true;
        }catch(error){locationError=error;}
      }
      if(!obtained&&plugins&&plugins.WeatherLocation&&typeof plugins.WeatherLocation.getCurrentLocation==="function"){
        try{
          const result=await plugins.WeatherLocation.getCurrentLocation();
          latitude=result.latitude;longitude=result.longitude;obtained=true;
        }catch(error){locationError=error;}
      }
      if(!obtained&&navigator.geolocation){
        try{
          const position=await new Promise((resolve,reject)=>navigator.geolocation.getCurrentPosition(resolve,reject,{enableHighAccuracy:true,timeout:25000,maximumAge:300000}));
          latitude=position.coords.latitude;longitude=position.coords.longitude;obtained=true;
        }catch(error){locationError=error;}
      }
      if(!obtained){
        const detail=locationError&&locationError.message?locationError.message:"Android no ha facilitado la ubicación.";
        throw new Error("No se pudo obtener tu ubicación. Comprueba que el GPS esté activado y concede el permiso a My Fisher App. Detalle: "+detail);
      }
      coords=[latitude,longitude];
      $("wxstatus").textContent="Ubicación obtenida. Conectando con el servicio meteorológico…";
      try{await load(latitude,longitude);}
      catch(error){throw new Error("La ubicación funciona, pero no se pudo conectar con los servicios meteorológicos. Comprueba internet e inténtalo de nuevo. Detalle: "+(error&&error.message?error.message:"Error de conexión"));}
    }catch(error){
      const msg=error&&error.message?error.message:"No se pudo obtener la ubicación.";
      $("wxstatus").textContent=msg;
      console.warn("Tiempo y actividad: error de ubicación o conexión",error);
    }
  }
  $("wxlocate").addEventListener("click",locate);
  $("wxrefresh").addEventListener("click",async()=>{const button=$("wxrefresh");button.disabled=true;button.textContent="Actualizando…";try{if(coords){await load(coords[0],coords[1]);}else{await locate();}}catch(error){$("wxstatus").textContent=error.message||"No se pudo actualizar la información.";}finally{button.disabled=false;button.textContent="↻ Actualizar información";}});
  $("wxspecies").addEventListener("change",()=>{if(coords)load(coords[0],coords[1]).catch(error=>$("wxstatus").textContent=error.message);});
  function openWeather(button){
    document.querySelectorAll(".page").forEach(page=>page.classList.remove("active"));$("weatherPage").classList.add("active");
    document.querySelectorAll("[data-page]").forEach(item=>item.classList.toggle("active",item===button));
    const crumb=document.querySelector(".crumb");if(crumb)crumb.textContent="Tiempo y actividad";
    if(!coords)locate();else load(coords[0],coords[1]).catch(error=>$("wxstatus").textContent=error.message);
    window.scrollTo({top:0,behavior:"smooth"});
  }
  document.addEventListener("click",event=>{const button=event.target.closest('[data-page="weather"]');if(!button)return;event.preventDefault();event.stopPropagation();event.stopImmediatePropagation();openWeather(button);},true);
})();