import { useRef, type PointerEvent } from 'react'
import { ChevronDown, Map, Move } from 'lucide-react'

export type MapPosition = { x: number; y: number }
type Marker = 'player' | 'enemy'
type Props = {
  mapId: string
  maps: { id: string; name: string; image: string; imageWidth: number; imageHeight: number }[]
  player: MapPosition
  enemy: MapPosition
  onMapChange: (mapId: string) => void
  onMove: (marker: Marker, position: MapPosition) => void
}

export default function MapStage({ mapId, maps, player, enemy, onMapChange, onMove }: Props) {
  const frame = useRef<HTMLDivElement>(null)
  const dragging = useRef<Marker | null>(null)
  const activeMap = maps.find(map => map.id === mapId) ?? maps[0]

  const moveMarker = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragging.current || !frame.current) return
    const bounds = frame.current.getBoundingClientRect()
    const x = (event.clientX - bounds.left - frame.current.clientLeft) / frame.current.clientWidth
    const y = (event.clientY - bounds.top - frame.current.clientTop) / frame.current.clientHeight
    onMove(dragging.current, {
      x: Math.max(0.025, Math.min(0.975, x)),
      y: Math.max(0.06, Math.min(0.94, y)),
    })
  }

  const stopDragging = () => { dragging.current = null }
  const marker = (name: Marker, title: string, position: MapPosition) => (
    <button
      key={name}
      className={`mapMarker ${name}`}
      style={{ left: `${position.x * 100}%`, top: `${position.y * 100}%` }}
      aria-label={`Arrastrar marcador: ${title}`}
      title={`Arrastra para mover ${title}`}
      onPointerDown={event => {
        dragging.current = name
        event.currentTarget.setPointerCapture(event.pointerId)
      }}
      onPointerUp={stopDragging}
      onPointerCancel={stopDragging}
    >
      <span className="markerGlyph">{name === 'player' ? 'TÚ' : 'EN'}</span>
      <span className="markerLabel">{title}</span>
    </button>
  )

  return <section className="panel mapPanel">
    <div className="panelHead mapHead">
      <div><span className="step">MAPA / POSICIÓN VISUAL</span><h3>Ubicación de los móviles</h3></div>
      <span className="tag mapTag"><Map size={12}/> {activeMap.name.toUpperCase()}</span>
    </div>
    <div className="mapToolbar">
      <label className="mapSelectLabel" htmlFor="map-select">MAPA</label>
      <div className="selectWrap mapSelectWrap">
        <select id="map-select" value={mapId} onChange={event => onMapChange(event.target.value)} aria-label="Selector de mapas">
          {maps.map(map => <option key={map.id} value={map.id}>{map.name}</option>)}
        </select>
        <ChevronDown size={15}/>
      </div>
    </div>
    <div
      className="mapFrame"
      ref={frame}
      style={{ aspectRatio: `${activeMap.imageWidth} / ${activeMap.imageHeight * 1.5}` }}
      onPointerMove={moveMarker}
      onPointerUp={stopDragging}
      onPointerCancel={stopDragging}
    >
      <img src={activeMap.image} alt={`Área jugable calibrada del mapa ${activeMap.name}`} draggable={false}/>
      <div className="mapOverlay">
        <svg className="mapLink" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <line x1={player.x * 100} y1={player.y * 100} x2={enemy.x * 100} y2={enemy.y * 100}/>
        </svg>
        {marker('player', 'TU MÓVIL', player)}
        {marker('enemy', 'ENEMIGO', enemy)}
      </div>
      <div className="mapHint"><Move size={13}/> Arrastra los marcadores sobre el terreno</div>
    </div>
    <div className="mapLegend">
      <span><i className="playerKey"/> Tu móvil</span>
      <span><i className="enemyKey"/> Móvil enemigo</span>
      <span className="mapScale">Posiciones vinculadas al simulador</span>
    </div>
  </section>
}
