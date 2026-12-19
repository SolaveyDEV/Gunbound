import { useEffect, useMemo, useState } from 'react'
import { Activity, Crosshair, RotateCcw, Target, Zap, ChevronDown, Save, Info, Sun, Moon } from 'lucide-react'
import { mobiles, simulate, findSolutions, findPowerForAngle, findQuickShots, type Params, type Candidate, type FixedAngleSolution } from './physics'
import MapStage, { type MapPosition } from './MapStage'
import WindCompass from './WindCompass'
import { MAP_CALIBRATIONS, mapDeltaToModelUnits } from './mapCalibration'

const initial = { mobile:'armor', shot:'1', angle:45, power:3.2, wind:0, windAngle:0, playerPosition:{x:.2,y:.72}, enemyPosition:{x:.7,y:.66}, mapId:'meta-mine-a', directionMode:'auto' as 'auto'|'left'|'right', mode:'manual' as 'manual'|'auto' }
function n(v:number,d=1){return Number(v.toFixed(d))}
function App(){
  const [v,setV]=useState(initial)
  const [theme,setTheme]=useState<'dark'|'light'>(()=>{
    try { return localStorage.getItem('gbwc-theme')==='light'?'light':'dark' } catch { return 'dark' }
  })
  const [solution,setSolution]=useState<Candidate|null>(null)
  const [solutions,setSolutions]=useState<Candidate[]>([])
  const [fixedAngleResult,setFixedAngleResult]=useState<FixedAngleSolution|null>(null)
  const [showAll,setShowAll]=useState(false)
  const [message,setMessage]=useState('')
  const [hasCalculatedShot,setHasCalculatedShot]=useState(false)
  useEffect(()=>{
    document.documentElement.dataset.theme=theme
    try { localStorage.setItem('gbwc-theme',theme) } catch {}
  },[theme])
  const mobile=mobiles.find(m=>m.id===v.mobile)!
  const mapCalibration=MAP_CALIBRATIONS[v.mapId] ?? MAP_CALIBRATIONS['meta-mine-a']
  const deltaX=v.enemyPosition.x-v.playerPosition.x
  const targetX=Math.round(mapDeltaToModelUnits(deltaX,mapCalibration.imageWidth,mapCalibration))
  const targetY=Math.round(mapDeltaToModelUnits(v.playerPosition.y-v.enemyPosition.y,mapCalibration.imageHeight,mapCalibration))
  const direction:1|-1=v.directionMode==='auto'?(deltaX>=0?1:-1):(v.directionMode==='right'?1:-1)
  const params:Params={mobile,angle:v.angle,power:v.power,wind:v.wind,windAngle:v.windAngle,direction,targetX,targetY,maxSteps:1800}
  const result=useMemo(()=>simulate(params),[v.mobile,v.angle,v.power,v.wind,v.windAngle,direction,targetX,targetY])
  const active=solution ?? {angle:v.angle,power:v.power,miss:result.miss,trajectory:result.points,closest:result.closest}
  const chart=hasCalculatedShot?active.trajectory:[]
  const plot=useMemo(()=>{
    const pts=[...chart,{x:targetX,y:targetY}]
    const minX=Math.min(0,...pts.map(p=>p.x))-30,maxX=Math.max(targetX,...pts.map(p=>p.x))+30
    const minY=Math.min(0,...pts.map(p=>p.y))-30,maxY=Math.max(targetY,...pts.map(p=>p.y))+30
    return {minX,maxX,minY,maxY,w:800,h:390}
  },[chart,targetX,targetY])
  const sx=(x:number)=>30+(x-plot.minX)/(plot.maxX-plot.minX)*740
  const sy=(y:number)=>350-(y-plot.minY)/(plot.maxY-plot.minY)*320
  const path=chart.map((p,i)=>`${i?'L':'M'}${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join(' ')
  const update=(key:keyof typeof initial,value:any)=>{setV(old=>({...old,[key]:value}));setSolution(null);setFixedAngleResult(null);setHasCalculatedShot(false);setSolutions([]);setMessage('')}
  const moveMarker=(marker:'player'|'enemy',position:MapPosition)=>{
    const key=marker==='player'?'playerPosition':'enemyPosition'
    setV(old=>({...old,[key]:position}));setSolution(null);setFixedAngleResult(null);setHasCalculatedShot(false);setSolutions([]);setMessage('')
  }
  const optimize=()=>{
    setMessage('Buscando soluciones…')
    const found=findSolutions(params)
    setSolutions(found);setSolution(null);setFixedAngleResult(null);setHasCalculatedShot(false);setShowAll(true)
    setMessage(found.length?'Búsqueda completada. Selecciona una solución para aplicarla.':'No se encontró una trayectoria dentro del rango.')
  }
  const calculateFixedAngle=()=>{
    setMessage('Calculando potencia para el ángulo elegido…')
    const fixed=findPowerForAngle(params,v.angle)
    const alternatives=findSolutions(params).filter(candidate=>Math.abs(candidate.angle-v.angle)>=1)
    setFixedAngleResult(fixed);setSolution(fixed.withinLimit);setHasCalculatedShot(true);setSolutions(alternatives);setShowAll(true)
    if(fixed.withinLimit.miss<=5) setMessage(`Tiro calculado para ${n(v.angle,1)}°. La potencia indicada está dentro del límite de 4 barras.`)
    else if(fixed.unrestricted.power>4&&fixed.unrestricted.miss<=5) setMessage(`No es posible acertar con ${n(v.angle,1)}° dentro del límite: el modelo estima ${n(fixed.unrestricted.power,2)} barras (máximo 4). Prueba uno de los ángulos recomendados.`)
    else setMessage(`No se encontró un impacto preciso con ${n(v.angle,1)}° y hasta 4 barras. Se muestra la mejor potencia posible y otros ángulos recomendados.`)
  }
  const calculateQuickShot=(angleMin:number,angleMax:number,label:string)=>{
    setMessage(`Buscando disparo rápido ${label.toLowerCase()}…`)
    const found=findQuickShots(params,angleMin,angleMax)
    if(!found.length){
      setSolution(null);setFixedAngleResult(null);setHasCalculatedShot(false);setSolutions([]);setShowAll(false)
      setMessage(`No se encontró una trayectoria en el rango ${angleMin}°–${angleMax}°.`)
      return
    }
    const [selected,...alternatives]=found
    setV(old=>({...old,angle:n(selected.angle,2),power:n(selected.power,3)}))
    setSolution(selected);setFixedAngleResult(null);setHasCalculatedShot(true);setSolutions(alternatives);setShowAll(true)
    setMessage(selected.miss<=5
      ?`Disparo rápido ${label.toLowerCase()}: ${n(selected.angle,0)}° y ${n(selected.power,2)} barras. Se eligió el ángulo más alto con impacto preciso y la potencia más cercana a .5.`
      :`No hay impacto preciso (≤5 u.) en ${angleMin}°–${angleMax}°. Se muestra el tiro con menor error: ${n(selected.angle,0)}° y ${n(selected.power,2)} barras.`)
  }
  const apply=(c:Candidate)=>{setV(old=>({...old,angle:n(c.angle,2),power:n(c.power,3)}));setSolution(c);setFixedAngleResult(null);setHasCalculatedShot(true);setMessage('Recomendación aplicada.')}
  const save=()=>{localStorage.setItem('gbwc-config',JSON.stringify(v));setMessage('Configuración guardada en este navegador.')}
  const load=()=>{try{const x=JSON.parse(localStorage.getItem('gbwc-config')||'null');if(x){setV({...initial,...x,angle:Math.max(1,Math.min(89,Math.round(Number(x.angle)||initial.angle)))});setSolution(null);setSolutions([]);setFixedAngleResult(null);setHasCalculatedShot(false);setMessage('Configuración cargada.')}else setMessage('No hay configuración guardada.')}catch{setMessage('No se pudo leer la configuración guardada.')}}
  const reset=()=>{setV(initial);setSolution(null);setSolutions([]);setFixedAngleResult(null);setHasCalculatedShot(false);setMessage('Valores restablecidos.')}
  return <main className="shell">
    <header className="topbar">
      <div className="brand"><div className="brandIcon"><Crosshair size={22}/></div><div><div className="eyebrow">GUNBOUND WORLD CHAMPION</div><h1>Calculadora balística</h1></div></div>
      <div className="topActions"><span className="live"><i/> MOTOR FÍSICO ACTIVO</span><button className="iconBtn themeToggle" onClick={()=>setTheme(current=>current==='dark'?'light':'dark')} aria-label={`Cambiar al tema ${theme==='dark'?'claro':'oscuro'}`} aria-pressed={theme==='light'} title={`Cambiar al tema ${theme==='dark'?'claro':'oscuro'}`}>{theme==='dark'?<Sun size={17}/>:<Moon size={17}/>}</button><button className="iconBtn" onClick={save} title="Guardar"><Save size={17}/></button><button className="iconBtn" onClick={load} title="Cargar"><RotateCcw size={17}/></button></div>
    </header>
    <section className="intro"><div><div className="kicker">HERRAMIENTA DE PRECISIÓN</div><h2>Calcula. Ajusta. <em>Impacta.</em></h2><p>Simula trayectorias y encuentra combinaciones de ángulo y potencia según el móvil, la distancia y el viento.</p></div><div className="introMark"><Activity size={42}/><span>SIMULACIÓN<br/>2D</span></div></section>
    <div className="layout">
      <MapStage mapId={v.mapId} maps={Object.values(MAP_CALIBRATIONS)} player={v.playerPosition} enemy={v.enemyPosition} onMapChange={mapId=>update('mapId',mapId)} onMove={moveMarker}/>
      <aside className="panel controls">
        <div className="panelHead"><div><span className="step">01 / CONFIGURACIÓN</span><h3>Parámetros del tiro</h3></div><Target size={20}/></div>
        <label className="fieldLabel">MÓVIL</label>
        <div className="selectWrap"><select value={v.mobile} onChange={e=>update('mobile',e.target.value)}>{mobiles.map(m=><option key={m.id} value={m.id}>{m.name} · G{m.gravity} / P{m.maxPower}</option>)}</select><ChevronDown size={16}/></div>
        {mobile.note&&<div className="notice"><Info size={15}/><span>{mobile.note}</span></div>}
        <label className="fieldLabel">TIPO DE DISPARO</label>
        <div className="segmented">{['1','2','SS'].map(s=><button className={v.shot===s?'selected':''} key={s} onClick={()=>update('shot',s)}>{s==='SS'?'SPECIAL':`SHOT ${s}`}</button>)}</div>
        <div className="sectionLine"><span>OBJETIVO</span><span className="unit">calculado desde el mapa</span></div>
        <div className="twoFields">
          <div><label className="fieldLabel">DISTANCIA X</label><div className="coordinateValue"><strong>{Math.abs(targetX)}</strong><small>u.</small></div></div>
          <div><label className="fieldLabel">ALTURA Y</label><div className="coordinateValue"><strong>{targetY>0?'+':''}{targetY}</strong><small>u.</small></div></div>
        </div>
        <div className="sectionLine"><span>DIRECCIÓN DE SALIDA</span><span className="unit">independiente del objetivo</span></div>
        <div className="segmented directionChoices" role="group" aria-label="Dirección inicial del disparo">
          {(['auto','left','right'] as const).map(mode=><button type="button" className={v.directionMode===mode?'selected':''} key={mode} onClick={()=>update('directionMode',mode)}>{mode==='auto'?'AL OBJETIVO':mode==='left'?'← IZQUIERDA':'DERECHA →'}</button>)}
        </div>
        <div className="directionReadout">DIRECCIÓN INICIAL <strong>{direction===1?'→ DERECHA':'← IZQUIERDA'}{v.directionMode==='auto'?' · AUTO':''}</strong></div>
        <div className="sectionLine"><span>DISPARO RÁPIDO</span><span className="unit">ángulo alto + potencia cerca de .5</span></div>
        <div className="quickShotGrid" role="group" aria-label="Cálculo automático de disparo rápido">
          <button type="button" className="quickShotBtn" onClick={()=>calculateQuickShot(70,89,'alto')}><strong>ALTO</strong><small>70°–89°</small></button>
          <button type="button" className="quickShotBtn" onClick={()=>calculateQuickShot(50,69,'medio')}><strong>MEDIO</strong><small>50°–69°</small></button>
          <button type="button" className="quickShotBtn" onClick={()=>calculateQuickShot(1,49,'bajo')}><strong>BAJO</strong><small>1°–49°</small></button>
        </div>
        <div className="sectionLine"><span>VIENTO</span><span className="unit">según la brújula del juego</span></div>
        <WindCompass strength={v.wind} angle={v.windAngle} onStrengthChange={value=>update('wind',value)} onAngleChange={value=>update('windAngle',value)}/>
        <div className="sectionLine"><span>ÁNGULO DESEADO</span><span className="unit">potencia calculada por la app</span></div>
        <div className="rangeBlock"><div className="rangeHead"><label htmlFor="shot-angle">ÁNGULO</label><div className="angleNumber"><input id="shot-angle" type="number" min="1" max="89" step="1" value={v.angle} onChange={e=>update('angle',Math.max(1,Math.min(89,Math.round(Number(e.target.value)||1))))}/><small>°</small></div></div><input type="range" min="1" max="89" step="1" value={v.angle} aria-label="Ángulo del disparo" onChange={e=>update('angle',Number(e.target.value))}/><div className="rangeEnds"><span>1°</span><span>89°</span></div></div>
        <button className="primaryBtn" onClick={calculateFixedAngle}><Zap size={17}/> CALCULAR POTENCIA PARA {n(v.angle,1)}°</button>
        <button className="secondaryAction" onClick={optimize}>Ver mejores ángulos alternativos</button>
        <button className="resetBtn" onClick={reset}>Restablecer parámetros</button>
      </aside>
      <section className="mainCol">
        <div className="statsGrid">
          <div className="stat"><span>ÁNGULO ACTUAL</span><strong>{n(active.angle,0)}<small>°</small></strong><div className="statBar"><i style={{width:`${active.angle/90*100}%`}}/></div></div>
          <div className="stat"><span>POTENCIA CALCULADA</span><strong>{hasCalculatedShot?n(active.power,3):'—'}<small>{hasCalculatedShot?' barras':''}</small></strong><div className="statBar"><i style={{width:hasCalculatedShot?`${active.power/4*100}%`:'0%'}}/></div></div>
          <div className="stat"><span>DISTANCIA AL OBJETIVO</span><strong>{hasCalculatedShot?n(active.miss,2):'—'}<small>{hasCalculatedShot?' u.':''}</small></strong><div className="statBar"><i className={active.miss<8?'good':''} style={{width:hasCalculatedShot?`${Math.max(2,100-Math.min(100,active.miss/Math.max(1,Math.abs(targetX))*100))}%`:'0%'}}/></div></div>
          <div className="stat"><span>TIEMPO DE VUELO</span><strong>{hasCalculatedShot?Math.max(0,active.trajectory.length-1):'—'}<small>{hasCalculatedShot?' pasos':''}</small></strong><div className="statBar"><i style={{width:hasCalculatedShot?`${Math.min(100,(active.trajectory.length-1)/600*100)}%`:'0%'}}/></div></div>
        </div>
        <div className="panel graphPanel">
          <div className="panelHead graphHead"><div><span className="step">02 / SIMULACIÓN EN TIEMPO REAL</span><h3>Trayectoria del proyectil</h3></div><span className="tag">VISTA 2D</span></div>
          <div className="graph">
            <svg viewBox="0 0 800 390" role="img" aria-label="Gráfico de trayectoria simulada">
              <defs><pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M 40 0 L 0 0 0 40" fill="none" stroke="#293543" strokeWidth="1"/></pattern><linearGradient id="line" x1="0" x2="1"><stop offset="0%" stopColor="#53e0b1"/><stop offset="100%" stopColor="#75a8ff"/></linearGradient></defs>
              <rect width="800" height="390" fill="url(#grid)"/>
              <line x1="0" y1={sy(0)} x2="800" y2={sy(0)} stroke="#667586" strokeWidth="1.4"/>
              <path d={path} fill="none" stroke="url(#line)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
              {chart.length>1&&<circle cx={sx(chart[0].x)} cy={sy(chart[0].y)} r="5" fill="#53e0b1"/>}
              <circle cx={sx(targetX)} cy={sy(targetY)} r="9" fill="none" stroke="#ffbd69" strokeWidth="2"/><circle cx={sx(targetX)} cy={sy(targetY)} r="2.5" fill="#ffbd69"/>
              {hasCalculatedShot&&<line x1={sx(active.closest.x)} y1={sy(active.closest.y)} x2={sx(targetX)} y2={sy(targetY)} stroke="#ffbd69" strokeDasharray="4 4" opacity=".8"/>}
              <text x={Math.min(750,sx(targetX)+12)} y={Math.max(18,sy(targetY)-13)} fill="#ffbd69" fontSize="11">OBJETIVO</text>
              <text x="14" y="22" fill="#708195" fontSize="10">ALTURA ↑</text><text x="740" y="375" fill="#708195" fontSize="10">DISTANCIA →</text>
            </svg>
            {!hasCalculatedShot&&<div className="trajectoryPrompt">Elige el ángulo deseado y pulsa «Calcular potencia» para ver la trayectoria.</div>}
          </div>
          <div className="legend"><span><i className="trajectoryDot"/> Trayectoria calculada</span><span><i className="targetDot"/> Objetivo</span><span className="legendNote">Escala relativa · unidades del modelo</span></div>
        </div>
        {fixedAngleResult&&<div className={`fixedAngleResult ${fixedAngleResult.withinLimit.miss<=5?'valid':'warning'}`}>
          <div className="fixedAngleTitle"><strong>RESULTADO PARA {n(v.angle,1)}°</strong><span>{fixedAngleResult.withinLimit.miss<=5?'DENTRO DEL LÍMITE':'MEJOR TIRO POSIBLE'}</span></div>
          <p>Potencia recomendada: <b>{n(fixedAngleResult.withinLimit.power,3)} / 4.00 barras</b> · Error estimado: <b>{n(fixedAngleResult.withinLimit.miss,2)} u.</b></p>
          {fixedAngleResult.withinLimit.miss>5&&fixedAngleResult.unrestricted.power>4&&fixedAngleResult.unrestricted.miss<=5&&<p className="impossibleNote">Este ángulo necesitaría aproximadamente {n(fixedAngleResult.unrestricted.power,2)} barras para llegar al objetivo; supera el máximo permitido de 4.</p>}
        </div>}
        <div className="panel solutions">
          <div className="panelHead"><div><span className="step">03 / OPTIMIZACIÓN</span><h3>{fixedAngleResult?'Ángulos alternativos':'Soluciones encontradas'}</h3></div><span className="tag">{solutions.length?`${solutions.length} OPCIONES`:'PENDIENTE'}</span></div>
          {solutions.length===0?<div className="empty"><div className="emptyIcon"><Target size={24}/></div><div><strong>Aún no hay soluciones calculadas</strong><p>Usa “Ver mejores ángulos alternativos” para explorar otras combinaciones de ángulo y potencia.</p></div></div>:<div className="solutionList">{(showAll?solutions:solutions.slice(0,3)).map((s,i)=><button key={i} className={`solutionRow ${solution===s?'active':''}`} onClick={()=>apply(s)}><span className="rank">0{i+1}</span><span className="solAngle"><b>{n(s.angle,0)}°</b><small>ÁNGULO</small></span><span className="solPower"><b>{n(s.power,3)}</b><small>POTENCIA</small></span><span className="solMiss"><b>{n(s.miss,2)} u.</b><small>ERROR</small></span><span className={`accuracy ${s.miss<5?'excellent':s.miss<15?'good':''}`}>{s.miss<5?'MUY CERCA':s.miss<15?'CERCA':'APROX.'}</span></button>)}</div>}
          {solutions.length>0&&<button className="showMore" onClick={()=>setShowAll(x=>!x)}>{showAll?'Mostrar menos':'Ver todas las soluciones'}</button>}
        </div>
        {message&&<div className={`message ${fixedAngleResult&&fixedAngleResult.withinLimit.miss>5?'warningMessage':''}`}>{message}</div>}
      </section>
    </div>
    <footer><span>GUNBOUND WC · CALCULADORA COMUNITARIA</span></footer>
  </main>
}
export default App
