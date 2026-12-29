(function(){
  if(document.getElementById("weatherPage")) return;
  const css = "#weatherPage{color:#f3f5f7}#weatherPage .wxhero{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:22px;border-radius:20px;background:linear-gradient(120deg,#26394a,#202630);border:1px solid #3b4a58;margin:16px 0}#weatherPage .wxtemp{font-size:58px;font-weight:850}#weatherPage .wxmuted{color:#aeb9c4}#weatherPage .wxgrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:12px 0}#weatherPage .wxcard{background:#252e38;border:1px solid #3a4652;border-radius:15px;padding:13px}#weatherPage .wxval{font-size:19px;font-weight:800;margin-top:6px}#weatherPage .wxactivity{display:grid;grid-template-columns:112px 1fr;gap:16px;align-items:center;background:#202b35;border:1px solid #3b4a58;border-radius:18px;padding:16px}#weatherPage .wxgauge{width:100px;height:100px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(#82e84c var(--score,60%),#35424d 0);position:relative}#weatherPage .wxgauge:before{content:'';position:absolute;inset:9px;border-radius:50%;background:#202b35}#weatherPage .wxgauge b{position:relative;font-size:25px}#weatherPage .wxalert{border:2px solid #83e849;background:#1d382d;border-radius:15px;padding:14px;margin:14px 0}#weatherPage .wxhours{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:7px}#weatherPage .wxhour{background:#202a35;border:1px solid #354250;border-radius:12px;padding:9px 3px;text-align:center}#weatherPage .wxbtn{border:0;border-radius:11px;padding:10px 14px;background:#a9e83d;color:#17212b;font-weight:800;margin:4px}#weatherPage .wxbtn.alt{background:#34414d;color:#e8eef2}@media(max-width:560px){#weatherPage .wxgrid{gap:6px}#weatherPage .wxcard{padding:9px}#weatherPage .wxval{font-size:16px}#weatherPage .wxactivity{grid-template-columns:92px 1fr;gap:10px;padding:12px}#weatherPage .wxgauge{width:84px;height:84px}#weatherPage .wxhours{gap:5px}}";
  const style=document.createElement("style");style.textContent=css;document.head.appendChild(style);
  const side=document.getElementById("sideNav"), mobile=document.getElementById("mobileNav"), content=document.querySelector(".content");
  if(!content){console.error("My Fisher App: no se encontró .content");return;}
  if(side) side.insertAdjacentHTML("beforeend",'<button data-page="weather"><span class="ico">☀</span>Tiempo y actividad</button>');
  if(mobile) mobile.insertAdjacentHTML("beforeend",'<button data-page="weather"><span>☀</span>Tiempo</button>');
  content.insertAdjacentHTML("beforeend",'<section class="page" id="weatherPage"><div class="eyebrow">Condiciones para tu próxima jornada</div><h1 class="heading">Tiempo y actividad</h1><p class="sub" id="wxplace">Consulta la meteorología de tu zona.</p><button class="wxbtn" id="wxlocate">⌖ Usar mi ubicación</button><button class="wxbtn alt" id="wxrefresh">↻ Actualizar información</button><p class="wxmuted" id="wxstatus">Pulsa usar mi ubicación para cargar la previsión.</p><div class="wxhero"><div><div class="wxmuted">Previsión actual</div><div class="wxtemp" id="wxtemp">--°C</div><b id="wxcondition">Esperando ubicación</b></div><div style="text-align:right"><div class="wxmuted">Máx. / Mín.</div><b id="wxmaxmin">--° / --°</b><div style="font-size:34px" id="wxicon">🌤️</div></div></div><div class="wxgrid"><div class="wxcard"><span class="wxmuted">♧ Viento</span><div class="wxval" id="wxwind">-- km/h</div><small class="wxmuted" id="wxdir">--</small></div><div class="wxcard"><span class="wxmuted">◉ Presión</span><div class="wxval" id="wxpressure">-- hPa</div><small class="wxmuted">Atmosférica</small></div><div class="wxcard"><span class="wxmuted">☂ Lluvia</span><div class="wxval" id="wxrain">-- %</div><small class="wxmuted">Probabilidad</small></div></div><div class="wxcard" style="margin:14px 0"><label for="wxspecies" class="wxmuted">Especie para calcular su actividad</label><select id="wxspecies" style="display:block;width:100%;margin-top:8px;padding:12px;border-radius:10px;background:#202a35;color:#f3f5f7;border:1px solid #465563"><option value="blackbass">Black bass</option><option value="lucio">Lucio</option><option value="lucioperca">Lucioperca</option><option value="carpa">Carpa</option><option value="barbo">Barbo</option><option value="siluro">Siluro</option><option value="trucha">Trucha</option></select></div><div class="wxactivity"><div class="wxgauge" id="wxgauge"><b id="wxscore">--</b></div><div><div class="eyebrow">Actividad estimada</div><h2 id="wxlevel">Pendiente</h2><div class="wxmuted" id="wxtext">Se calculará al cargar la previsión.</div></div></div><div class="wxalert"><b>✓ Consejo de pesca</b><div id="wxalerttext">Carga tu ubicación para consultar las condiciones.</div></div><div class="section-head"><h3>Previsión para las próximas horas</h3></div><div class="wxhours" id="wxhours"><div class="wxhour">--</div><div class="wxhour">--</div><div class="wxhour">--</div><div class="wxhour">--</div><div class="wxhour">--</div></div><p class="wxmuted" style="font-size:12px;line-height:1.5;margin-top:14px">La actividad es una estimación orientativa basada en temperatura del aire, viento y presión; no garantiza picadas. No mostramos temperatura del agua porque no hay una medición fiable para cada ubicación.</p></section>');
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
    const pressureScore=Math.max(35,100-Math.abs(pressure-1013)*2.1);
    const score=Math.round(thermal*.48+seasonal*.27+windScore*.15+pressureScore*.10);
    return Math.max(5,Math.min(98,score));
  }
  async function load(lat,lon){
    $("wxstatus").textContent="Consultando previsión…";
    const url="https://api.open-meteo.com/v1/forecast?latitude="+lat+"&longitude="+lon+"&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m&hourly=temperature_2m,precipitation_probability,precipitation,rain,showers,weather_code,wind_speed_10m,surface_pressure&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum&forecast_days=2&timezone=auto";
    const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),18000);
    let data=null,provider="Open-Meteo",primaryError=null;
    try{
      const response=await fetch(url,{cache:"no-store",signal:controller.signal,headers:{"Cache-Control":"no-cache"}});
      if(!response.ok)throw new Error("HTTP "+response.status);
      data=await response.json();
      if(!data.current||!data.hourly||!data.daily)throw new Error("Respuesta incompleta");
    }catch(error){
      primaryError=error;
      provider="MET Norway";
      try{
        const fallbackUrl="https://api.met.no/weatherapi/locationforecast/2.0/compact?lat="+encodeURIComponent(lat)+"&lon="+encodeURIComponent(lon);
        const fallbackResponse=await fetch(fallbackUrl,{cache:"no-store",signal:controller.signal});
        if(!fallbackResponse.ok)throw new Error("HTTP "+fallbackResponse.status);
        const raw=await fallbackResponse.json(),series=raw.properties&&raw.properties.timeseries;
        if(!Array.isArray(series)||!series.length)throw new Error("Respuesta sin previsión");
        const now=series[0],details=now.data.instant.details,next=now.data.next_1_hours||now.data.next_6_hours||{};
        const localOffset=now.time.slice(19)||"Z";
        const rows=series.slice(0,48).map(item=>{
          const d=item.data.instant.details,p=item.data.next_1_hours||item.data.next_6_hours||item.data.next_12_hours||{},symbol=p.summary&&p.summary.symbol_code||"";
          const code=/thunder/.test(symbol)?95:/snow/.test(symbol)?71:/rain|sleet/.test(symbol)?61:/fog/.test(symbol)?45:/cloud/.test(symbol)?3:0;
          return {time:item.time.slice(0,19),temp:Number(d.air_temperature),prob:Number(p.details&&p.details.probability_of_precipitation||0),mm:Number(p.details&&p.details.precipitation_amount||0),code,wind:Number(d.wind_speed_10m)*3.6,pressure:Number(d.air_pressure_at_sea_level)};
        });
        const dayRows=series.filter(item=>item.time.slice(0,10)===now.time.slice(0,10)),temps=dayRows.map(item=>Number(item.data.instant.details.air_temperature));
        data={current:{time:now.time.slice(0,19),temperature_2m:Number(details.air_temperature),weather_code:0,surface_pressure:Number(details.air_pressure_at_sea_level),wind_speed_10m:Number(details.wind_speed_10m)*3.6,wind_direction_10m:Number(details.wind_from_direction),precipitation:Number(next.details&&next.details.precipitation_amount||0)},hourly:{time:rows.map(x=>x.time),temperature_2m:rows.map(x=>x.temp),precipitation_probability:rows.map(x=>x.prob),precipitation:rows.map(x=>x.mm),weather_code:rows.map(x=>x.code),wind_speed_10m:rows.map(x=>x.wind),surface_pressure:rows.map(x=>x.pressure)},daily:{temperature_2m_max:[Math.max(...temps)],temperature_2m_min:[Math.min(...temps)]}};
      }catch(fallbackError){
        provider="wttr.in";
        try{
          const wttr=await fetch("https://wttr.in/"+encodeURIComponent(lat+","+lon)+"?format=j1",{cache:"no-store",signal:controller.signal});
          if(!wttr.ok)throw new Error("HTTP "+wttr.status);
          const raw=await wttr.json(),c=raw.current_condition&&raw.current_condition[0],day=raw.weather&&raw.weather[0];
          if(!c||!day||!Array.isArray(day.hourly))throw new Error("Respuesta incompleta");
          const hours=[];
          (raw.weather||[]).slice(0,2).forEach(d=>(d.hourly||[]).forEach(h=>{
            const hh=String(Math.floor(Number(h.time||0)/100)).padStart(2,"0");
            hours.push({time:d.date+"T"+hh+":00:00",temperature_2m:Number(h.tempC),precipitation_probability:Number(h.chanceofrain||0),precipitation:Number(h.precipMM||0),weather_code:Number(h.weatherCode||0),wind_speed_10m:Number(h.windspeedKmph||0),surface_pressure:Number(h.pressure||c.pressure)});
          }));
          const currentTime=new Date(),currentHour=currentTime.getHours(),nearest=hours.reduce((best,item)=>Math.abs(new Date(item.time).getHours()-currentHour)<Math.abs(new Date(best.time).getHours()-currentHour)?item:best,hours[0]);
          const ordered=hours.sort((x,y)=>new Date(x.time)-new Date(y.time));
          data={current:{time:currentTime.toISOString(),temperature_2m:Number(c.temp_C),weather_code:Number(c.weatherCode||0),surface_pressure:Number(c.pressure),wind_speed_10m:Number(c.windspeedKmph),wind_direction_10m:Number(c.winddirDegree),precipitation:Number(c.precipMM||0)},hourly:{time:ordered.map(x=>x.time),temperature_2m:ordered.map(x=>x.temperature_2m),precipitation_probability:ordered.map(x=>x.precipitation_probability),precipitation:ordered.map(x=>x.precipitation),weather_code:ordered.map(x=>x.weather_code),wind_speed_10m:ordered.map(x=>x.wind_speed_10m),surface_pressure:ordered.map(x=>x.surface_pressure)},daily:{temperature_2m_max:[Number(day.maxtempC)],temperature_2m_min:[Number(day.mintempC)]}};
        }catch(lastError){
          throw new Error("No se pudo conectar con los servicios meteorológicos. Open-Meteo: "+(primaryError&&primaryError.message||"fallo")+"; MET Norway: "+(fallbackError&&fallbackError.message||"fallo")+"; wttr.in: "+(lastError&&lastError.message||"fallo"));
        }
      }
    }finally{clearTimeout(timeout);}
    const current=data.current;
    const times=data.hourly.time||[],temperatures=data.hourly.temperature_2m||[],probabilities=data.hourly.precipitation_probability||[],amounts=data.hourly.precipitation||[],codes=data.hourly.weather_code||[];
    const currentTime=new Date(current.time||Date.now());
    let hourIndex=times.findIndex(t=>new Date(t).getHours()===currentTime.getHours()&&new Date(t).toDateString()===currentTime.toDateString());
    if(hourIndex<0)hourIndex=0;
    const [description,icon]=weather(current.weather_code);
    const maxTemp=Number(data.daily.temperature_2m_max?.[0]??current.temperature_2m),minTemp=Number(data.daily.temperature_2m_min?.[0]??current.temperature_2m);
    $("wxstatus").textContent="Actualizado · "+provider+" · "+currentTime.toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit"});
    $("wxtemp").textContent=Math.round(current.temperature_2m)+"°C";$("wxcondition").textContent=description;$("wxicon").textContent=icon;
    $("wxmaxmin").textContent=Math.round(maxTemp)+"° / "+Math.round(minTemp)+"°";
    const winds=data.hourly.wind_speed_10m||[],cw=Number(current.wind_speed_10m),fallback=winds.find(v=>Number.isFinite(Number(v))&&Number(v)>=0);
    const windValue=Number.isFinite(cw)&&cw>=0?cw:(fallback!==undefined?Number(fallback):null);
    $("wxwind").textContent=windValue===null?"Sin datos":Math.round(windValue)+" km/h";$("wxdir").textContent=Number.isFinite(Number(current.wind_direction_10m))?compass(Number(current.wind_direction_10m)):"Dirección no disponible";
    $("wxpressure").textContent=Math.round(Number(current.surface_pressure||1013))+" hPa";
    const rainNow=Number(current.precipitation||0),rainChance=Number(probabilities[hourIndex]??0);
    $("wxrain").textContent=rainChance+" % · "+rainNow.toFixed(1)+" mm";
    const selected=$("wxspecies").value,points=seasonalActivity(selected,Number(current.temperature_2m),windValue===null?8:windValue,Number(current.surface_pressure||1013),currentTime),level=points>=72?"Alta":points>=48?"Moderada":"Baja";
    $("wxscore").textContent=points;$("wxgauge").style.setProperty("--score",points+"%");$("wxlevel").textContent=level;
    const names={blackbass:"Black bass",lucio:"Lucio",lucioperca:"Lucioperca",carpa:"Carpa",barbo:"Barbo",siluro:"Siluro",trucha:"Trucha"};
    $("wxtext").textContent=names[selected]+": estimación orientativa según época del año, temperatura, viento y presión. "+(level==="Alta"?"Época y condiciones relativamente favorables.":level==="Moderada"?"Actividad intermedia; ajusta horario y profundidad.":"Época o condiciones menos favorables.");
    $("wxalerttext").textContent=level==="Alta"?"Para "+names[selected]+", época y condiciones favorables según la estimación.":level==="Moderada"?"Para "+names[selected]+", condiciones intermedias. Revisa la previsión por horas.":"Para "+names[selected]+", época o condiciones menos favorables. Comprueba más tarde.";
    const upcoming=times.map((time,i)=>({time,temp:temperatures[i],prob:probabilities[i]??0,mm:amounts[i]??0,code:codes[i]??0})).filter(x=>new Date(x.time)>=currentTime).slice(0,6);
    $("wxhours").innerHTML=upcoming.map(x=>{const date=new Date(x.time),emoji=hourlyIcon(x.code,date,lat,lon);return '<div class="wxhour"><b>'+date.toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit"})+'</b><div style="font-size:23px;margin:6px 0">'+emoji+'</div><b>'+Math.round(Number(x.temp))+'°C</b><small class="wxmuted" style="display:block">'+(Number(x.mm)>=0.1?'Lluvia '+Number(x.mm).toFixed(1)+' mm':Math.round(Number(x.prob))+'% prob.')+'</small></div>';}).join("")||'<div class="wxhour">Sin datos horarios</div>';
    $("wxplace").textContent="Previsión para tu ubicación";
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