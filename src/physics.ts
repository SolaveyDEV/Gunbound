export type Mobile = { id:string; name:string; gravity:number; maxPower:number; note?:string }
export const mobiles: Mobile[] = [
  {id:'armor',name:'Armor',gravity:98,maxPower:2300},
  {id:'mage',name:'Mage',gravity:90,maxPower:2250},
  {id:'nak',name:'Nak',gravity:98,maxPower:2050,note:'Shot 2 puede continuar bajo tierra; no está modelado aquí.'},
  {id:'trico',name:'Trico',gravity:98,maxPower:2150,note:'Disparos múltiples: se representa una trayectoria equivalente.'},
  {id:'bigfoot',name:'BigFoot',gravity:98,maxPower:2100,note:'Disparos múltiples: se representa una trayectoria equivalente.'},
  {id:'boomer',name:'Boomer',gravity:98,maxPower:1750,note:'La física de hook/backshot requiere un modelo específico; esta versión usa el modelo general y no predice esos efectos.'},
  {id:'raon',name:'Raon Launcher',gravity:98,maxPower:2200,note:'Los bots y su movimiento posterior no están modelados.'},
  {id:'lightning',name:'Lightning',gravity:90,maxPower:2350},
  {id:'jd',name:'J.D.',gravity:98,maxPower:2500},
  {id:'asate',name:'A.Sate',gravity:98,maxPower:2250},
  {id:'ice',name:'Ice',gravity:98,maxPower:2500},
  {id:'turtle',name:'Turtle',gravity:98,maxPower:2300,note:'La división del SS no está modelada.'},
  {id:'grub',name:'Grub',gravity:98,maxPower:2500,note:'Rebotes y trayectorias múltiples no están modelados.'},
  {id:'dragon',name:'Dragon',gravity:90,maxPower:2500},
  {id:'knight',name:'Knight',gravity:98,maxPower:2400},
  {id:'aduka',name:'Aduka',gravity:94,maxPower:2400},
  {id:'kalsiddon',name:'Kalsiddon',gravity:98,maxPower:2400},
  {id:'jfrog',name:'J.Frog',gravity:92,maxPower:2600,note:'El comportamiento posterior al contacto con el suelo no está modelado.'}
]

export type Params = { mobile:Mobile; angle:number; power:number; wind:number; windAngle:number; direction:1|-1; targetX:number; targetY:number; maxSteps:number }
export type Point = {x:number;y:number}
export type Simulation = {points:Point[]; closest:Point; miss:number; landing:Point|null; steps:number}

export function simulate(p:Params,captureTrajectory=true):Simulation {
  const a=p.angle*Math.PI/180, wa=p.windAngle*Math.PI/180
  const internalPower=p.power/4*p.mobile.maxPower
  let x=0,y=0,vx=internalPower/50*Math.cos(a)*p.direction,vy=internalPower/50*Math.sin(a)
  const ax=p.wind*Math.cos(wa)/100, ay=(-p.mobile.gravity+p.wind*Math.sin(wa))/100
  const points:Point[]=captureTrajectory?[{x,y}]:[]
  let closest={x,y}, miss=Infinity, landing:Point|null=null, steps=0
  for(let i=0;i<p.maxSteps;i++){
    const previousX=x, previousY=y
    x+=vx; y+=vy
    const segmentX=x-previousX, segmentY=y-previousY
    const segmentLengthSquared=segmentX*segmentX+segmentY*segmentY
    const projection=segmentLengthSquared===0?0:Math.max(0,Math.min(1,((p.targetX-previousX)*segmentX+(p.targetY-previousY)*segmentY)/segmentLengthSquared))
    const nearest={x:previousX+projection*segmentX,y:previousY+projection*segmentY}
    const d=Math.hypot(nearest.x-p.targetX,nearest.y-p.targetY)
    if(d<miss){miss=d;closest=nearest}
    if(captureTrajectory) points.push({x,y})
    steps+=1
    if(y<Math.min(0,p.targetY) && i>0){landing={x,y};break}
    vx+=ax; vy+=ay
    if(!Number.isFinite(x+y+vx+vy)||Math.abs(x)>100000||Math.abs(y)>100000) break
  }
  return {points,closest,miss,landing,steps}
}

export type Candidate={angle:number;power:number;miss:number;trajectory:Point[];closest:Point}
export type FixedAngleSolution={withinLimit:Candidate;unrestricted:Candidate}

function distanceToHalfBar(power:number):number {
  const nearestHalf=Math.max(0.5,Math.min(3.5,Math.round(power-0.5)+0.5))
  return Math.abs(power-nearestHalf)
}

export function findPowerForAngle(base:Params,angle:number,maxUnrestrictedPower=12):FixedAngleSolution {
  let withinLimit:Candidate|null=null
  let unrestricted:Candidate|null=null
  const step=0.01
  for(let power=0.05;power<=maxUnrestrictedPower+step/2;power+=step){
    const simulation=simulate({...base,angle,power})
    const candidate:Candidate={angle,power,miss:simulation.miss,trajectory:simulation.points,closest:simulation.closest}
    if(power<=4&&(!withinLimit||candidate.miss<withinLimit.miss)) withinLimit=candidate
    if(!unrestricted||candidate.miss<unrestricted.miss) unrestricted=candidate
  }
  if(!withinLimit||!unrestricted) throw new Error('No se pudo calcular la potencia para este ángulo.')

  const refine=(seed:Candidate,min:number,max:number):Candidate=>{
    let best=seed
    for(let power=Math.max(min,seed.power-step);power<=Math.min(max,seed.power+step)+0.00001;power+=0.0005){
      const simulation=simulate({...base,angle,power})
      if(simulation.miss<best.miss) best={angle,power,miss:simulation.miss,trajectory:simulation.points,closest:simulation.closest}
    }
    return best
  }

  withinLimit=refine(withinLimit,0.05,4)
  unrestricted=refine(unrestricted,0.05,maxUnrestrictedPower)
  return {withinLimit,unrestricted}
}

export function findSolutions(base:Params, angleMin=5, angleMax=85):Candidate[] {
  const candidates:Candidate[]=[]
  // Broad deterministic sweep, then local refinement around the best candidates.
  for(let a=angleMin;a<=angleMax;a+=1){
    for(let power=0.2;power<=4.0001;power+=0.04){
      const s=simulate({...base,angle:a,power})
      candidates.push({angle:a,power,miss:s.miss,trajectory:s.points,closest:s.closest})
    }
  }
  candidates.sort((a,b)=>a.miss-b.miss)
  const seeds=candidates.slice(0,18), refined:Candidate[]=[]
  for(const seed of seeds){
    const angle=Math.max(angleMin,Math.min(angleMax,Math.round(seed.angle)))
    for(let dp=-0.04;dp<=0.0401;dp+=0.004){
      const power=Math.max(0.05,Math.min(4,seed.power+dp))
      const s=simulate({...base,angle,power})
      refined.push({angle,power,miss:s.miss,trajectory:s.points,closest:s.closest})
    }
  }
  const all=[...candidates.slice(0,40),...refined].sort((a,b)=>a.miss-b.miss)
  const unique:Candidate[]=[]
  for(const c of all){
    if(!unique.some(u=>Math.abs(u.angle-c.angle)<1)) unique.push(c)
    if(unique.length>=8) break
  }
  return unique
}

export function findQuickShots(base:Params, angleMin:number, angleMax:number):Candidate[] {
  const validByAngle:Candidate[]=[]
  let bestMiss:Candidate|null=null

  for(let angle=angleMin;angle<=angleMax;angle+=1){
    let bestValid:Candidate|null=null
    for(let centiPower=5;centiPower<=400;centiPower+=1){
      const power=centiPower/100
      const simulation=simulate({...base,angle,power},false)
      const candidate:Candidate={angle,power,miss:simulation.miss,trajectory:simulation.points,closest:simulation.closest}
      const candidateHalfDistance=distanceToHalfBar(power)

      if(!bestMiss||candidate.miss<bestMiss.miss||
        (candidate.miss===bestMiss.miss&&(
          candidateHalfDistance<distanceToHalfBar(bestMiss.power)||
          (candidateHalfDistance===distanceToHalfBar(bestMiss.power)&&candidate.angle>bestMiss.angle)
        ))){
        bestMiss=candidate
      }

      if(candidate.miss<=5){
        const bestHalfDistance=bestValid?distanceToHalfBar(bestValid.power):Infinity
        if(candidateHalfDistance<bestHalfDistance||
          (candidateHalfDistance===bestHalfDistance&&candidate.miss<(bestValid?.miss??Infinity))){
          bestValid=candidate
        }
      }
    }
    if(bestValid) validByAngle.push(bestValid)
  }

  const selected=validByAngle.length?validByAngle.reverse():bestMiss?[bestMiss]:[]
  return selected.map(candidate=>{
    const simulation=simulate({...base,angle:candidate.angle,power:candidate.power})
    return {...candidate,trajectory:simulation.points,closest:simulation.closest,miss:simulation.miss}
  })
}
