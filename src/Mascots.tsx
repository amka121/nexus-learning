import { useRef, useState, type ReactNode } from 'react'
import type { Lang } from './data'
import { chooseMascotDialogue, getMascotDialogue } from './mascotDialogue'

export type MascotMood = 'idle' | 'reading' | 'typing' | 'thinking' | 'walking' | 'happy' | 'sleeping' | 'winner'
type MascotCharacter = 'nex' | 'lux'
type MascotAccessory = 'book' | 'laptop' | 'formula' | 'trophy' | 'star'

const mascotCopy: Record<MascotCharacter, { name: string; color: string }> = {
  nex: { name: 'NEX', color: '#42bdeb' },
  lux: { name: 'LUX', color: '#a78bfa' },
}

export function Mascot({ character, mood = 'idle', accessory, className = '' }: {
  character: MascotCharacter
  mood?: MascotMood
  accessory?: MascotAccessory
  className?: string
}) {
  const { name, color } = mascotCopy[character]
  return <span className={`nexus-mascot mascot-${character} mascot-${mood} ${className}`} style={{ '--mascot-accent': color } as React.CSSProperties} role="img" aria-label={`${name}, ${mood === 'idle' ? 'curious' : mood}`}>
    <svg viewBox="0 0 100 112" aria-hidden="true">
      <path className="mascot-tail" d="M66 79c25 2 24-22 13-27-7-3-12 3-8 8" fill="none" stroke="#211f2d" strokeWidth="9" strokeLinecap="round"/>
      <path d="M20 82c0-16 13-27 30-27s30 11 30 27v18H20z" fill="#211f2d"/>
      <path className="mascot-ears" d="M22 42 17 13l25 16M78 42l5-29-25 16" fill="#211f2d" stroke="#211f2d" strokeLinejoin="round" strokeWidth="5"/>
      <path d="M26 40c0-17 10-28 24-28s24 11 24 28-10 29-24 29-24-12-24-29" fill="#292634"/>
      <path d="m22 27 3-9 10 8M78 27l-3-9-10 8" fill="#dbb6c8"/>
      <ellipse className="mascot-eye" cx="41" cy="42" rx="3.3" ry="5" fill="#a8e7ff"/>
      <ellipse className="mascot-eye mascot-eye-second" cx="59" cy="42" rx="3.3" ry="5" fill="#a8e7ff"/>
      <path d="m47 52 3-2 3 2-3 3z" fill="#f3b9c9"/>
      <path d="M45 57c3 3 7 3 10 0" fill="none" stroke="#f8e9f1" strokeWidth="1.7" strokeLinecap="round"/>
      <path d="M31 78c9 7 29 7 38 0" fill="none" stroke="var(--mascot-accent)" strokeWidth="5" strokeLinecap="round"/>
      <circle cx="50" cy="78" r="4" fill="var(--mascot-accent)"/>
      {accessory === 'book' && <g className="mascot-accessory"><path d="M7 79q12-6 23 0v22q-11-6-23 0zM30 79q12-6 23 0v22q-11-6-23 0z" fill="#fff6e8" stroke="#8c75bd" strokeWidth="2"/><path d="M30 80v20" stroke="#8c75bd" strokeWidth="2"/></g>}
      {accessory === 'laptop' && <g className="mascot-accessory"><rect x="61" y="77" width="30" height="19" rx="3" fill="#b9e8f4" stroke="#5aa8bc" strokeWidth="2"/><path d="M56 99h40l-4 4H60z" fill="#8bcbdc"/></g>}
      {accessory === 'formula' && <g className="mascot-accessory"><rect x="65" y="18" width="31" height="23" rx="4" fill="#fffdf5" stroke="#bca9e9" strokeWidth="2"/><path d="M71 26h18M71 32h12" stroke="#7865af" strokeWidth="2" strokeLinecap="round"/><text x="79" y="39" fill="#7865af" fontSize="8">x²</text></g>}
      {accessory === 'trophy' && <g className="mascot-accessory"><path d="M75 11h20v12a10 10 0 0 1-20 0z" fill="#ffd875" stroke="#d3a33c" strokeWidth="2"/><path d="M75 15H69v5a8 8 0 0 0 8 8M95 15h5v5a8 8 0 0 1-8 8M85 34v7m-7 0h14" fill="none" stroke="#d3a33c" strokeWidth="3" strokeLinecap="round"/><path d="m85 14 2 4 4 .5-3 3 .7 4-3.7-2-3.7 2 .7-4-3-3 4-.5z" fill="#fff6ce"/></g>}
      {accessory === 'star' && <path className="mascot-accessory mascot-star" d="m84 10 3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z" fill="#ffd875"/>}
    </svg>
    <span className="mascot-name">{name}</span>
  </span>
}

export function MascotPair({ lang, message, mood = 'idle', accessories, className = '', context }: {
  lang: Lang
  message?: string
  mood?: MascotMood
  accessories?: [MascotAccessory?, MascotAccessory?]
  className?: string
  context?: string
}) {
  const fallback = lang === 'en' ? 'NEX & LUX · your little learning companions' : 'NEX ба LUX · суралцах бяцхан анд нар'
  const [dialogueId, setDialogueId] = useState<string | null>(null)
  const recentDialogues = useRef<string[]>([])
  const revealDialogue = () => {
    const next = chooseMascotDialogue(lang, recentDialogues.current, context)
    recentDialogues.current = [...recentDialogues.current, next.id].slice(-24)
    setDialogueId(next.id)
  }
  return <aside className={`nexus-mascot-pair ${className}`} aria-label={lang === 'en' ? 'NEX and LUX mascots' : 'NEX, LUX сахиусууд'}>
    <div className="mascot-pair-art"><Mascot character="nex" mood={mood} accessory={accessories?.[0]}/><Mascot character="lux" mood={mood} accessory={accessories?.[1]}/></div>
    <button className="mascot-message" type="button" onClick={revealDialogue} aria-label={lang === 'en' ? 'Hear a new NEX and LUX conversation' : 'NEX ба LUX-ийн шинэ яриаг сонсох'} title={lang === 'en' ? 'Click for a new conversation' : 'Шинэ яриа үзэх бол товшино уу'}>
      <b>NEX <span>&</span> LUX</b><p aria-live="polite">{dialogueId ? getMascotDialogue(dialogueId, lang) : message || fallback}</p>
    </button>
  </aside>
}

export function MascotWelcome({ lang, message }: { lang: Lang; message: string }): ReactNode {
  return <MascotPair lang={lang} message={message} className="mascot-welcome" accessories={['star', 'book']}/>
}
