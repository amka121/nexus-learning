import { useEffect, useRef, useState } from 'react'
import { Pause, Play, RotateCcw, Sparkles } from 'lucide-react'
import type { Lang } from './data'

type ArcadeGame = 'cosmic' | 'memory'
type RecordGame = (game: ArcadeGame, outcome: string, moves: number, score: number, seconds: number) => void

const words = (lang: Lang, english: string, mongolian: string) => lang === 'en' ? english : mongolian

type MemoryCard = { id: number; symbol: string; matched: boolean }
const memorySymbols = ['🐾', '🪐', '🌙', '⭐', '🚀', '🌌', '🛰️', '☄️', '🛸', '🌟', '🪄', '🐈', '💫', '🌍', '🔭', '🧑‍🚀', '🌠', '🧩']

const makeMemoryDeck = (size: 4 | 6): MemoryCard[] => {
  const pairs = size * size / 2
  const symbols = memorySymbols.slice(0, pairs)
  return [...symbols, ...symbols]
    .map((symbol, index) => ({ id: index, symbol, matched: false }))
    .sort(() => Math.random() - 0.5)
}

export function MemoryMatchPanel({ lang, onRecord }: { lang: Lang; onRecord: RecordGame }) {
  const [size, setSize] = useState<4 | 6>(4)
  const [cards, setCards] = useState(() => makeMemoryDeck(4))
  const [flipped, setFlipped] = useState<number[]>([])
  const [moves, setMoves] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const [started, setStarted] = useState(false)
  const [finished, setFinished] = useState(false)
  const [sound, setSound] = useState(false)
  const [best, setBest] = useState<Record<'4' | '6', number>>(() => {
    try { return JSON.parse(localStorage.getItem('nexus-memory-best') || '{"4":0,"6":0}') as Record<'4' | '6', number> }
    catch { return { '4': 0, '6': 0 } }
  })
  const lock = useRef(false)
  const recorded = useRef(false)
  const soundRef = useRef(sound)

  useEffect(() => { soundRef.current = sound }, [sound])
  useEffect(() => {
    if (!started || finished) return
    const timer = window.setInterval(() => setSeconds(value => value + 1), 1000)
    return () => window.clearInterval(timer)
  }, [started, finished])
  useEffect(() => {
    if (!cards.length || cards.some(card => !card.matched) || finished) return
    setFinished(true)
    const score = Math.max(0, cards.length * 25 - moves * 8 - seconds)
    const nextBest = Math.max(best[String(size) as '4' | '6'] || 0, score)
    const next = { ...best, [String(size)]: nextBest }
    setBest(next)
    try { localStorage.setItem('nexus-memory-best', JSON.stringify(next)) } catch { /* Local record remains available for this round. */ }
    if (!recorded.current) {
      recorded.current = true
      onRecord('memory', 'Completed', moves, score, seconds)
    }
  }, [cards, finished, moves, seconds, best, size, onRecord])

  const playSound = (frequency: number) => {
    if (!soundRef.current) return
    try {
      const AudioContextConstructor = window.AudioContext
      const audio = new AudioContextConstructor()
      const oscillator = audio.createOscillator()
      const gain = audio.createGain()
      oscillator.type = 'sine'
      oscillator.frequency.value = frequency
      gain.gain.setValueAtTime(0.06, audio.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.12)
      oscillator.connect(gain); gain.connect(audio.destination)
      oscillator.start(); oscillator.stop(audio.currentTime + 0.12)
      oscillator.onended = () => { void audio.close() }
    } catch { /* Audio is optional; the game remains playable without it. */ }
  }

  const flipCard = (index: number) => {
    if (lock.current || finished || flipped.includes(index) || cards[index].matched) return
    setStarted(true)
    playSound(440)
    if (flipped.length === 0) { setFlipped([index]); return }
    const first = flipped[0]
    setMoves(value => value + 1)
    if (cards[first].symbol === cards[index].symbol) {
      setCards(current => current.map((card, cardIndex) => cardIndex === first || cardIndex === index ? { ...card, matched: true } : card))
      setFlipped([])
      playSound(660)
      return
    }
    setFlipped([first, index])
    lock.current = true
    window.setTimeout(() => {
      setFlipped([])
      lock.current = false
    }, 750)
  }

  const restart = (nextSize = size) => {
    setSize(nextSize)
    setCards(makeMemoryDeck(nextSize))
    setFlipped([])
    setMoves(0)
    setSeconds(0)
    setStarted(false)
    setFinished(false)
    lock.current = false
    recorded.current = false
  }
  const score = Math.max(0, cards.length * 25 - moves * 8 - seconds)

  return <section className="memory-layout">
    <div className="memory-main">
      <header className="arcade-toolbar"><div><span className="eyebrow">{words(lang, 'MATCH THE COSMIC PAIRS', 'САНСАРЫН ХОСЫГ ОЛ')}</span><h2>{words(lang, 'Memory Match', 'Ой тогтоолтын хос')}</h2></div><div className="arcade-actions">
        <label>{words(lang, 'Grid', 'Самбар')}<select value={size} onChange={event => restart(Number(event.target.value) as 4 | 6)}><option value={4}>4 × 4 · {words(lang, 'Beginner', 'Эхлэл')}</option><option value={6}>6 × 6 · {words(lang, 'Advanced', 'Ахисан')}</option></select></label>
        <button className="button button-small button-ghost" aria-pressed={sound} onClick={() => setSound(value => !value)}>{sound ? words(lang, 'Sound on', 'Дуу асаалттай') : words(lang, 'Sound off', 'Дуу хаалттай')}</button>
        <button className="button button-small" onClick={() => restart()}><RotateCcw size={14}/>{words(lang, 'Restart', 'Дахин эхлүүлэх')}</button>
      </div></header>
      <div className="memory-stats"><span>{words(lang, 'Moves', 'Нүүдэл')} <b>{moves}</b></span><span>{words(lang, 'Time', 'Хугацаа')} <b>{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</b></span><span>{words(lang, 'Score', 'Оноо')} <b>{score}</b></span><span>{words(lang, 'Personal best', 'Хувийн дээд')} <b>{best[String(size) as '4' | '6'] || 0}</b></span></div>
      <div className={`memory-grid memory-grid-${size}`} role="grid" aria-label={`${size} by ${size} ${words(lang, 'memory cards', 'санах ойн карт')}`}>
        {cards.map((card, index) => {
          const visible = card.matched || flipped.includes(index)
          return <button key={card.id} role="gridcell" className={`memory-card ${visible ? 'face-up' : ''} ${card.matched ? 'matched' : ''}`} onClick={() => flipCard(index)} aria-label={visible ? `${words(lang, 'Card', 'Карт')} ${index + 1}: ${card.symbol}${card.matched ? `, ${words(lang, 'matched', 'таарсан')}` : ''}` : `${words(lang, 'Hidden card', 'Далд карт')} ${index + 1}`} aria-pressed={visible} disabled={card.matched || finished}>
            <span>{visible ? card.symbol : '✦'}</span>
          </button>
        })}
      </div>
      {finished && <div className="arcade-finish"><Sparkles size={18}/><b>{words(lang, 'All pairs found!', 'Бүх хосыг оллоо!')}</b><span>{words(lang, 'Final score', 'Эцсийн оноо')}: {score}</span></div>}
      <p className="arcade-help">{words(lang, 'Flip two cards per turn. Matching pairs stay open; mismatches turn back over.', 'Нэг ээлжид хоёр карт эргүүлнэ. Таарсан хос нээлттэй үлдэж, зөрсөн карт буцаад хаагдана.')}</p>
    </div>
  </section>
}

type Target = { x: number; y: number; vx: number; vy: number; radius: number; kind: 'asteroid' | 'friendly' | 'bonus'; phase: number }
type Shot = { x: number; y: number; vx: number; vy: number; life: number }
type Particle = { x: number; y: number; vx: number; vy: number; life: number; color: string }
type CosmicStatus = 'ready' | 'playing' | 'paused' | 'over'
type CosmicState = {
  targets: Target[]; shots: Shot[]; particles: Particle[]; stars: { x: number; y: number; radius: number; alpha: number }[]
  shipX: number; aimX: number; aimY: number; score: number; combo: number; hits: number; fired: number; lives: number
  elapsed: number; spawn: number; slowUntil: number; width: number; height: number
}

const newCosmicState = (): CosmicState => ({
  targets: [], shots: [], particles: [], stars: [], shipX: 0, aimX: 0, aimY: 0, score: 0, combo: 0, hits: 0, fired: 0, lives: 3,
  elapsed: 0, spawn: 0, slowUntil: 0, width: 0, height: 0,
})

export function CosmicDefenderPanel({ lang, onRecord }: { lang: Lang; onRecord: RecordGame }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const gameRef = useRef<CosmicState>(newCosmicState())
  const statusRef = useRef<CosmicStatus>('ready')
  const onRecordRef = useRef(onRecord)
  const recorded = useRef(false)
  const [status, setStatus] = useState<CosmicStatus>('ready')
  const [score, setScore] = useState(0)
  const [combo, setCombo] = useState(0)
  const [lives, setLives] = useState(3)
  const [secondsLeft, setSecondsLeft] = useState(60)
  const [sound, setSound] = useState(false)
  const [highScore, setHighScore] = useState(() => {
    try { return Number(localStorage.getItem('nexus-cosmic-best') || 0) }
    catch { return 0 }
  })
  const highScoreRef = useRef(highScore)
  const soundRef = useRef(false)
  const audioRef = useRef<AudioContext | null>(null)
  const lastHudUpdate = useRef(0)

  useEffect(() => { onRecordRef.current = onRecord }, [onRecord])
  useEffect(() => { statusRef.current = status }, [status])
  useEffect(() => { soundRef.current = sound }, [sound])

  const tone = (frequency: number, duration = 0.08) => {
    if (!soundRef.current) return
    try {
      const AudioContextConstructor = window.AudioContext
      const audio = audioRef.current || new AudioContextConstructor()
      audioRef.current = audio
      if (audio.state === 'suspended') void audio.resume()
      const oscillator = audio.createOscillator()
      const gain = audio.createGain()
      oscillator.type = 'triangle'
      oscillator.frequency.value = frequency
      gain.gain.setValueAtTime(0.045, audio.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + duration)
      oscillator.connect(gain); gain.connect(audio.destination)
      oscillator.start(); oscillator.stop(audio.currentTime + duration)
    } catch { /* Audio is optional. */ }
  }

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return
    const game = gameRef.current
    let frame = 0
    let last = performance.now()
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      game.width = Math.max(320, rect.width)
      game.height = Math.max(300, rect.height)
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(game.width * dpr)
      canvas.height = Math.round(game.height * dpr)
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      game.shipX = Math.min(game.shipX || game.width / 2, game.width - 22)
      if (!game.stars.length) game.stars = Array.from({ length: 85 }, () => ({ x: Math.random() * game.width, y: Math.random() * game.height, radius: .4 + Math.random() * 1.2, alpha: .25 + Math.random() * .65 }))
    }
    resize()
    const pointerPosition = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      game.aimX = Math.max(0, Math.min(game.width, event.clientX - rect.left))
      game.aimY = Math.max(0, Math.min(game.height - 30, event.clientY - rect.top))
      if (event.pointerType === 'touch') game.shipX = game.aimX
    }
    const fire = () => {
      if (statusRef.current !== 'playing') return
      const originX = game.shipX
      const originY = game.height - 26
      const dx = game.aimX - originX
      const dy = game.aimY - originY
      const length = Math.max(1, Math.hypot(dx, dy))
      game.shots.push({ x: originX, y: originY, vx: dx / length * 520, vy: dy / length * 520, life: 0 })
      game.fired += 1
      tone(510, .06)
    }
    const onPointerMove = (event: PointerEvent) => pointerPosition(event)
    const onPointerDown = (event: PointerEvent) => { pointerPosition(event); canvas.focus(); fire() }
    const onKey = (event: KeyboardEvent) => {
      if (statusRef.current !== 'playing') return
      if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') { game.shipX = Math.max(22, game.shipX - 28); event.preventDefault() }
      if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') { game.shipX = Math.min(game.width - 22, game.shipX + 28); event.preventDefault() }
      if (event.code === 'Space') { event.preventDefault(); fire() }
    }
    const onVisibility = () => {
      if (document.visibilityState === 'hidden' && statusRef.current === 'playing') setStatus('paused')
    }
    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerdown', onPointerDown)
    canvas.addEventListener('keydown', onKey)
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', onVisibility)

    const draw = (now: number) => {
      const dt = Math.min(.04, (now - last) / 1000)
      last = now
      const width = game.width
      const height = game.height
      context.clearRect(0, 0, width, height)
      const background = context.createLinearGradient(0, 0, width, height)
      background.addColorStop(0, '#071126')
      background.addColorStop(1, '#101e3b')
      context.fillStyle = background
      context.fillRect(0, 0, width, height)
      for (const star of game.stars) {
        context.globalAlpha = star.alpha * (.78 + Math.sin(now / 900 + star.x) * .2)
        context.fillStyle = '#d7f6ff'
        context.beginPath(); context.arc(star.x, star.y, star.radius, 0, Math.PI * 2); context.fill()
      }
      context.globalAlpha = 1
      if (statusRef.current === 'playing') {
        game.elapsed += dt
        const level = Math.floor(game.score / 100) + 1
        game.spawn += dt
        const spawnDelay = Math.max(.38, 1.12 - level * .07)
        if (game.spawn >= spawnDelay) {
          game.spawn = 0
          const roll = Math.random()
          const kind = roll < .15 ? 'friendly' : roll < .28 ? 'bonus' : 'asteroid'
          game.targets.push({ x: 20 + Math.random() * Math.max(1, width - 40), y: -25, vx: (Math.random() - .5) * 28, vy: (70 + level * 10 + Math.random() * 50) * (now < game.slowUntil ? .45 : 1), radius: 12 + Math.random() * 10, kind, phase: Math.random() * 6 })
        }
        for (let index = game.targets.length - 1; index >= 0; index -= 1) {
          const target = game.targets[index]
          target.y += target.vy * dt * (now < game.slowUntil ? .45 : 1)
          target.x += target.vx * dt + Math.sin(now / 300 + target.phase) * dt * 12
          if (target.x < target.radius || target.x > width - target.radius) target.vx *= -1
          if (target.y - target.radius > height) {
            if (target.kind === 'asteroid') { game.lives -= 1; game.combo = 0 }
            game.targets.splice(index, 1)
          }
        }
        for (let index = game.shots.length - 1; index >= 0; index -= 1) {
          const shot = game.shots[index]
          shot.x += shot.vx * dt; shot.y += shot.vy * dt; shot.life += dt
          const hitIndex = game.targets.findIndex(target => Math.hypot(target.x - shot.x, target.y - shot.y) < target.radius + 5)
          if (hitIndex >= 0) {
            const [target] = game.targets.splice(hitIndex, 1)
            for (let n = 0; n < 9; n += 1) game.particles.push({ x: target.x, y: target.y, vx: (Math.random() - .5) * 160, vy: (Math.random() - .5) * 160, life: .38 + Math.random() * .3, color: target.kind === 'friendly' ? '#d9c4ff' : target.kind === 'bonus' ? '#ffdb71' : '#53e6ff' })
            if (target.kind === 'friendly') { game.score = Math.max(0, game.score - 20); game.combo = 0 }
            else {
              game.combo += 1
              game.hits += 1
              game.score += (target.kind === 'bonus' ? 25 : 10) * (1 + Math.floor(game.combo / 5))
              if (target.kind === 'bonus') game.slowUntil = now + 3500
            }
            tone(target.kind === 'friendly' ? 180 : 740, .1)
            game.shots.splice(index, 1)
          } else if (shot.life > 1.8 || shot.y < -10 || shot.x < -10 || shot.x > width + 10) game.shots.splice(index, 1)
        }
        for (let index = game.particles.length - 1; index >= 0; index -= 1) {
          const particle = game.particles[index]
          particle.x += particle.vx * dt; particle.y += particle.vy * dt; particle.life -= dt
          if (particle.life <= 0) game.particles.splice(index, 1)
        }
        if (game.elapsed >= 60 || game.lives <= 0) {
          setStatus('over')
          if (!recorded.current) {
            recorded.current = true
            const duration = Math.round(game.elapsed)
            onRecordRef.current('cosmic', game.lives > 0 ? 'Survived' : 'Shield depleted', game.fired, game.score, duration)
            if (game.score > highScoreRef.current) {
              highScoreRef.current = game.score
              setHighScore(game.score)
              try { localStorage.setItem('nexus-cosmic-best', String(game.score)) } catch { /* The in-memory record remains available. */ }
            }
          }
        }
        if (now - lastHudUpdate.current > 120) {
          lastHudUpdate.current = now
          setScore(game.score); setCombo(game.combo); setLives(game.lives); setSecondsLeft(Math.max(0, 60 - Math.floor(game.elapsed)))
        }
      }

      for (const target of game.targets) {
        const color = target.kind === 'friendly' ? '#c7a6ff' : target.kind === 'bonus' ? '#ffd76d' : '#52dcf4'
        context.save(); context.shadowColor = color; context.shadowBlur = 18
        context.fillStyle = `${color}33`; context.strokeStyle = color; context.lineWidth = 2
        context.beginPath(); context.arc(target.x, target.y, target.radius, 0, Math.PI * 2); context.fill(); context.stroke()
        context.shadowBlur = 0; context.fillStyle = '#ecfaff'; context.font = `${target.radius * 1.1}px sans-serif`; context.textAlign = 'center'; context.textBaseline = 'middle'
        context.fillText(target.kind === 'friendly' ? '✦' : target.kind === 'bonus' ? '★' : '◆', target.x, target.y)
        context.restore()
      }
      for (const shot of game.shots) {
        context.strokeStyle = '#62f2ff'; context.lineWidth = 3; context.shadowColor = '#3dddf7'; context.shadowBlur = 12
        context.beginPath(); context.moveTo(shot.x, shot.y); context.lineTo(shot.x - shot.vx * .035, shot.y - shot.vy * .035); context.stroke(); context.shadowBlur = 0
      }
      for (const particle of game.particles) {
        context.globalAlpha = Math.min(1, particle.life * 2); context.fillStyle = particle.color
        context.beginPath(); context.arc(particle.x, particle.y, 2.3, 0, Math.PI * 2); context.fill()
      }
      context.globalAlpha = 1
      const shipY = height - 23
      context.save(); context.translate(game.shipX, shipY); context.shadowColor = '#57e4f5'; context.shadowBlur = 15
      context.fillStyle = '#e5fbff'; context.strokeStyle = '#54dff2'; context.lineWidth = 2
      context.beginPath(); context.moveTo(0, -17); context.lineTo(14, 12); context.lineTo(0, 7); context.lineTo(-14, 12); context.closePath(); context.fill(); context.stroke(); context.restore()
      if (statusRef.current === 'ready') {
        context.fillStyle = 'rgba(5,12,28,.76)'; context.fillRect(0, height / 2 - 36, width, 72)
        context.fillStyle = '#dffbff'; context.font = '600 17px sans-serif'; context.textAlign = 'center'; context.fillText(words(lang, 'Defend the energy field', 'Энергийн талбарыг хамгаалаарай'), width / 2, height / 2 - 5)
        context.font = '12px sans-serif'; context.fillStyle = '#9fb7d6'; context.fillText(words(lang, 'Aim and tap to fire · avoid violet friendly stars', 'Оноод товшиж бууд · нил ягаан нөхөрсөг одыг бүү оносон'), width / 2, height / 2 + 18)
      }
      if (statusRef.current === 'paused') {
        context.fillStyle = 'rgba(5,12,28,.78)'; context.fillRect(0, 0, width, height)
        context.fillStyle = '#e8faff'; context.font = '600 22px sans-serif'; context.textAlign = 'center'; context.fillText(words(lang, 'Paused', 'Түр зогсоов'), width / 2, height / 2)
      }
      if (statusRef.current === 'over') {
        context.fillStyle = 'rgba(5,12,28,.7)'; context.fillRect(0, 0, width, height)
        context.fillStyle = '#e8faff'; context.font = '600 21px sans-serif'; context.textAlign = 'center'; context.fillText(words(lang, 'Field secured', 'Талбарыг хамгааллаа'), width / 2, height / 2 - 6)
        context.font = '13px sans-serif'; context.fillStyle = '#a4bedb'; context.fillText(`${words(lang, 'Final score', 'Эцсийн оноо')}: ${game.score}`, width / 2, height / 2 + 20)
      }
      frame = window.requestAnimationFrame(draw)
    }
    frame = window.requestAnimationFrame(draw)
    return () => {
      window.cancelAnimationFrame(frame)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVisibility)
      void audioRef.current?.close()
      audioRef.current = null
    }
  }, [])

  const start = () => {
    const game = gameRef.current
    Object.assign(game, newCosmicState())
    game.width = canvasRef.current?.clientWidth || 700
    game.height = canvasRef.current?.clientHeight || 420
    game.shipX = game.width / 2
    game.aimX = game.width / 2
    game.aimY = game.height / 3
    game.stars = Array.from({ length: 85 }, () => ({ x: Math.random() * game.width, y: Math.random() * game.height, radius: .4 + Math.random() * 1.2, alpha: .25 + Math.random() * .65 }))
    recorded.current = false
    setScore(0); setCombo(0); setLives(3); setSecondsLeft(60)
    statusRef.current = 'playing'
    setStatus('playing')
  }
  const pause = () => {
    const next = statusRef.current === 'playing' ? 'paused' : 'playing'
    statusRef.current = next
    setStatus(next)
  }
  const accuracy = gameRef.current.fired ? Math.round(gameRef.current.hits / gameRef.current.fired * 100) : 0

  return <section className="cosmic-layout">
    <header className="arcade-toolbar"><div><span className="eyebrow">{words(lang, 'ARCADE · ENERGY PULSE TRAINING', 'АРКЕЙД · ЭРЧМИЙН ДОЛГИОНЫ ДАДЛАГА')}</span><h2>Cosmic Defender</h2></div><div className="arcade-actions">
      <button className="button button-small button-ghost" aria-pressed={sound} onClick={() => setSound(value => !value)}>{sound ? words(lang, 'Sound on', 'Дуу асаалттай') : words(lang, 'Sound off', 'Дуу хаалттай')}</button>
      {status === 'playing' || status === 'paused' ? <button className="button button-small button-ghost" onClick={pause}>{status === 'playing' ? <Pause size={14}/> : <Play size={14}/>} {status === 'playing' ? words(lang, 'Pause', 'Түр зогсоох') : words(lang, 'Resume', 'Үргэлжлүүлэх')}</button> : <button className="button button-small" onClick={start}><Play size={14}/>{status === 'over' ? words(lang, 'Play again', 'Дахин тоглох') : words(lang, 'Start', 'Эхлэх')}</button>}
    </div></header>
    <div className="cosmic-stats"><span>{words(lang, 'Score', 'Оноо')} <b>{score}</b></span><span>{words(lang, 'Level', 'Түвшин')} <b>{Math.floor(score / 100) + 1}</b></span><span>{words(lang, 'Combo', 'Дараалал')} <b>×{1 + Math.floor(combo / 5)}</b></span><span>{words(lang, 'Shield', 'Хамгаалалт')} <b>{'♥'.repeat(Math.max(0, lives))}</b></span><span>{words(lang, 'Time', 'Хугацаа')} <b>0:{String(secondsLeft).padStart(2, '0')}</b></span><span>{words(lang, 'Accuracy', 'Онох хувь')} <b>{accuracy}%</b></span><span>{words(lang, 'Personal best', 'Хувийн дээд')} <b>{highScore}</b></span></div>
    <canvas ref={canvasRef} className="cosmic-canvas" tabIndex={0} role="application" aria-label={words(lang, 'Cosmic Defender game canvas. Use arrow keys to move and space to fire.', 'Cosmic Defender тоглоом. Сум ашиглан хөдөлж, зай товчоор буудна уу.')} />
    {status === 'over' && <div className="arcade-finish"><Sparkles size={18}/><b>{words(lang, 'Run complete', 'Тоглолт дууслаа')}</b><span>{words(lang, 'Score', 'Оноо')}: {score}</span><span>{words(lang, 'Accuracy', 'Онох хувь')}: {accuracy}%</span></div>}
    <p className="arcade-help">{words(lang, 'Click or tap to aim and fire. Arrow keys / A and D move; Space fires. Cyan targets score points, gold targets slow the field, and violet stars are friendly—avoid them.', 'Оноод товших эсвэл хүрч буудна. Сум эсвэл A, D хөдөлгөнө; зай товчоор буудна. Цэнхэр бай оноо, алтлаг бай талбайг удаашруулна, нил ягаан од нөхөрсөг тул бүү оносон.')}</p>
  </section>
}
