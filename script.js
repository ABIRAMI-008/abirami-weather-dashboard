const $=id=>document.getElementById(id);
const look=c=>c===0?['☀️','Clear']:c<=3?['⛅','Cloudy']:c<=48?['🌫️','Fog']:c<=67?['🌧️','Rain']:c<=77?['❄️','Snow']:c<=82?['🌦️','Showers']:c<=86?['🌨️','Snow showers']:['⛈️','Thunderstorm'];
const get=async u=>{const r=await fetch(u);if(!r.ok)throw Error('Weather service unavailable. Try again.');return r.json()};
async function load(city){
  $('status').textContent='Loading…';
  try{
    const g=await get('https://geocoding-api.open-meteo.com/v1/search?count=1&name='+encodeURIComponent(city));
    if(!g.results)throw Error('City not found. Check the spelling.');
    const p=g.results[0];
    const w=await get(`https://api.open-meteo.com/v1/forecast?latitude=${p.latitude}&longitude=${p.longitude}&current=temperature_2m,weather_code,relative_humidity_2m,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=6`);
    const [i,t]=look(w.current.weather_code);
    $('now').innerHTML=`<p class="big">${i} ${Math.round(w.current.temperature_2m)}°C</p><p id="place"></p>`;
    $('place').textContent=`${t} in ${p.name}, ${p.country||''}. Humidity ${w.current.relative_humidity_2m}%, wind ${w.current.wind_speed_10m} km/h`;
    $('days').innerHTML=w.daily.time.slice(1).map((d,k)=>{const n=k+1,[ic,tx]=look(w.daily.weather_code[n]);
      return `<div class="card"><b>${new Date(d+'T00:00').toLocaleDateString('en-IN',{weekday:'short'})}</b><p class="big">${ic}</p><p>${tx}</p><p>${Math.round(w.daily.temperature_2m_max[n])}° / ${Math.round(w.daily.temperature_2m_min[n])}°</p></div>`}).join('');
    $('status').textContent='';
  }catch(e){$('status').textContent=e.message;$('now').innerHTML=$('days').innerHTML=''}
}
$('f').onsubmit=e=>{e.preventDefault();load($('c').value.trim())};
load($('c').value);
