import 'mapbox-gl/dist/mapbox-gl.css'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

/* ------------------------------------------------------------------ */
/* Things you may want to change                                       */
/* ------------------------------------------------------------------ */

// Edit the cards here. Each icon is a solid black symbol (Phosphor Icons, MIT; Material Design Icons, Apache 2.0).
const FEATURES = [
  {
    title: 'Deeper connection',
    body: 'Create one-of-a-kind experiences for your superfans, anywhere on the planet.',
    // handshake
    icon: 'M11 6H14L17.29 2.7A1 1 0 0 1 18.71 2.7L21.29 5.29A1 1 0 0 1 21.29 6.7L19 9H11V11A1 1 0 0 1 10 12A1 1 0 0 1 9 11V8A2 2 0 0 1 11 6M5 11V15L2.71 17.29A1 1 0 0 0 2.71 18.7L5.29 21.29A1 1 0 0 0 6.71 21.29L11 17H15A1 1 0 0 0 16 16V15H17A1 1 0 0 0 18 14V13H19A1 1 0 0 0 20 12V11H13V12A2 2 0 0 1 11 14H9A2 2 0 0 1 7 12V9Z',
    box: '0 0 24 24',
  },
  {
    title: 'Dollars',
    body: 'Fans can leave a tip to say thank you for the experience.',
    // diamond
    icon: 'M16,9H19L14,16M10,9H14L12,17M5,9H8L10,16M15,4H17L19,7H16M11,4H13L14,7H10M7,4H9L8,7H5M6,2L2,8L12,22L22,8L18,2H6Z',
    box: '0 0 24 24',
  },
  {
    title: 'Data',
    body: 'Fans can choose to share their info, so you can stay in touch long after the drop.',
    // contact book
    icon: 'M160,112a24,24,0,1,1-24-24A24,24,0,0,1,160,112Zm64-72V216a16,16,0,0,1-16,16H64a16,16,0,0,1-16-16V192H32a8,8,0,0,1,0-16H48V136H32a8,8,0,0,1,0-16H48V80H32a8,8,0,0,1,0-16H48V40A16,16,0,0,1,64,24H208A16,16,0,0,1,224,40ZM190.4,163.2A67.88,67.88,0,0,0,163,141.51a40,40,0,1,0-53.94,0A67.88,67.88,0,0,0,81.6,163.2a8,8,0,1,0,12.8,9.6,52,52,0,0,1,83.2,0,8,8,0,1,0,12.8-9.6Z',
  },
  {
    title: 'Discovery',
    body: 'Wherever you drop on Earth, we add your song to a hub city too, so explorers there can find you.',
    // magnifying glass
    icon: 'M168,112a56,56,0,1,1-56-56A56,56,0,0,1,168,112Zm61.66,117.66a8,8,0,0,1-11.32,0l-50.06-50.07a88,88,0,1,1,11.32-11.31l50.06,50.06A8,8,0,0,1,229.66,229.66ZM112,184a72,72,0,1,0-72-72A72.08,72.08,0,0,0,112,184Z',
  },
]

// The album row shows these releases first, however old they are, then fills up
// with the newest drops in Supabase. Use an artist name, a track title or a drop id.
const ALWAYS_SHOW = ['Smino', 'Res']

// For releases that are no longer in Supabase. Put the artwork in public/covers.
// { artist: 'Name', track: 'Song', cover: '/covers/song.jpg', lat: 38.627, lng: -90.1994, hours: 72, date: '2026-11-01' },
const EXTRA_DROPS = []

const MAX_ALBUMS = 16
const SHOW_UPCOMING = false // true also shows drops that have not started yet
const HIDE = ['hjknm', 'random doodle', 'Strange', 'hbkb' , 'cvbn', 'Bite My Tongue', 'Track Name', 'LKN', 'LIN', 'BANGA', ] // just add new titles with quotes to keep it out of roation - zay
const APP_STORE = 'https://apps.apple.com/app/id6776660921'
const PLAY_STORE = 'https://play.google.com/store/apps/details?id=com.zaylewistech.pull'

const SPEED = 32 // pixels per second

const MAP_STYLE = 'mapbox://styles/mapbox/streets-v12' // same style as the drop map
const MAP_CENTER = [-70, 18] // longitude, latitude. Change the longitude to turn the globe.
const HORIZON_GAP = 28 // pixels of sky above the globe
const DROP_ZOOM = 12 // how close the globe flies in. Higher is closer.

/* ------------------------------------------------------------------ */
/* Drops                                                               */
/* ------------------------------------------------------------------ */

function toDrop(row, now) {
  const start = Number(row.start_time) || Date.parse(row.created_at)
  const hours = Number(row.duration_hours) || 0
  const end = Number(row.end_time) || start + hours * 3600000
  let status = 'Live now'
  if (start > now) status = 'Upcoming'
  else if (end <= now || row.status === 'expired') status = 'Ended'
  return {
    id: row.id,
    track: row.track_title || row.title || 'Untitled',
    title: row.track_title && row.title !== row.track_title ? row.title : null,
    cover: row.cover_art_url,
    lat: Number(row.latitude),
    lng: Number(row.longitude),
    hours,
    status,
  }
}

const isId = (text) => /^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(text)

// Whole words only, so 'Res' does not also match 'Fresh' or 'Rest'.
function matches(row, pick) {
  if (isId(pick)) return row.id === pick.toLowerCase()
  const word = pick.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const whole = new RegExp(`(^|[^\\p{L}\\p{N}])${word}($|[^\\p{L}\\p{N}])`, 'iu')
  return whole.test(row.title || '') || whole.test(row.track_title || '')
}

async function queryNodes(extra, signal) {
  const url = import.meta.env.VITE_SUPABASE_URL
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY
  if (!url || !key) return []
  const query = new URLSearchParams({
    select:
      'id,created_at,title,track_title,cover_art_url,latitude,longitude,duration_hours,start_time,end_time,status',
    cover_art_url: 'not.is.null',
    status: 'neq.draft',
    order: 'start_time.desc.nullslast',
    ...extra,
  })
  const res = await fetch(`${url}/rest/v1/nodes?${query}`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
    signal,
  })
  if (!res.ok) throw new Error(`Drops request failed: ${res.status} ${await res.text()}`)
  return res.json()
}

async function fetchPicked(signal) {
  if (!ALWAYS_SHOW.length) return []
  const filters = ALWAYS_SHOW.flatMap((pick) => {
    if (isId(pick)) return [`id.eq.${pick}`]
    const text = pick.replace(/["\\]/g, '')
    return [`title.ilike."%${text}%"`, `track_title.ilike."%${text}%"`]
  })
  const rows = await queryNodes({ or: `(${filters.join(',')})`, limit: '500' }, signal)
  // Keep the order of ALWAYS_SHOW, newest first within each pick.
  return ALWAYS_SHOW.flatMap((pick) => {
    const found = rows.filter((row) => matches(row, pick))
    if (!found.length) console.warn(`No drop with cover art found for "${pick}"`)
    return found
  })
}

async function fetchDrops(signal) {
  const warn = (err) => {
    if (err.name === 'AbortError') throw err
    console.warn('Recent drops unavailable', err)
    return []
  }
  const [picked, recent] = await Promise.all([
    fetchPicked(signal).catch(warn),
    queryNodes({ limit: '100' }, signal).catch(warn),
  ])
  const extra = EXTRA_DROPS.map((d, i) => ({
    id: `extra-${i}`,
    title: d.artist,
    track_title: d.track,
    cover_art_url: d.cover,
    latitude: d.lat,
    longitude: d.lng,
    duration_hours: d.hours,
    start_time: Date.parse(d.date),
  }))

  const now = Date.now()
  const seen = new Set()
  return [...picked, ...extra, ...recent]
    .filter((row) => row.cover_art_url && row.latitude != null && row.longitude != null)
    .map((row) => toDrop(row, now))
    .filter((d) => SHOW_UPCOMING || d.status !== 'Upcoming')
    .filter((d) => {
      const clean = (t) => String(t).toLowerCase().replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim()
      const hidden = HIDE.map(clean)
      return !hidden.includes(clean(d.id)) && !hidden.includes(clean(d.track))
    })
    .filter((d) => {
      // One song dropped in several places shows once.
      const same = `${d.track}|${d.title}`.toLowerCase()
      if (seen.has(same)) return false
      seen.add(same)
      return true
    })
    .slice(0, MAX_ALBUMS)
}

const formatCoords = ({ lat, lng }) =>
  `${Math.abs(lat).toFixed(4)}° ${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lng).toFixed(4)}° ${lng >= 0 ? 'E' : 'W'}`

function formatDuration(hours) {
  if (!hours) return 'Open-ended'
  if (hours < 48) return `${hours} ${hours === 1 ? 'hour' : 'hours'}`
  const days = Math.round((hours / 24) * 10) / 10
  return `${days} days`
}

const appLink = () => (/android/i.test(navigator.userAgent) ? PLAY_STORE : APP_STORE)

/* ------------------------------------------------------------------ */
/* Globe                                                               */
/* ------------------------------------------------------------------ */

// Size the globe so its top edge sits just inside the band and its lower half
// falls near or below the bottom of it.
function frameGlobe(width, bandHeight) {
  const radius = Math.max(width * 0.56, bandHeight * 0.92)
  const middle = Math.round(radius + HORIZON_GAP)
  const boxHeight = Math.max(middle, bandHeight)
  const camera = boxHeight * 1.5
  const k = (radius * radius) / camera
  const trueRadius = k + Math.sqrt(k * k + radius * radius)
  const zoom = Math.log2((trueRadius * 2 * Math.PI) / 512)
  return { middle, boxHeight, zoom, trueRadius }
}

// Mapbox scales the globe differently by zoom and latitude, so measure what it
// actually drew and correct the zoom until the size is right.
function fitGlobe(map, trueRadius, boxHeight) {
  const camera = boxHeight * 1.5
  const angle = Math.PI / 6
  for (let i = 0; i < 4; i += 1) {
    const middle = map.project(MAP_CENTER)
    const north = map.project([MAP_CENTER[0], MAP_CENTER[1] + 30])
    const rise = middle.y - north.y
    const drawn = rise / (Math.sin(angle) - (rise / camera) * (1 - Math.cos(angle)))
    if (!(drawn > 0)) return
    map.setZoom(map.getZoom() + Math.log2(trueRadius / drawn))
  }
}

// Padding that puts the map's center at a given height inside the box.
const centerAt = (y, boxHeight) => ({
  top: Math.max(0, 2 * y - boxHeight),
  bottom: Math.max(0, boxHeight - 2 * y),
  left: 0,
  right: 0,
})

function GlobeBackdrop({ target, stageRef, onReady }) {
  const boxRef = useRef(null)
  const api = useRef(null)
  const targetRef = useRef(target)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const token = import.meta.env.VITE_MAPBOX_TOKEN
    const box = boxRef.current
    const band = box.parentElement
    if (!token) return undefined

    let cancelled = false
    let map
    let marker
    let home
    let labels = []

    // The middle of the feature row, which steps aside while a drop is open.
    const stageY = () => {
      const stage = stageRef.current
      return stage.offsetTop + stage.offsetHeight * 0.4
    }

    const showLabels = (on) => {
      labels.forEach((id) => map.setLayoutProperty(id, 'visibility', on ? 'visible' : 'none'))
    }

    const layout = () => {
      const { middle, boxHeight, zoom, trueRadius } = frameGlobe(band.clientWidth, band.clientHeight)
      box.style.height = `${boxHeight}px`
      box.style.setProperty('--fc-band-height', `${band.clientHeight}px`)
      if (!map) return
      map.stop()
      map.resize()
      const padding = centerAt(middle, boxHeight)
      map.jumpTo({ center: MAP_CENTER, zoom, padding })
      fitGlobe(map, trueRadius, boxHeight)
      home = { center: MAP_CENTER, zoom: map.getZoom(), padding }
      const drop = targetRef.current
      if (drop) {
        map.jumpTo({
          center: [drop.lng, drop.lat],
          zoom: DROP_ZOOM,
          padding: centerAt(stageY(), boxHeight),
        })
      }
    }

    const start = async () => {
      try {
        const { default: mapboxgl } = await import('mapbox-gl')
        if (cancelled) return
        layout()
        map = new mapboxgl.Map({
          container: box,
          accessToken: token,
          style: MAP_STYLE,
          projection: 'globe',
          center: MAP_CENTER,
          zoom: frameGlobe(band.clientWidth, band.clientHeight).zoom,
          interactive: false,
          attributionControl: false,
        })
        map.addControl(new mapboxgl.AttributionControl({ compact: true }))
        map.on('style.load', () => {
          // The sky takes the page color, so the globe rises out of the page.
          const page = getComputedStyle(document.body).backgroundColor
          const sky = page && page !== 'rgba(0, 0, 0, 0)' ? page : '#edc746'
          map.setFog({
            color: '#ffffff',
            'high-color': sky,
            'space-color': sky,
            'horizon-blend': 0.01,
            'star-intensity': 0,
          })
          // Place names stay hidden until the map flies in to a drop.
          labels = map
            .getStyle()
            .layers.filter((l) => l.type === 'symbol' && l.layout?.visibility !== 'none')
            .map((l) => l.id)
          showLabels(false)
          layout()
        })
        map.once('load', () => {
          api.current = {
            go(drop) {
              if (marker) marker.remove()
              marker = null
              if (!drop) {
                showLabels(false)
                map.flyTo({ ...home, duration: 2200 })
                return
              }
              const pin = document.createElement('div')
              pin.className = 'fc-pin'
              marker = new mapboxgl.Marker({ element: pin })
                .setLngLat([drop.lng, drop.lat])
                .addTo(map)
              showLabels(true)
              map.flyTo({
                center: [drop.lng, drop.lat],
                zoom: DROP_ZOOM,
                padding: centerAt(stageY(), box.clientHeight),
                duration: 3200,
              })
            },
          }
          setReady(true)
          onReady()
          if (targetRef.current) api.current.go(targetRef.current)
        })
      } catch (err) {
        console.warn('Globe backdrop unavailable', err)
      }
    }

    // Only load the map once the band is close to being on screen.
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        seen.disconnect()
        start()
      },
      { rootMargin: '200px' }
    )
    seen.observe(band)

    const resized = new ResizeObserver(layout)
    resized.observe(band)

    return () => {
      cancelled = true
      api.current = null
      seen.disconnect()
      resized.disconnect()
      if (map) map.remove()
    }
  }, [stageRef, onReady])

  // Fly in when an album opens, and back out when it closes.
  useEffect(() => {
    if (targetRef.current === target) return
    targetRef.current = target
    if (api.current) api.current.go(target)
  }, [target])

  return <div ref={boxRef} className={ready ? 'fc-map is-ready' : 'fc-map'} />
}

/* ------------------------------------------------------------------ */
/* A row that drifts sideways and loops                                */
/* ------------------------------------------------------------------ */

function DriftRow({ label, direction, moving, count, itemWidth, className = '', children }) {
  const trackRef = useRef(null)
  const setRef = useRef(null)
  const holdUntil = useRef(0)
  const hovering = useRef(false)
  const placed = useRef(false)

  // Enough repeats that the loop never shows an end, even with few items.
  const copies = Math.ceil(3000 / (count * itemWidth)) + 2

  // Drift slowly, and get out of the way while someone is swiping or reading.
  useEffect(() => {
    const track = trackRef.current
    if (!placed.current) {
      track.scrollLeft = setRef.current.offsetWidth
      placed.current = true
    }
    if (!moving) return undefined
    let frame
    let last = performance.now()
    let pos = track.scrollLeft

    const tick = (now) => {
      const dt = Math.min(now - last, 100) / 1000
      last = now
      const width = setRef.current ? setRef.current.offsetWidth : 0
      if (!hovering.current && now > holdUntil.current && width) {
        // Pick up from wherever a swipe left off.
        if (Math.abs(track.scrollLeft - pos) > 2) pos = track.scrollLeft
        pos += SPEED * dt * direction
        if (pos >= width * 2) pos -= width
        if (pos < width) pos += width
        track.scrollLeft = pos
      }
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [moving, direction])

  const hold = () => {
    holdUntil.current = performance.now() + 2500
  }

  return (
    <div
      ref={trackRef}
      className={`fc-track ${className}`}
      tabIndex={0}
      role="group"
      aria-label={label}
      onPointerEnter={(e) => { if (e.pointerType === 'mouse') hovering.current = true }}
      onPointerLeave={() => { hovering.current = false }}
      onTouchStart={hold}
      onTouchMove={hold}
      onTouchEnd={hold}
      onWheel={hold}
      onKeyDown={hold}
      onFocus={hold}
    >
      {Array.from({ length: copies }, (_, copy) => (
        <ul
          key={copy}
          ref={copy === 0 ? setRef : undefined}
          className="fc-set"
          aria-hidden={copy !== 1 ? true : undefined}
        >
          {children(copy, copy !== 1)}
        </ul>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Album                                                               */
/* ------------------------------------------------------------------ */

function Album({ drop, isOpen, isCopy, onToggle, onBroken }) {
  // Repeats are for the eye only, so clicks should not move focus into them.
  const keepFocus = isCopy ? (e) => e.preventDefault() : undefined
  return (
    <li className={isOpen ? 'fc-album is-open' : 'fc-album'}>
      <button
        type="button"
        className="fc-album-tap"
        aria-expanded={isOpen}
        aria-label={`${drop.track}: ${isOpen ? 'hide' : 'show'} drop details`}
        tabIndex={isCopy ? -1 : 0}
        onMouseDown={keepFocus}
        onClick={(e) => {
          e.currentTarget.parentElement.scrollIntoView({
            behavior: 'smooth',
            block: 'nearest',
            inline: 'nearest',
          })
          onToggle()
        }}
      />
      <div className="fc-flip">
        <div className="fc-face fc-front">
          <img src={drop.cover} alt="" loading="lazy" decoding="async" draggable="false" onError={onBroken} />
        </div>
        <div className="fc-face fc-back" aria-hidden={!isOpen}>
          <p className="fc-track-name">{drop.track}</p>
          {drop.title && <p className="fc-drop-name">{drop.title}</p>}
          <dl className="fc-facts">
            <div>
              <dt>Status</dt>
              <dd className={drop.status === 'Live now' ? 'is-live' : undefined}>{drop.status}</dd>
            </div>
            <div>
              <dt>Location</dt>
              <dd>{formatCoords(drop)}</dd>
            </div>
            <div>
              <dt>Duration</dt>
              <dd>{formatDuration(drop.hours)}</dd>
            </div>
          </dl>
          <a
            className="fc-app"
            href={appLink()}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={isOpen && !isCopy ? 0 : -1}
            onMouseDown={keepFocus}
          >
            Get the app
          </a>
        </div>
      </div>
    </li>
  )
}

/* ------------------------------------------------------------------ */
/* Styles                                                              */
/* ------------------------------------------------------------------ */

const css = `
.fc-band {
  position: relative;
  padding: clamp(110px, 14vw, 200px) 0 clamp(48px, 8vw, 120px);
  overflow: hidden;
}
.fc-map {
  position: absolute !important;
  top: 0;
  left: 0;
  width: 100%;
  opacity: 0;
  transition: opacity 0.8s ease;
}
.fc-map.is-ready { opacity: 1; }
/* Keep the Mapbox logo and credits inside the visible part of the map. */
.fc-map .mapboxgl-control-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: var(--fc-band-height, 100%);
}
.fc-track {
  position: relative;
  display: flex;
  overflow-x: auto;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
}
.fc-track::-webkit-scrollbar { display: none; }
.fc-track:focus-visible { outline: 3px solid #0a0a0a; outline-offset: 6px; }
.fc-set {
  display: flex;
  flex: none;
  margin: 0;
  padding: 0;
  list-style: none;
}
.fc-card {
  box-sizing: border-box;
  flex: none;
  width: min(340px, 78vw);
  margin: 0 20px 0 0;
  padding: 32px 28px 36px;
  border: 2px solid #0a0a0a;
  border-radius: 28px;
  background: #edc746;
  color: #0a0a0a;
}
.fc-icon { display: block; width: 72px; height: 72px; margin-bottom: 36px; }
.fc-title {
  margin: 0 0 12px;
  font-family: var(--font-mono, 'Neuropol', sans-serif);
  font-size: 21px;
  font-weight: 700;
  line-height: 1.25;
}
.fc-body {
  margin: 0;
  font-family: 'DM Sans', sans-serif;
  font-size: 17px;
  line-height: 1.55;
}
.fc-toggle {
  position: relative;
  z-index: 1;
  display: block;
  min-height: 44px;
  margin: 24px auto 0;
  padding: 0 24px;
  border: 0;
  border-radius: 22px;
  background: #0a0a0a;
  color: #edc746;
  font-family: var(--font-mono, 'Neuropol', sans-serif);
  font-size: 13px;
  cursor: pointer;
}
.fc-toggle:focus-visible { outline: 3px solid #0a0a0a; outline-offset: 3px; }
.fc-stage {
  position: relative;
  z-index: 1;
  transition: opacity 0.5s ease, transform 0.5s ease, visibility 0.5s;
}
/* The feature cards step aside so the map can show the open drop. */
.fc-stage.is-aside { opacity: 0; visibility: hidden; transform: translateY(-16px); }
.fc-albums { z-index: 1; margin-top: 12px; padding: 8px 0; }
.fc-album {
  position: relative;
  flex: none;
  width: 240px;
  height: 240px;
  margin: 0 20px 0 0;
  perspective: 1000px;
  scroll-margin: 20px;
}
.fc-album-tap {
  position: absolute;
  inset: 0;
  padding: 0;
  border: 0;
  border-radius: 24px;
  background: none;
  cursor: pointer;
}
.fc-album-tap:focus-visible { outline: 3px solid #0a0a0a; outline-offset: 3px; }
.fc-flip {
  position: absolute;
  inset: 0;
  transform-style: preserve-3d;
  transition: transform 0.6s cubic-bezier(0.2, 0.7, 0.2, 1);
  pointer-events: none;
}
.fc-album.is-open .fc-flip { transform: rotateY(180deg); }
.fc-face {
  box-sizing: border-box;
  position: absolute;
  inset: 0;
  overflow: hidden;
  border: 2px solid #0a0a0a;
  border-radius: 24px;
  -webkit-backface-visibility: hidden;
  backface-visibility: hidden;
}
.fc-front { background: #0a0a0a; }
.fc-front img { display: block; width: 100%; height: 100%; object-fit: cover; }
.fc-back {
  display: flex;
  flex-direction: column;
  padding: 18px;
  background: #0a0a0a;
  color: #edc746;
  transform: rotateY(180deg);
  font-family: 'DM Sans', sans-serif;
}
.fc-track-name, .fc-drop-name {
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.fc-track-name { font-family: var(--font-mono, 'Neuropol', sans-serif); font-size: 16px; font-weight: 700; line-height: 1.3; }
.fc-drop-name { font-size: 14px; line-height: 1.4; }
.fc-facts { display: grid; gap: 4px; margin: 12px 0 0; font-size: 13px; line-height: 1.4; }
.fc-facts div { display: flex; flex-wrap: wrap; column-gap: 8px; }
.fc-facts dt { opacity: 0.75; }
.fc-facts dd { margin: 0; }
.fc-facts .is-live { color: #6eff8e; font-weight: 700; }
.fc-app {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  margin-top: auto;
  border-radius: 14px;
  background: #edc746;
  color: #0a0a0a;
  font-size: 15px;
  font-weight: 700;
  text-decoration: none;
}
.fc-album.is-open .fc-app { pointer-events: auto; }
.fc-app:focus-visible { outline: 3px solid #6eff8e; outline-offset: 2px; }
.fc-pin {
  width: 22px;
  height: 22px;
  border: 4px solid #0a0a0a;
  border-radius: 50%;
  background: #edc746;
  box-shadow: 0 0 0 10px rgba(237, 199, 70, 0.45);
  box-sizing: border-box;
}
@media (prefers-reduced-motion: reduce) {
  .fc-flip, .fc-stage, .fc-map { transition: none; }
}
`

/* ------------------------------------------------------------------ */
/* The band                                                            */
/* ------------------------------------------------------------------ */

export default function FeatureCarousel() {
  const stageRef = useRef(null)
  const [playing, setPlaying] = useState(
    () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
  const [drops, setDrops] = useState([])
  const [open, setOpen] = useState(null) // { key, drop }
  const [mapReady, setMapReady] = useState(false)
  const handleReady = useCallback(() => setMapReady(true), [])

  useEffect(() => {
    const request = new AbortController()
    fetchDrops(request.signal)
      .then(setDrops)
      .catch((err) => {
        if (err.name !== 'AbortError') console.warn('Recent drops unavailable', err)
      })
    return () => request.abort()
  }, [])

  // Tap anywhere else, or press Escape, to close.
  useEffect(() => {
    if (!open) return undefined
    const onClick = (e) => { if (!e.target.closest('.fc-album')) setOpen(null) }
    const onKey = (e) => { if (e.key === 'Escape') setOpen(null) }
    document.addEventListener('click', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('click', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const target = useMemo(() => (open ? open.drop : null), [open])
  const showingDrop = Boolean(open) && mapReady

  return (
    <section className="fc-band" aria-label="What you get with Pull">
      <style>{css}</style>
      <GlobeBackdrop target={target} stageRef={stageRef} onReady={handleReady} />

      <div ref={stageRef} className={showingDrop ? 'fc-stage is-aside' : 'fc-stage'}>
        <DriftRow label="Features" direction={1} moving={playing} count={FEATURES.length} itemWidth={300}>
          {() =>
            FEATURES.map((f) => (
              <li key={f.title} className="fc-card">
                <svg className="fc-icon" viewBox={f.box || '0 0 256 256'} fill="currentColor" aria-hidden="true">
                  <path d={f.icon} />
                </svg>
                <h3 className="fc-title">{f.title}</h3>
                <p className="fc-body">{f.body}</p>
              </li>
            ))
          }
        </DriftRow>
      </div>

      {drops.length > 0 && (
        <DriftRow
          key={drops.length}
          label="Recent drops"
          className="fc-albums"
          direction={-1}
          moving={playing && !open}
          count={drops.length}
          itemWidth={260}
        >
          {(copy, isCopy) =>
            drops.map((drop) => {
              const key = `${copy}-${drop.id}`
              const isOpen = open?.key === key
              return (
                <Album
                  key={drop.id}
                  drop={drop}
                  isCopy={isCopy}
                  isOpen={isOpen}
                  onToggle={() => setOpen(isOpen ? null : { key, drop })}
                  onBroken={() => setDrops((all) => all.filter((d) => d.id !== drop.id))}
                />
              )
            })
          }
        </DriftRow>
      )}

      <button type="button" className="fc-toggle" onClick={() => setPlaying((p) => !p)}>
        {playing ? 'Pause' : 'Play'}
      </button>
    </section>
  )
}
