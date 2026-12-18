import { useRef, type PointerEvent, type KeyboardEvent } from 'react'

type Props = {
  strength: number
  angle: number
  onStrengthChange: (value: number) => void
  onAngleChange: (value: number) => void
}

const center = 120
const radius = 81
const normalize = (degrees: number) => ((degrees % 360) + 360) % 360

function pointAt(degrees: number, distance: number) {
  const radians = degrees * Math.PI / 180
  return { x: center + Math.cos(radians) * distance, y: center - Math.sin(radians) * distance }
}

export default function WindCompass({ strength, angle, onStrengthChange, onAngleChange }: Props) {
  const dial = useRef<SVGSVGElement>(null)
  const safeAngle = normalize(angle)
  const tip = pointAt(safeAngle, 62)
  const labels = [
    { angle: 0, text: '0°' }, { angle: 45, text: '45°' },
    { angle: 90, text: '90°' }, { angle: 135, text: '135°' },
    { angle: 180, text: '180°' }, { angle: 225, text: '225°' },
    { angle: 270, text: '270°' }, { angle: 315, text: '315°' },
  ]

  const setFromPointer = (event: PointerEvent<SVGSVGElement>) => {
    if (!dial.current) return
    const bounds = dial.current.getBoundingClientRect()
    const x = (event.clientX - bounds.left) / bounds.width * 240 - center
    const y = center - (event.clientY - bounds.top) / bounds.height * 240
    if (Math.hypot(x, y) < 10) return
    onAngleChange(normalize(Math.round(Math.atan2(y, x) * 180 / Math.PI)))
  }

  const handleKeyDown = (event: KeyboardEvent<SVGSVGElement>) => {
    const steps: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }
    if (event.key in steps) {
      event.preventDefault()
      onAngleChange(normalize(safeAngle + steps[event.key] * (event.shiftKey ? 15 : 1)))
    } else if (event.key === 'Home') {
      event.preventDefault()
      onAngleChange(0)
    }
  }

  return <div className="windControl">
    <div className="windDialColumn">
      <svg
        ref={dial}
        className="windDial"
        viewBox="0 0 240 240"
        role="slider"
        tabIndex={0}
        aria-label="Dirección del viento en grados; 0 derecha, 90 arriba, 180 izquierda, 270 abajo"
        aria-valuemin={0}
        aria-valuemax={359}
        aria-valuenow={safeAngle}
        aria-valuetext={`${safeAngle} grados`}
        onPointerDown={event => {
          event.currentTarget.setPointerCapture(event.pointerId)
          setFromPointer(event)
        }}
        onPointerMove={event => { if (event.buttons !== 0) setFromPointer(event) }}
        onKeyDown={handleKeyDown}
      >
        <circle className="windDialFace" cx={center} cy={center} r={radius + 9}/>
        <circle className="windDialRing" cx={center} cy={center} r={radius}/>
        {Array.from({ length: 24 }, (_, index) => {
          const degrees = index * 15
          const outer = pointAt(degrees, radius)
          const inner = pointAt(degrees, radius - (degrees % 45 === 0 ? 11 : 5))
          return <line key={degrees} className={degrees % 45 === 0 ? 'windTick major' : 'windTick'} x1={inner.x} y1={inner.y} x2={outer.x} y2={outer.y}/>
        })}
        {labels.map(({ angle: degrees, text }) => {
          const point = pointAt(degrees, 106)
          return <text key={degrees} className={`windDegree ${degrees % 90 === 0 ? 'cardinal' : ''}`} x={point.x} y={point.y + 3.5} textAnchor="middle">{text}</text>
        })}
        <line className="windPointer" x1={center} y1={center} x2={tip.x} y2={tip.y}/>
        <circle className="windPointerTip" cx={tip.x} cy={tip.y} r="5"/>
        <circle className="windDialCenter" cx={center} cy={center} r="5"/>
        <text className="windCardinal" x={center} y="25" textAnchor="middle">↑</text>
      </svg>
      <div className="windAngleReadout"><strong>{safeAngle}°</strong><span>{safeAngle===0?'DERECHA':safeAngle===90?'ARRIBA':safeAngle===180?'IZQUIERDA':safeAngle===270?'ABAJO':'DIRECCIÓN DEL VIENTO'}</span></div>
    </div>
    <div className="windStrengthColumn">
      <div className="windStrengthTop"><label className="fieldLabel" htmlFor="wind-strength">FUERZA · w</label><div className="windStrengthValue"><input id="wind-strength" type="number" min="0" max="40" step="1" value={strength} onChange={event => onStrengthChange(Math.max(0, Math.min(40, Number(event.target.value))))}/></div></div>
      <input className="windStrengthSlider" type="range" min="0" max="40" step="1" value={strength} aria-label="Fuerza del viento" onChange={event => onStrengthChange(Number(event.target.value))}/>
      <div className="windStrengthEnds"><span>0</span><span>40</span></div>
      <div className="windReference"><img src="./wind-compass-reference.png" alt="Brújula de viento del juego"/><span>BRÚJULA<br/>DEL JUEGO</span></div>
      <p className="windInstruction">Replica la flecha y la fuerza que ves en el juego.</p>
    </div>
  </div>
}
