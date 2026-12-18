import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

type Star = {
  x: number
  y: number
  radius: number
  alpha: number
  phase: number
  speed: number
  depth: number
  hue: number
}

type PawPrint = {
  x: number
  y: number
  size: number
  angle: number
  hue: number
  born: number
  duration: number
  ripple: boolean
}

type Streak = {
  x: number
  y: number
  vx: number
  vy: number
  born: number
  duration: number
}

const interactiveSelector = 'a,button,input,textarea,select,option,[role="button"],[role="link"],[contenteditable="true"],[tabindex]:not([tabindex="-1"])'

function drawPaw(context: CanvasRenderingContext2D, paw: PawPrint, now: number) {
  const age = Math.max(0, now - paw.born)
  const progress = Math.min(1, age / paw.duration)
  const fade = (1 - progress) ** 1.35
  const appear = Math.min(1, age / 90)
  const scale = paw.size * appear * (1 - progress * 0.12)
  const color = paw.hue === 0 ? '66, 211, 245' : paw.hue === 1 ? '244, 250, 255' : '190, 166, 255'

  context.save()
  context.translate(paw.x, paw.y)
  context.rotate(paw.angle)
  context.scale(scale, scale)
  context.globalAlpha = fade * (paw.ripple ? 0.82 : 0.42)
  context.shadowColor = `rgba(${color}, .75)`
  context.shadowBlur = paw.ripple ? 18 : 10
  context.fillStyle = `rgba(${color}, .9)`
  context.beginPath()
  context.ellipse(0, 3, 5.2, 4.2, 0, 0, Math.PI * 2)
  context.fill()
  for (const [x, y, radius, angle] of [[-5.3, -3.2, 2.15, -0.5], [-1.8, -6.1, 2.2, -0.16], [2.4, -6.1, 2.2, 0.16], [5.8, -3.2, 2.15, 0.5]] as const) {
    context.beginPath()
    context.ellipse(x, y, radius, radius * 1.18, angle, 0, Math.PI * 2)
    context.fill()
  }
  context.restore()

  if (paw.ripple && progress < 1) {
    context.save()
    context.globalAlpha = (1 - progress) * 0.45
    context.strokeStyle = `rgba(${color}, .8)`
    context.lineWidth = 1.4
    context.shadowColor = `rgba(${color}, .7)`
    context.shadowBlur = 10
    context.beginPath()
    context.arc(paw.x, paw.y, 8 + progress * 38, 0, Math.PI * 2)
    context.stroke()
    context.restore()
  }
}

export default function HomeVisualEffects({ homeEnabled }: { homeEnabled: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const starsCanvasRef = useRef<HTMLCanvasElement>(null)
  const trailCanvasRef = useRef<HTMLCanvasElement>(null)
  const cursorRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    const starsCanvas = starsCanvasRef.current
    const trailCanvas = trailCanvasRef.current
    const cursor = cursorRef.current
    const starsContext = starsCanvas?.getContext('2d')
    const trailContext = trailCanvas?.getContext('2d')
    if (!root || !starsCanvas || !trailCanvas || !cursor || !starsContext || !trailContext) return

    const pointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)')
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    let activePointer = pointerQuery.matches && !motionQuery.matches
    let reducedMotion = motionQuery.matches
    let width = 0
    let height = 0
    let pixelRatio = 1
    let frame = 0
    let lastPrintAt = 0
    let lastX: number | null = null
    let lastY: number | null = null
    let lastPrintX: number | null = null
    let lastPrintY: number | null = null
    let lastPointerAt = 0
    let smoothX: number | null = null
    let smoothY: number | null = null
    let shootingStar: { x: number; y: number; vx: number; vy: number; born: number; duration: number } | null = null
    let nextShootingStar = performance.now() + 5000 + Math.random() * 9000
    const stars: Star[] = []
    const paws: PawPrint[] = []
    const streaks: Streak[] = []

    const setCanvasSize = (canvas: HTMLCanvasElement, context: CanvasRenderingContext2D, w: number, h: number, ratio: number) => {
      canvas.width = Math.max(1, Math.round(w * ratio))
      canvas.height = Math.max(1, Math.round(h * ratio))
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
    }

    const resize = () => {
      width = Math.max(1, window.innerWidth)
      height = Math.max(1, window.innerHeight)
      pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5)
      setCanvasSize(starsCanvas, starsContext, width, height, pixelRatio)
      resizeTrailCanvas()
      stars.length = 0
      const count = Math.min(320, Math.max(130, Math.round((width * height) / 8000)))
      for (let index = 0; index < count; index += 1) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: Math.random() < 0.06 ? 1.3 + Math.random() * 1.1 : 0.35 + Math.random() * 0.85,
          alpha: 0.25 + Math.random() * 0.62,
          phase: Math.random() * Math.PI * 2,
          speed: 0.35 + Math.random() * 1.2,
          depth: 0.2 + Math.random() * 0.8,
          hue: Math.random() < 0.12 ? 2 : Math.random() < 0.45 ? 0 : 1,
        })
      }
      if (reducedMotion) draw(performance.now(), true)
    }

    const resizeTrailCanvas = () => {
      const trailWidth = document.documentElement.clientWidth
      const trailHeight = window.innerHeight
      trailCanvas.style.width = `${trailWidth}px`
      trailCanvas.style.height = `${trailHeight}px`
      setCanvasSize(trailCanvas, trailContext, trailWidth, trailHeight, pixelRatio)
    }

    const draw = (now: number, staticFrame = false) => {
      if (!starsContext || !trailContext) return
      if (lastX !== null && lastY !== null) {
        smoothX = smoothX === null ? lastX : smoothX + (lastX - smoothX) * 0.075
        smoothY = smoothY === null ? lastY : smoothY + (lastY - smoothY) * 0.075
      }
      const normalizedX = smoothX === null ? 0 : ((smoothX / Math.max(1, window.innerWidth)) - 0.5)
      const normalizedY = smoothY === null ? 0 : ((smoothY / Math.max(1, window.innerHeight)) - 0.5)
      const pointerInfluence = lastX === null ? 0 : Math.max(0, 1 - (now - lastPointerAt) / 1600)
      starsContext.clearRect(0, 0, width, height)

      if (homeEnabled) for (const star of stars) {
        let dx = 0
        let dy = 0
        if (!reducedMotion && lastX !== null && lastY !== null && pointerInfluence > 0) {
          const x = star.x - (smoothX ?? lastX)
          const y = star.y - (smoothY ?? lastY)
          const distance = Math.sqrt(x * x + y * y)
          const gravity = Math.max(0, 1 - distance / 190) ** 2 * 8 * star.depth * pointerInfluence
          const parallax = star.depth * 5
          dx = -x / Math.max(distance, 1) * gravity - normalizedX * parallax * pointerInfluence
          dy = -y / Math.max(distance, 1) * gravity - normalizedY * parallax * pointerInfluence
        }
        const twinkle = reducedMotion ? 1 : 0.72 + Math.sin(now / 1000 * star.speed + star.phase) * 0.22
        const color = star.hue === 0 ? '111, 218, 249' : star.hue === 2 ? '198, 177, 255' : '240, 247, 255'
        const px = star.x + dx
        const py = star.y + dy
        starsContext.globalAlpha = star.alpha * twinkle
        starsContext.fillStyle = `rgb(${color})`
        if (star.radius > 1.25) {
          starsContext.shadowColor = `rgba(${color}, .9)`
          starsContext.shadowBlur = 12
        } else starsContext.shadowBlur = 0
        starsContext.beginPath()
        starsContext.arc(px, py, star.radius, 0, Math.PI * 2)
        starsContext.fill()
        if (star.radius > 1.25) {
          starsContext.globalAlpha *= 0.35
          starsContext.fillRect(px - 5, py - 0.35, 10, 0.7)
          starsContext.fillRect(px - 0.35, py - 5, 0.7, 10)
        }
      }
      starsContext.globalAlpha = 1
      starsContext.shadowBlur = 0

      if (homeEnabled && !reducedMotion && now >= nextShootingStar && !shootingStar) {
        shootingStar = {
          x: Math.random() * width * 0.7 + width * 0.15,
          y: Math.random() * height * 0.45,
          vx: 4 + Math.random() * 3,
          vy: 1.2 + Math.random() * 1.5,
          born: now,
          duration: 650,
        }
      }
      if (homeEnabled && shootingStar) {
        const age = now - shootingStar.born
        if (age >= shootingStar.duration) {
          shootingStar = null
          nextShootingStar = now + 12000 + Math.random() * 16000
        } else {
          const progress = age / shootingStar.duration
          const x = shootingStar.x + shootingStar.vx * age / 16
          const y = shootingStar.y + shootingStar.vy * age / 16
          const color = '130, 224, 255'
          const tail = starsContext.createLinearGradient(x, y, x - 65, y - 22)
          tail.addColorStop(0, `rgba(${color}, ${(1 - progress) * 0.9})`)
          tail.addColorStop(1, `rgba(${color}, 0)`)
          starsContext.globalAlpha = 1 - progress
          starsContext.strokeStyle = tail
          starsContext.lineWidth = 1.6
          starsContext.shadowColor = `rgba(${color}, .8)`
          starsContext.shadowBlur = 8
          starsContext.beginPath()
          starsContext.moveTo(x, y)
          starsContext.lineTo(x - 65, y - 22)
          starsContext.stroke()
          starsContext.globalAlpha = 1
          starsContext.shadowBlur = 0
        }
      }

      trailContext.clearRect(0, 0, window.innerWidth, window.innerHeight)
      for (let index = streaks.length - 1; index >= 0; index -= 1) {
        const streak = streaks[index]
        const progress = (now - streak.born) / streak.duration
        if (progress >= 1) {
          streaks.splice(index, 1)
          continue
        }
        trailContext.globalAlpha = (1 - progress) * 0.14
        trailContext.strokeStyle = 'rgba(95, 209, 250, .85)'
        trailContext.lineWidth = 1
        const length = Math.min(42, 9 + Math.hypot(streak.vx, streak.vy) * 1.8)
        const speed = Math.max(1, Math.hypot(streak.vx, streak.vy))
        trailContext.beginPath()
        trailContext.moveTo(streak.x, streak.y)
        trailContext.lineTo(streak.x - streak.vx / speed * length, streak.y - streak.vy / speed * length)
        trailContext.stroke()
      }
      for (let index = paws.length - 1; index >= 0; index -= 1) {
        if (now - paws[index].born >= paws[index].duration) {
          paws.splice(index, 1)
          continue
        }
        drawPaw(trailContext, paws[index], now)
      }
      trailContext.globalAlpha = 1

      if (!staticFrame && (!reducedMotion || paws.length || streaks.length || shootingStar)) {
        frame = window.requestAnimationFrame(next => draw(next))
      } else {
        frame = 0
      }
    }

    const start = () => {
      if (!frame && document.visibilityState === 'visible' && !reducedMotion) frame = window.requestAnimationFrame(draw)
      else if (reducedMotion) draw(performance.now(), true)
    }
    const stop = () => {
      if (frame) window.cancelAnimationFrame(frame)
      frame = 0
    }
    const updatePointerMode = () => {
      activePointer = pointerQuery.matches && !motionQuery.matches
      reducedMotion = motionQuery.matches
      document.body.classList.toggle('nexus-pointer-active', activePointer)
      root.classList.toggle('home-active', homeEnabled)
      cursor.style.display = activePointer ? 'block' : 'none'
      if (!activePointer) {
        paws.length = 0
        streaks.length = 0
        cursor.classList.remove('paw-pressed')
        stop()
        draw(performance.now(), true)
      } else start()
    }
    const onPointerMove = (event: PointerEvent) => {
      if (!activePointer || event.pointerType !== 'mouse') return
      const target = event.target instanceof Element ? event.target : null
      const selection = window.getSelection()
      const isEditable = Boolean(target?.closest('input,textarea,select,option,[contenteditable="true"]'))
      const isInteractive = Boolean(target?.closest(interactiveSelector))
      const selectingText = Boolean(selection && !selection.isCollapsed)
      cursor.classList.toggle('paw-hidden', isEditable || selectingText)
      cursor.classList.toggle('paw-hover', isInteractive)
      cursor.style.transform = `translate3d(${event.clientX - 22}px, ${event.clientY - 23}px, 0)`
      if (isInteractive || selectingText) {
        lastPrintX = null
        lastPrintY = null
      }
      if (lastX !== null && lastY !== null) {
        const dx = event.clientX - lastX
        const dy = event.clientY - lastY
        const distance = Math.hypot(dx, dy)
        const speed = distance / Math.max(1, event.timeStamp - lastPointerAt) * 16
        if (speed > 16 && streaks.length < 12) {
          streaks.push({ x: event.clientX, y: event.clientY, vx: dx / Math.max(distance, 1) * Math.min(speed, 34), vy: dy / Math.max(distance, 1) * Math.min(speed, 34), born: performance.now(), duration: 230 })
        }
        if (!isInteractive && event.timeStamp - lastPrintAt > 20 && paws.length < 28) {
          const fromX = lastPrintX ?? lastX
          const fromY = lastPrintY ?? lastY
          const printDistance = Math.hypot(event.clientX - fromX, event.clientY - fromY)
          const printCount = Math.min(5, Math.floor(printDistance / 30), 28 - paws.length)
          for (let index = 1; index <= printCount; index += 1) {
            const ratio = index / printCount
            paws.push({
              x: fromX + (event.clientX - fromX) * ratio,
              y: fromY + (event.clientY - fromY) * ratio,
              size: 0.72 + Math.random() * 0.18,
              angle: (Math.random() - 0.5) * 0.45 + (paws.length % 2 ? -0.12 : 0.12),
              hue: Math.random() < 0.1 ? 2 : Math.random() < 0.55 ? 0 : 1,
              born: performance.now(),
              duration: 640 + Math.random() * 240,
              ripple: false,
            })
          }
          if (printCount) {
            lastPrintX = event.clientX
            lastPrintY = event.clientY
          }
          lastPrintAt = event.timeStamp
        }
      }
      lastX = event.clientX
      lastY = event.clientY
      lastPointerAt = event.timeStamp
      start()
    }
    const onPointerDown = (event: PointerEvent) => {
      if (!activePointer || event.pointerType !== 'mouse') return
      cursor.classList.add('paw-pressed')
      window.setTimeout(() => cursor.classList.remove('paw-pressed'), 160)
      if (paws.length < 28) paws.push({
        x: event.clientX,
        y: event.clientY,
        size: 1.05,
        angle: (Math.random() - 0.5) * 0.2,
        hue: 0,
        born: performance.now(),
        duration: 850,
        ripple: true,
      })
      start()
    }
    const onPointerUp = () => cursor.classList.remove('paw-pressed')
    const onVisibilityChange = () => document.visibilityState === 'visible' ? start() : stop()
    const onSelectionChange = () => {
      const selecting = window.getSelection()?.isCollapsed === false
      cursor.classList.toggle('paw-hidden', selecting)
      document.body.classList.toggle('nexus-text-selecting', selecting)
    }
    const onViewportResize = () => {
      resizeTrailCanvas()
      start()
    }
    const observer = new ResizeObserver(resize)
    observer.observe(root)
    resize()
    updatePointerMode()
    pointerQuery.addEventListener('change', updatePointerMode)
    motionQuery.addEventListener('change', updatePointerMode)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerdown', onPointerDown, { passive: true })
    window.addEventListener('pointerup', onPointerUp, { passive: true })
    window.addEventListener('resize', onViewportResize, { passive: true })
    document.addEventListener('visibilitychange', onVisibilityChange)
    document.addEventListener('selectionchange', onSelectionChange)
    return () => {
      stop()
      observer.disconnect()
      pointerQuery.removeEventListener('change', updatePointerMode)
      motionQuery.removeEventListener('change', updatePointerMode)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('resize', onViewportResize)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      document.removeEventListener('selectionchange', onSelectionChange)
      document.body.classList.remove('nexus-pointer-active')
      document.body.classList.remove('nexus-text-selecting')
    }
  }, [homeEnabled])

  return createPortal(<>
    <div ref={rootRef} className={`nexus-visual-effects ${homeEnabled ? 'home-active' : ''}`} aria-hidden="true">
      <canvas ref={starsCanvasRef} className="nexus-starfield"/>
    </div>
      <canvas ref={trailCanvasRef} className="nexus-paw-trail" aria-hidden="true"/>
      <div ref={cursorRef} className="nexus-paw-cursor" aria-hidden="true">
        <svg viewBox="0 0 44 48" focusable="false">
          <path className="paw-toe" d="M10.4 18.1c-2.6.1-4.1-2.6-3.6-5.5.4-2.9 2.4-5.1 4.7-4.7 2.4.4 3.2 3.1 2.8 5.8-.4 2.6-1.6 4.3-3.9 4.4Z"/>
          <path className="paw-toe" d="M19.2 13.9c-2.5 0-3.9-2.8-3.4-5.8.4-3 2.3-5.1 4.6-4.8 2.4.4 3.2 3.1 2.8 5.8-.4 2.8-1.7 4.7-4 4.8Z"/>
          <path className="paw-toe" d="M27.3 14c-2.5-.2-3.8-2.9-3.2-5.8.5-2.9 2.4-5 4.7-4.5 2.3.4 3 3.2 2.6 5.9-.5 2.7-1.8 4.6-4.1 4.4Z"/>
          <path className="paw-toe" d="M34.2 18.6c-2.4-.5-3.2-3.4-2.3-6.2.9-2.8 3.1-4.5 5.3-3.7 2.2.8 2.5 3.6 1.7 6.2-.8 2.6-2.5 4.2-4.7 3.7Z"/>
          <path className="paw-pad" d="M22.1 17.1c-5.8 0-11.3 5.4-11.1 12.1.1 5.6 4.8 9.3 11 9.3 6.3 0 10.9-3.7 11-9.3.2-6.7-5.2-12.1-10.9-12.1Z"/>
        </svg>
      </div>
    </>, document.body)
}
