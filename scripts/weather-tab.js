(function(){
  if(document.getElementById("weatherPage")) return;
  const css = "#weatherPage{color:#f3f5f7}#weatherPage .wxhero{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:22px;border-radius:20px;background:linear-gradient(120deg,#26394a,#202630);border:1px solid #3b4a58;margin:16px 0}#weatherPage .wxtemp{font-size:58px;font-weight:850}#weatherPage .wxmuted{color:#aeb9c4}#weatherPage .wxgrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:12px 0}#weatherPage .wxcard{background:#252e38;border:1px solid #3a4652;border-radius:15px;padding:13px}#weatherPage .wxval{font-size:19px;font-weight:800;margin-top:6px}#weatherPage .wxactivity{display:grid;grid-template-columns:112px 1fr;gap:16px;align-items:center;background:#202b35;border:1px solid #3b4a58;border-radius:18px;padding:16px}#weatherPage .wxgauge{width:100px;height:100px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(#82e84c var(--score,60%),#35424d 0);position:relative}#weatherPage .wxgauge:before{content:'';position:absolute;inset:9px;border-radius:50%;background:#202b35}#weatherPage .wxgauge b{position:relative;font-size:25px}#weatherPage .wxalert{border:2px solid #83e849;background:#1d382d;border-radius:15px;padding:14px;margin:14px 0}#weatherPage .wxhours{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:7px}#weatherPage .wxhour{background:#202a35;border:1px solid #354250;border-radius:12px;padding:9px 3px;text-align:center}#weatherPage .wxbtn{border:0;border-radius:11px;padding:10px 14px;background:#a9e83d;color:#17212b;font-weight:800;margin:4px}#weatherPage .wxbtn.alt{background:#34414d;color:#e8eef2}@media(max-width:560px){#weatherPage .wxgrid{gap:6px}#weatherPage .wxcard{padding:9px}#weatherPage .wxval{font-size:16px}#weatherPage .wxactivity{grid-template-columns:92px 1fr;gap:10px;padding:12px}#weatherPage .wxgauge{width:84px;height:84px}#weatherPage .wxhours{gap:5px}}";
  const style=document.createElement("style");style.textContent=css;document.head.appendChild(style);
  const side=document.getElementById("sideNav"), mobile=document.getElementById("mobileNav"), content=document.querySelector(".content");
  if(!content){console.error("My Fisher App: no se encontró .content");return;}
  if(side) side.insertAdjacentHTML("beforeend",'<button data-page="weather"><span class="ico">☀</span>Tiempo y actividad</button>');
  if(mobile) mobile.insertAdjacentHTML("beforeend",'<button data-page="weather"><span>☀</span>Tiempo</button>');
  content.insertAdjacentHTML("beforeend",'<section class="page" id="weatherPage"><div class="eyebrow">Condiciones para tu próxima jornada</div><h1 class="heading">Tiempo y actividad</h1><p class="sub" id="wxplace">Consulta la meteorología de tu zona.</p><button class="wxbtn" id="wxlocate">⌖ Usar mi ubicación</button><button class="wxbtn alt" id="wxrefresh">↻ Actualizar</button><p class="wxmuted" id="wxstatus">Pulsa usar mi ubicación para cargar la previsión.</p><div class="wxhero"><div><div class="wxmuted">Previsión actual</div><div class="wxtemp" id="wxtemp">--°C</div><b id="wxcondition">Esperando ubicación</b></div><div style="text-align:right"><div class="wxmuted">Máx. / Mín.</div><b id="wxmaxmin">--° / --°</b><div style="font-size:34px" id="wxicon">🌤️</div></div></div><div class="wxgrid"><div class="wxcard"><span class="wxmuted">♧ Viento</span><div class="wxval" id="wxwind">-- km/h</div><small class="wxmuted" id="wxdir">--</small></div><div class="wxcard"><span class="wxmuted">◉ Presión</span><div class="wxval" id="wxpressure">-- hPa</div><small class="wxmuted">Atmosférica</small></div><div class="wxcard"><span class="wxmuted">☂ Lluvia</span><div class="wxval" id="wxrain">-- %</div><small class="wxmuted">Probabilidad</small></div></div><div class="wxactivity"><div class="wxgauge" id="wxgauge"><b id="wxscore">--</b></div><div><div class="eyebrow">Actividad estimada</div><h2 id="wxlevel">Pendiente</h2><div class="wxmuted" id="wxtext">Se calculará al cargar la previsión.</div></div></div><div class="wxalert"><b>✓ Consejo de pesca</b><div id="wxalerttext">Carga tu ubicación para consultar las condiciones.</div></div><div class="section-head"><h3>Previsión para las próximas horas</h3></div><div class="wxhours" id="wxhours"><div class="wxhour">--</div><div class="wxhour">--</div><div class="wxhour">--</div><div class="wxhour">--</div><div class="wxhour">--</div></div><p class="wxmuted" style="font-size:12px;line-height:1.5;margin-top:14px">La actividad es una estimación orientativa basada en temperatura del aire, viento y presión; no garantiza picadas. No mostramos temperatura del agua porque no hay una medición fiable para cada ubicación.</p></section>');
  const $=id=>document.getElementById(id);let coords=null;
  function weather(code){if(code===0)return ["Despejado","☀️"];if(code===1||code===2)return ["Parcialmente nuboso","🌤️"];if(code===3)return ["Nublado","☁️"];if(code===45||code===48)return ["Niebla","🌫️"];if(code>=51&&code<=82)return ["Lluvia","🌧️"];if(code>=95)return ["Tormenta","⛈️"];return ["Variable","🌤️"];}
  function compass(deg){return ["N","NE","E","SE","S","SO","O","NO"][Math.round((deg||0)/45)%8];}
  function activity(t,w,p){const value=55+Math.max(-12,Math.min(15,(t-16)*1.3))-Math.max(0,w-12)*1.25+Math.max(-8,Math.min(8,(p-1013)*0.65));return Math.max(5,Math.min(98,Math.round(value)));}
  async function load(lat,lon){
    $("wxstatus").textContent="Consultando previsión…";
    const url="https://api.open-meteo.com/v1/forecast?latitude="+lat+"&longitude="+lon+"&current=temperature_2m,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m&hourly=temperature_2m,precipitation_probability,weather_code&daily=temperature_2m_max,temperature_2m_min&forecast_days=1&timezone=auto";
    const response=await fetch(url);if(!response.ok)throw new Error("No se pudo obtener la previsión meteorológica.");
    const data=await response.json(),current=data.current,[description,icon]=weather(current.weather_code);
    $("wxstatus").textContent="Actualizado · "+new Date(current.time).toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit"});
    $("wxtemp").textContent=Math.round(current.temperature_2m)+"°C";$("wxcondition").textContent=description;$("wxicon").textContent=icon;
    $("wxmaxmin").textContent=Math.round(data.daily.temperature_2m_max[0])+"° / "+Math.round(data.daily.temperature_2m_min[0])+"°";
    $("wxwind").textContent=Math.round(current.wind_speed_10m)+" km/h";$("wxdir").textContent=compass(current.wind_direction_10m);
    $("wxpressure").textContent=Math.round(current.surface_pressure)+" hPa";$("wxrain").textContent=(data.hourly.precipitation_probability[0]??0)+" %";
    const points=activity(current.temperature_2m,current.wind_speed_10m,current.surface_pressure),level=points>=72?"Alta":points>=48?"Moderada":"Baja";
    $("wxscore").textContent=points;$("wxgauge").style.setProperty("--score",points+"%");$("wxlevel").textContent=level;
    $("wxtext").textContent=level==="Alta"?"Condiciones que pueden resultar favorables.":level==="Moderada"?"Condiciones variables; adapta horario y técnica.":"Las condiciones pueden ser poco favorables.";
    $("wxalerttext").textContent=level==="Alta"?"¡Buenas condiciones! Puede ser un buen momento para plantear una salida.":level==="Moderada"?"Condiciones aceptables. Revisa viento y lluvia antes de salir.":"No parecen las mejores condiciones. Comprueba de nuevo más tarde.";
    let start=data.hourly.time.findIndex(time=>new Date(time)>=new Date(current.time));if(start<0)start=0;
    $("wxhours").innerHTML=data.hourly.time.slice(start,start+5).map((time,index)=>{const n=start+index,[label,emoji]=weather(data.hourly.weather_code[n]);return '<div class="wxhour"><b>'+new Date(time).toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit"})+'</b><div style="font-size:23px;margin:6px 0">'+emoji+'</div><b>'+Math.round(data.hourly.temperature_2m[n])+'°C</b><small class="wxmuted">'+(data.hourly.precipitation_probability[n]??0)+'% lluvia</small></div>';}).join("");
    $("wxplace").textContent="Previsión para tu ubicación";
  }
  async function locate(){
    $("wxstatus").textContent="Solicitando permiso de ubicación…";
    try{
      const native=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.WeatherLocation;
      let latitude,longitude;
      if(native&&typeof native.getCurrentLocation==="function"){
        const result=await native.getCurrentLocation();
        latitude=result.latitude;longitude=result.longitude;
      }else if(navigator.geolocation){
        const position=await new Promise((resolve,reject)=>navigator.geolocation.getCurrentPosition(resolve,reject,{enableHighAccuracy:true,timeout:20000,maximumAge:300000}));
        latitude=position.coords.latitude;longitude=position.coords.longitude;
      }else{
        throw new Error("Este dispositivo no permite acceder a la ubicación.");
      }
      coords=[latitude,longitude];
      await load(latitude,longitude);
    }catch(error){
      const msg=error&&error.message?error.message:"No se pudo obtener la ubicación.";
      $("wxstatus").textContent=msg;
      console.warn("Tiempo y actividad: ubicación no disponible",error);
    }
  }
  $("wxlocate").addEventListener("click",locate);$("wxrefresh").addEventListener("click",()=>coords?load(coords[0],coords[1]).catch(error=>$("wxstatus").textContent=error.message):locate());
  function openWeather(button){
    document.querySelectorAll(".page").forEach(page=>page.classList.remove("active"));$("weatherPage").classList.add("active");
    document.querySelectorAll("[data-page]").forEach(item=>item.classList.toggle("active",item===button));
    const crumb=document.querySelector(".crumb");if(crumb)crumb.textContent="Tiempo y actividad";
    if(!coords)locate();else load(coords[0],coords[1]).catch(error=>$("wxstatus").textContent=error.message);
    window.scrollTo({top:0,behavior:"smooth"});
  }
  document.addEventListener("click",event=>{const button=event.target.closest('[data-page="weather"]');if(!button)return;event.preventDefault();event.stopPropagation();event.stopImmediatePropagation();openWeather(button);},true);
})();