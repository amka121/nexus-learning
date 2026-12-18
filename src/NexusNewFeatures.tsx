import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { ArrowDownToLine, ArrowLeft, ArrowRight, Brush, Calculator as CalculatorIcon, Check, Clock3, Eraser, ImagePlus, Music2, PaintBucket, Palette, Pause, Play, RotateCcw, RotateCw, Save, Trash2, Volume2, X } from 'lucide-react'
import type { Lang } from './data'
import { useAuth } from './auth/AuthProvider'
import { supabase } from './lib/supabase'
import { MascotPair } from './Mascots'

export type NewFeaturePage = 'guitar' | 'artStudio' | 'calculator' | 'clock'

type Copy = { en: string; mn: string }
const c = (en: string, mn: string): Copy => ({ en, mn })
const text = (value: Copy, lang: Lang) => value[lang]
const id = () => globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`
const localKey = 'nexus-creative-tools-v1'

type GuitarLesson = { title: Copy; intro: Copy; steps: Copy[]; exercise: Copy; icon: string }
const guitarLessons: GuitarLesson[] = [
  { title: c('Meet the guitar', 'Гитартай танилцах'), intro: c('A guitar turns string vibration into sound. The body helps the sound resonate, while the neck lets your fingers change pitch.', 'Гитарын чичирсэн утас дуу гаргана. Их бие дууг цуурайтуулж, хүзүүн дээр хуруугаа тавьж өнгийг өөрчилнө.'), steps: [c('Rest the guitar on your lap with the body balanced and the neck angled slightly upward.', 'Гитарын их биеийг өвөр дээрээ тэнцвэртэй тавьж, хүзүүг бага зэрэг дээш чиглүүл.'), c('Notice the sound hole, bridge, strings, frets, nut, tuning pegs, neck, and body.', 'Дууны нүх, гүүр, утас, лад, дээд босго, хөг тааруулагч, хүзүү, их биеийг ажигла.'), c('Pluck one open string gently and watch it vibrate.', 'Нээлттэй нэг утсыг зөөлөн татаж чичиргээг нь ажигла.')], exercise: c('Name three parts of a guitar, then pluck an open string and listen until the sound fades.', 'Гитарын гурван хэсгийг нэрлээд, нээлттэй утсыг татаж дуу намдахыг сонсоорой.'), icon: '🎸' },
  { title: c('Guitar parts', 'Гитарын хэсгүүд'), intro: c('Learn the landmarks before learning chords. Frets are the metal bars; press a string just behind a fret, not directly on top of it.', 'Аккорд сурахаас өмнө гитарын хэсгүүдийг мэдье. Лад нь төмөр хөндлөвч; утсыг хөндлөвч дээр биш, яг ард нь дарна.'), steps: [c('Find the headstock and tuning pegs at the top.', 'Дээд талын толгой ба хөг тааруулагч эргийг ол.'), c('Trace the neck to the body; count frets from the headstock end.', 'Хүзүүг их бие хүртэл дагаж, толгой талаас ладуудыг тоол.'), c('Find the bridge and sound hole (on most acoustic guitars).', 'Гүүр болон (ихэнх акустик гитарт байдаг) дууны нүхийг ол.')], exercise: c('Point to the bridge, neck, and tuning pegs without looking at the labels.', 'Тэмдэглэгээг харалгүй гүүр, хүзүү, хөг тааруулагчийг заагаарай.'), icon: '🧭' },
  { title: c('Hold your guitar comfortably', 'Гитараа эвтэйхэн барих'), intro: c('Good posture helps your hands move freely. Relax your shoulders; stop if anything hurts.', 'Зөв байрлал гар чөлөөтэй хөдөлгөхөд тусална. Мөрөө суллаж, өвдвөл түр зогсоорой.'), steps: [c('Sit near the front of a stable chair and keep both feet supported.', 'Тогтвортой сандлын урд хэсэгт сууж, хоёр хөлөө түшүүл.'), c('Rest the guitar body against your torso; support its neck with your fretting hand lightly.', 'Гитарын их биеийг цээжиндээ налуулж, хүзүүг дардаггүй гараараа зөөлөн түш.'), c('Keep your wrist relaxed and your thumb behind the neck around its middle.', 'Бугуйгаа суллаж, эрхий хуруугаа хүзүүний ард дунд орчим байрлуул.')], exercise: c('Hold the guitar for one minute; check that your shoulders and hands stay relaxed.', 'Гитараа нэг минут бариад мөр, гар сул байгааг шалгаарай.'), icon: '🪑' },
  { title: c('String names', 'Утасны нэрс'), intro: c('Standard tuning from the thickest string to the thinnest is E–A–D–G–B–E. The two outside strings are both E, an octave apart.', 'Стандарт хөг нь бүдүүнээс нарийн руу E–A–D–G–B–E. Хоёр захын утас E боловч нэг октавын зөрүүтэй.'), steps: [c('The thickest, lowest-pitched string is string 6: low E.', 'Хамгийн бүдүүн, нам өнгөтэй нь 6-р утас: нам E.'), c('Count toward the thinnest: A, D, G, B, then high E.', 'Нарийн тал руу тоол: A, D, G, B, өндөр E.'), c('Say the names aloud from low to high before playing.', 'Тоглохын өмнө нам өнгөөс өндөр рүү нэрсийг чангаар хэл.')], exercise: c('Point to each string and say E A D G B E, then reverse the order.', 'Утас бүрийг заан E A D G B E гэж хэлээд дараа нь урвуу дарааллаар хэл.'), icon: '〰️' },
  { title: c('Tune your guitar', 'Гитараа хөглөх'), intro: c('A tuner compares a note with its target pitch. Tune gently and never tighten a string suddenly; strings can snap.', 'Хөг тааруулагч нотыг зорилтот өнгөтэй харьцуулна. Утсыг огцом чангалалгүй зөөлөн тааруул; утас тасарч болно.'), steps: [c('Use a clip-on tuner or a trusted tuning app in a quiet place.', 'Чимээгүй орчинд хавчаарт хөг тааруулагч эсвэл итгэлтэй апп ашигла.'), c('Pluck one string at a time and read its letter name.', 'Нэг удаад нэг утас татаж үсгэн тэмдэглэгээг хар.'), c('Turn its peg in tiny steps, then pluck again until the tuner indicates the target.', 'Эргийг бага багаар эргүүлээд дахин татаж, зөв өнгө заах хүртэл давт.')], exercise: c('With an adult nearby if you are unsure, check each string in order E A D G B E.', 'Эргэлзэж байвал том хүнээс тусламж аваад E A D G B E утас бүрийг шалга.'), icon: '🎼' },
  { title: c('First finger placement', 'Хуруугаа анх байрлуулах'), intro: c('Use fingertips, keep nails short on the fretting hand, and press close behind the fret with only enough pressure for a clear note.', 'Лугшсан хурууны өндгөөр дарж, аккорд барих гарын хумсыг богино байлга. Цэвэр дуугарах хэмжээнд л дараарай.'), steps: [c('Curve your fingers so nearby strings can ring freely.', 'Хажуугийн утас чөлөөтэй дуугарахаар хуруугаа нумал.'), c('Place a fingertip just behind a metal fret.', 'Хурууны өндгийг төмөр ладын яг ард байрлуул.'), c('Pluck the string; adjust until the note sounds clear without buzzing.', 'Утсыг татаж, шажигнаагүй цэвэр дуугарах хүртэл байрлалаа тохируул.')], exercise: c('Press fret 1, fret 2, then fret 3 on the high E string, listening to each note.', 'Өндөр E утасны 1, 2, 3-р лад дээр ээлжлэн дарж нот бүрийг сонс.'), icon: '☝️' },
  { title: c('Play single notes', 'Нэг нэг нот тоглох'), intro: c('A fret shortens the vibrating part of the string, making the note higher. A number on a guitar tab tells you which fret to press.', 'Лад чичирч буй утасны хэсгийг богиносгож, нотыг өндөр болгодог. Гитарын табын тоо аль лад дээр дарахыг заана.'), steps: [c('Choose one string and pluck it open.', 'Нэг утас сонгож нээлттэй тат.'), c('Press its first fret and pluck again; compare the sound.', 'Эхний лад дээр дарж дахин тат; дууг харьцуул.'), c('Lift your finger cleanly before moving to another note.', 'Өөр нот руу шилжихдээ хуруугаа цэвэрхэн сулла.')], exercise: c('Play open, fret 1, fret 2, fret 1, open on one string at a steady pace.', 'Нэг утсан дээр нээлттэй, 1, 2, 1-р лад, нээлттэй гэж жигд тогло.'), icon: '🎵' },
  { title: c('Your first strum', 'Анхны цохилт'), intro: c('A strum brushes several strings in one motion. Keep your wrist loose and begin slowly with a small movement.', 'Цохилт гэдэг нь хэд хэдэн утсыг нэг хөдөлгөөнөөр шүргэх юм. Бугуйгаа суллаж бага хөдөлгөөнөөр удаан эхэл.'), steps: [c('Hold a pick gently or use the side of your index finger.', 'Медиаторыг зөөлөн барь эсвэл долоовор хурууныхаа хажуу талыг ашигла.'), c('Brush down across the strings without forcing your arm.', 'Гараа хүчлэхгүйгээр утсуудыг доош зөөлөн шүргэ.'), c('Try an upward brush, then alternate down and up evenly.', 'Дээш шүргээд дараа нь доош, дээш жигд ээлжил.')], exercise: c('Count “1, 2, 3, 4” and strum down once per number at a relaxed tempo.', '“1, 2, 3, 4” гэж тоолж, тоо бүр дээр нэг удаа доош цохи.'), icon: '⬇️' },
  { title: c('Open chords: Em, Am, C, G', 'Нээлттэй аккорд: Em, Am, C, G'), intro: c('A chord is several notes sounding together. Numbers in the diagram show frets; X means mute, and O means play that string open.', 'Аккорд гэдэг нь хэд хэдэн нот хамт дуугарахыг хэлнэ. Диаграммын тоо ладыг заана; X нь дуугаргахгүй, O нь нээлттэй тоглоно.'), steps: [c('Start with Em: place middle finger on A string fret 2 and ring finger on D string fret 2.', 'Em-ээс эхэл: дунд хурууг A утасны 2-р лад, ядам хурууг D утасны 2-р лад дээр тавь.'), c('For Am and C, use the chord library and check each string separately.', 'Am, C аккордод сангийн диаграммыг ашиглаж утас бүрийг тусад нь шалга.'), c('For G, let all six strings ring only after the finger shape feels comfortable.', 'G аккордод хурууны байрлал эвтэй болмогц зургаан утсыг бүгдийг дуугарга.')], exercise: c('Form Em, lift your fingers, and form it again five times without rushing.', 'Em-ийг барьж, хуруугаа суллаад яаралгүй таван удаа давт.'), icon: '🎹' },
  { title: c('More open chords: D, E, A', 'Нэмэлт аккорд: D, E, A'), intro: c('These three shapes broaden the songs you can play. Clear sound comes from careful finger placement, not squeezing hard.', 'Эдгээр гурван хэлбэр олон дуу тоглох боломж өгнө. Цэвэр дуугаралт хүчтэй базахаас бус нямбай байрлалаас гарна.'), steps: [c('Use the diagram to learn one shape at a time.', 'Диаграммаар нэг удаад нэг хэлбэр сур.'), c('Check that no fingertip touches the neighbouring string accidentally.', 'Хурууны үзүүр хөрш утсанд санаандгүй хүрээгүйг шалга.'), c('Strum only the indicated strings, especially for D.', 'Заасан утсыг л цохь; ялангуяа D аккордод анхаар.')], exercise: c('Choose A, D, or E and play each string slowly to find any muted or buzzing note.', 'A, D, E-ээс нэгийг сонгон утас бүрийг удаан татаж бүдэг эсвэл шажигнасан нотыг ол.'), icon: '🔤' },
  { title: c('Change chords smoothly', 'Аккорд солих'), intro: c('Smooth changes come from relaxed, repeated movement. Accuracy first, then speed.', 'Аккордыг эвтэй солиход тайван давталт тусална. Эхлээд зөв, дараа нь хурдан.'), steps: [c('Choose two chords, such as Em and Am.', 'Em ба Am гэх мэт хоёр аккорд сонго.'), c('Move all fingers together and look for fingers shared between shapes.', 'Хуруунуудаа хамтад нь хөдөлгөж, хэлбэрт давтагдах хурууг ол.'), c('Use a metronome or count slowly; keep going even if the strum pauses.', 'Метроном эсвэл удаан тоолол ашигла; цохилт түр зогссон ч үргэлжлүүл.')], exercise: c('Switch Em–Am for one minute; count clean changes, not rushed attempts.', 'Нэг минут Em–Am сольж, яарсан биш цэвэр шилжилтээ тоолоорой.'), icon: '🔁' },
  { title: c('Keep a steady rhythm', 'Жигд хэмнэл'), intro: c('Rhythm is the spacing of sounds and silences. A steady pulse matters more than a complicated pattern.', 'Хэмнэл бол дуу ба завсрын зай. Төвөгтэй хэмнэлээс жигд цохилт чухал.'), steps: [c('Tap your foot gently on a slow, even beat.', 'Хөлөөрөө удаан, жигд цохилт товш.'), c('Count four beats aloud and strum down on each beat.', 'Дөрвөн цохилт чангаар тоолж, бүр дээр нь доош цохи.'), c('Then add an up-strum between beats while keeping the same pulse.', 'Дараа нь цохилтын завсар дээш цохилт нэмээд хэмнэлээ хэвээр барь.')], exercise: c('Try down, down-up, down, down-up while counting evenly.', 'Жигд тоолж доош, доош-дээш, доош, доош-дээш гэж турш.'), icon: '🥁' },
  { title: c('Your first song', 'Анхны дуу'), intro: c('A song can begin with just two or three chords. Use a public-domain melody or a song you have permission to play.', 'Дууг хоёр, гурван аккордоор эхлүүлж болно. Нийтийн өмчийн аялгуу эсвэл тоглох зөвшөөрөлтэй дуу сонго.'), steps: [c('Pick two chords you can play clearly.', 'Цэвэр тоглож чадах хоёр аккорд сонго.'), c('Practice changing between them without singing first.', 'Эхлээд дуулахгүйгээр хооронд нь солих дасгал хий.'), c('Add a gentle four-beat strum and sing or hum at a comfortable pitch.', 'Зөөлөн дөрвөн цохилт нэмж, өөрт эвтэй өнгөөр аял эсвэл дуул.')], exercise: c('Create a two-chord loop and play it for eight bars at a slow tempo.', 'Хоёр аккордын давталт зохиож удаан хэмнэлээр найман такт тогло.'), icon: '🌟' },
]

type Chord = { name: string; frets: (number | null)[]; fingers: (number | null)[]; note: Copy }
const chords: Chord[] = [
  { name: 'Em', frets: [0, 2, 2, 0, 0, 0], fingers: [null, 2, 3, null, null, null], note: c('Two fingers, all strings ring.', 'Хоёр хуруу; бүх утас дуугарна.') },
  { name: 'Am', frets: [null, 0, 2, 2, 1, 0], fingers: [null, null, 2, 3, 1, null], note: c('Mute low E; play A through high E.', 'Нам E-г дуугаргахгүй; A-аас өндөр E хүртэл тогло.') },
  { name: 'C', frets: [null, 3, 2, 0, 1, 0], fingers: [null, 3, 2, null, 1, null], note: c('Mute low E; ring A through high E.', 'Нам E-г дуугаргахгүй; A-аас өндөр E-г дуугарга.') },
  { name: 'G', frets: [3, 2, 0, 0, 0, 3], fingers: [2, 1, null, null, null, 3], note: c('All six strings ring.', 'Зургаан утас бүгд дуугарна.') },
  { name: 'D', frets: [null, null, 0, 2, 3, 2], fingers: [null, null, null, 1, 3, 2], note: c('Mute low E and A; play the four treble strings.', 'Нам E, A-г дуугаргахгүй; нарийн дөрвөн утсыг тогло.') },
  { name: 'E', frets: [0, 2, 2, 1, 0, 0], fingers: [null, 2, 3, 1, null, null], note: c('All six strings ring.', 'Зургаан утас бүгд дуугарна.') },
  { name: 'A', frets: [null, 0, 2, 2, 2, 0], fingers: [null, null, 1, 2, 3, null], note: c('Mute low E; play A through high E.', 'Нам E-г дуугаргахгүй; A-аас өндөр E хүртэл тогло.') },
]
const stringNames = ['E', 'A', 'D', 'G', 'B', 'e']
const stringFrequencies = [82.407, 110, 146.832, 195.998, 246.942, 329.628]

type SavedDrawing = { id: string; name: string; data: string; date: string }
type CreativeStore = { guitarDone: string[]; drawings: SavedDrawing[] }
const readCreativeStore = (): CreativeStore => {
  try {
    const stored = JSON.parse(localStorage.getItem(localKey) || '{}') as Partial<CreativeStore>
    return { guitarDone: Array.isArray(stored.guitarDone) ? stored.guitarDone : [], drawings: Array.isArray(stored.drawings) ? stored.drawings : [] }
  } catch {
    return { guitarDone: [], drawings: [] }
  }
}

function GuitarAcademy({ lang, onToast, onSync }: { lang: Lang; onToast: (message: string) => void; onSync: (field: 'guitar' | 'artStudio', value: Record<string, unknown>) => void }) {
  const [store, setStore] = useState(readCreativeStore)
  const [lessonIndex, setLessonIndex] = useState(0)
  const [chordName, setChordName] = useState('Em')
  const lesson = guitarLessons[lessonIndex]
  const chord = chords.find(item => item.name === chordName) || chords[0]
  useEffect(() => { localStorage.setItem(localKey, JSON.stringify(store)) }, [store])
  const playNote = (stringIndex: number, fret = 0) => {
    const Audio = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Audio) {
      onToast(lang === 'en' ? 'Audio is not supported in this browser.' : 'Энэ хөтөч аудио тоглуулахгүй байна.')
      return
    }
    const context = new Audio()
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = 'triangle'
    oscillator.frequency.value = stringFrequencies[stringIndex] * Math.pow(2, fret / 12)
    gain.gain.setValueAtTime(0.13, context.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 1.1)
    oscillator.connect(gain); gain.connect(context.destination)
    oscillator.start(); oscillator.stop(context.currentTime + 1.1)
    oscillator.onended = () => { void context.close() }
  }
  const completeLesson = () => {
    if (store.guitarDone.includes(String(lessonIndex))) return
    const guitarDone = [...store.guitarDone, String(lessonIndex)]
    setStore(current => ({ ...current, guitarDone }))
    onSync('guitar', { guitarDone })
    onToast(lang === 'en' ? 'Lesson completed and saved on this device.' : 'Хичээл дуусаж энэ төхөөрөмжид хадгалагдлаа.')
  }

  return <main className="page workspace-page new-feature-page">
    <header className="new-feature-heading"><span className="eyebrow"><Music2 size={15}/> NEXUS · CREATE</span><h1>{lang === 'en' ? 'Guitar Academy' : 'Гитарын академи'}<span className="title-dot">.</span></h1><p>{lang === 'en' ? 'Start from the very first string. Short beginner lessons, chord diagrams, and a little practice at a time.' : 'Хамгийн эхний утаснаас эхлээрэй. Богино хичээл, аккордын зураг, бага багаар хийх дасгал.'}</p><div className="new-feature-progress">{store.guitarDone.length} / {guitarLessons.length} {lang === 'en' ? 'lessons complete' : 'хичээл дууссан'}</div></header>
    <section className="guitar-layout"><aside className="guitar-lessons"><span className="eyebrow">{lang === 'en' ? 'BEGINNER PATH' : 'АНХАН ШАТНЫ ЗАМ'}</span>{guitarLessons.map((item, index) => <button key={item.title.en} className={index === lessonIndex ? 'active' : ''} onClick={() => setLessonIndex(index)}><span>{item.icon}</span><b>{String(index + 1).padStart(2, '0')} · {text(item.title, lang)}</b>{store.guitarDone.includes(String(index)) && <Check size={14}/>}</button>)}</aside>
      <article className="guitar-lesson"><span className="eyebrow">{lang === 'en' ? `LESSON ${lessonIndex + 1} · BEGINNER` : `ХИЧЭЭЛ ${lessonIndex + 1} · АНХАН ШАТ`}</span><div className="guitar-lesson-art" aria-hidden="true"><div className="guitar-neck-illustration"><span/><span/><span/><span/><span/><span/></div><div className="guitar-body-illustration">◉</div><small>{lang === 'en' ? 'STRING · FRET · SOUND' : 'УТАС · ЛАД · ДУУ'}</small></div><h2>{text(lesson.title, lang)}</h2><p>{text(lesson.intro, lang)}</p><ol>{lesson.steps.map(step => <li key={step.en}>{text(step, lang)}</li>)}</ol><div className="guitar-exercise"><b>{lang === 'en' ? 'Try it' : 'Дасгал'} ·</b> {text(lesson.exercise, lang)}</div><button className="button button-small" disabled={store.guitarDone.includes(String(lessonIndex))} onClick={completeLesson}>{store.guitarDone.includes(String(lessonIndex)) ? <Check size={14}/> : <Check size={14}/>} {store.guitarDone.includes(String(lessonIndex)) ? (lang === 'en' ? 'Completed' : 'Дууссан') : (lang === 'en' ? 'Complete lesson' : 'Хичээл дуусгах')}</button><div className="guitar-lesson-nav"><button className="button button-small button-ghost" disabled={lessonIndex === 0} onClick={() => setLessonIndex(value => value - 1)}><ArrowLeft size={14}/>{lang === 'en' ? 'Previous' : 'Өмнөх'}</button><button className="button button-small button-ghost" disabled={lessonIndex === guitarLessons.length - 1} onClick={() => setLessonIndex(value => value + 1)}>{lang === 'en' ? 'Next lesson' : 'Дараах хичээл'}<ArrowRight size={14}/></button></div></article>
    </section>
    <section className="guitar-chord-section"><div className="section-heading"><div><span className="eyebrow">{lang === 'en' ? 'CHORD LIBRARY' : 'АККОРДЫН САН'}</span><h2>{lang === 'en' ? 'Choose a chord. Hear each string.' : 'Аккорд сонгоод утас бүрийг сонсоорой.'}</h2><p>{lang === 'en' ? 'X = mute · O = open string · number = fret · finger numbers 1–4' : 'X = дуугаргахгүй · O = нээлттэй утас · тоо = лад · хуруу 1–4'}</p></div></div><div className="guitar-chord-tabs">{chords.map(item => <button key={item.name} className={item.name === chordName ? 'active' : ''} onClick={() => setChordName(item.name)}>{item.name}</button>)}</div><div className="guitar-chord-detail"><div className="chord-diagram" aria-label={`${chord.name} chord diagram`}>{stringNames.map((name, index) => <div className="chord-string" key={name}><span className="string-label">{chord.frets[index] === null ? '×' : chord.frets[index] === 0 ? '○' : ''}</span><span className="chord-line"/>{Array.from({ length: 5 }, (_, fret) => <span className="chord-fret" key={fret}>{chord.frets[index] === fret + 1 && <i>{chord.fingers[index]}</i>}</span>)}<button className="virtual-string" onClick={() => chord.frets[index] !== null && playNote(index, chord.frets[index] || 0)} aria-label={`${lang === 'en' ? 'Play' : 'Тоглох'} ${name} ${chord.frets[index] === null ? (lang === 'en' ? 'muted' : 'хаалттай') : chord.frets[index] === 0 ? (lang === 'en' ? 'open' : 'нээлттэй') : `fret ${chord.frets[index]}`}`}><Volume2 size={12}/>{name}</button></div>)}</div><div><h3>{chord.name}</h3><p>{text(chord.note, lang)}</p><small>{lang === 'en' ? 'Tap any playable string to hear a synthesized note.' : 'Дуугарах утсан дээр дарж үүсгэсэн нотыг сонсоорой.'}</small><div className="chord-finger-guide">{stringNames.map((name, index) => <span key={name}><b>{name}</b> {chord.frets[index] === null ? '×' : chord.frets[index] === 0 ? 'O' : `${chord.fingers[index]} · fret ${chord.frets[index]}`}</span>)}</div></div></div></section>
  </main>
}

function ArtStudio({ lang, onToast, onSync }: { lang: Lang; onToast: (message: string) => void; onSync: (field: 'guitar' | 'artStudio', value: Record<string, unknown>) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const drawing = useRef(false)
  const startPoint = useRef<{ x: number; y: number } | null>(null)
  const beforeShape = useRef<ImageData | null>(null)
  const [tool, setTool] = useState<'pencil' | 'brush' | 'eraser' | 'line' | 'rectangle' | 'ellipse' | 'fill'>('pencil')
  const [color, setColor] = useState('#42bdeb')
  const [size, setSize] = useState(5)
  const [background, setBackground] = useState<'white' | 'dark' | 'transparent'>('white')
  const [canvasSize, setCanvasSize] = useState({ width: 900, height: 560 })
  const [undoStack, setUndoStack] = useState<string[]>([])
  const [redoStack, setRedoStack] = useState<string[]>([])
  const [drawingName, setDrawingName] = useState('')
  const [savedDrawings, setSavedDrawings] = useState(() => readCreativeStore().drawings)
  const context = () => canvasRef.current?.getContext('2d')

  const applyBackground = (paper: typeof background = background) => {
    const canvas = canvasRef.current
    const ctx = context()
    if (!canvas || !ctx) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    if (paper === 'white') { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, canvas.width, canvas.height) }
    if (paper === 'dark') { ctx.fillStyle = '#111827'; ctx.fillRect(0, 0, canvas.width, canvas.height) }
  }
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    canvas.width = canvasSize.width
    canvas.height = canvasSize.height
    applyBackground()
    setUndoStack([])
    setRedoStack([])
    // The chosen paper is applied on resize; saved images preserve it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canvasSize.width, canvasSize.height])
  useEffect(() => {
    const saved = readCreativeStore().drawings
    setSavedDrawings(saved)
  }, [])
  const snapshot = () => {
    const canvas = canvasRef.current
    if (canvas) setUndoStack(items => [...items.slice(-24), canvas.toDataURL('image/png')])
  }
  const point = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = event.currentTarget
    const bounds = canvas.getBoundingClientRect()
    return { x: (event.clientX - bounds.left) * canvas.width / bounds.width, y: (event.clientY - bounds.top) * canvas.height / bounds.height }
  }
  const fillAt = (x: number, y: number) => {
    const canvas = canvasRef.current
    const ctx = context()
    if (!canvas || !ctx) return
    const image = ctx.getImageData(0, 0, canvas.width, canvas.height)
    const pixels = image.data
    const start = (Math.floor(y) * canvas.width + Math.floor(x)) * 4
    const target = [pixels[start], pixels[start + 1], pixels[start + 2], pixels[start + 3]]
    const nextColor = color.match(/[0-9a-f]{2}/gi)?.map(channel => parseInt(channel, 16)) || [66, 189, 235]
    const replacement = [...nextColor, 255]
    if (target.every((value, index) => Math.abs(value - replacement[index]) < 4)) return
    const capacity = canvas.width * canvas.height
    const stack = new Int32Array(capacity)
    const visited = new Uint8Array(capacity)
    let top = 0
    const first = Math.floor(y) * canvas.width + Math.floor(x)
    stack[top++] = first
    visited[first] = 1
    while (top > 0) {
      const current = stack[--top]
      const offset = current * 4
      if (Math.abs(pixels[offset] - target[0]) > 18 || Math.abs(pixels[offset + 1] - target[1]) > 18 || Math.abs(pixels[offset + 2] - target[2]) > 18 || Math.abs(pixels[offset + 3] - target[3]) > 18) continue
      pixels[offset] = replacement[0]; pixels[offset + 1] = replacement[1]; pixels[offset + 2] = replacement[2]; pixels[offset + 3] = replacement[3]
      const column = current % canvas.width
      const neighbors = [column > 0 ? current - 1 : -1, column < canvas.width - 1 ? current + 1 : -1, current >= canvas.width ? current - canvas.width : -1, current < capacity - canvas.width ? current + canvas.width : -1]
      neighbors.forEach(neighbor => {
        if (neighbor < 0 || visited[neighbor]) return
        visited[neighbor] = 1
        const neighborOffset = neighbor * 4
        if (Math.abs(pixels[neighborOffset] - target[0]) <= 18 && Math.abs(pixels[neighborOffset + 1] - target[1]) <= 18 && Math.abs(pixels[neighborOffset + 2] - target[2]) <= 18 && Math.abs(pixels[neighborOffset + 3] - target[3]) <= 18) stack[top++] = neighbor
      })
    }
    ctx.putImageData(image, 0, 0)
  }
  const begin = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = event.currentTarget
    const ctx = context()
    if (!ctx) return
    const start = point(event)
    if (tool === 'fill') { snapshot();setRedoStack([]);fillAt(start.x, start.y);return }
    canvas.setPointerCapture(event.pointerId)
    snapshot()
    setRedoStack([])
    drawing.current = true
    startPoint.current = start
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = tool === 'eraser' ? (background === 'dark' ? '#111827' : '#ffffff') : color
    ctx.fillStyle = color
    ctx.lineWidth = (tool === 'brush' ? size * 2.8 : size) * (event.pressure > 0 ? 0.6 + event.pressure : 1)
    ctx.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over'
    if (tool === 'line' || tool === 'rectangle' || tool === 'ellipse') beforeShape.current = ctx.getImageData(0, 0, canvas.width, canvas.height)
    else { ctx.beginPath(); ctx.moveTo(startPoint.current.x, startPoint.current.y); ctx.lineTo(startPoint.current.x + 0.1, startPoint.current.y + 0.1); ctx.stroke() }
  }
  const move = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current || !startPoint.current) return
    const ctx = context()
    if (!ctx) return
    const current = point(event)
    if (tool === 'line' || tool === 'rectangle' || tool === 'ellipse') {
      if (beforeShape.current) ctx.putImageData(beforeShape.current, 0, 0)
      ctx.beginPath()
      if (tool === 'line') { ctx.moveTo(startPoint.current.x, startPoint.current.y); ctx.lineTo(current.x, current.y); ctx.stroke() }
      if (tool === 'rectangle') ctx.strokeRect(startPoint.current.x, startPoint.current.y, current.x - startPoint.current.x, current.y - startPoint.current.y)
      if (tool === 'ellipse') { ctx.ellipse((startPoint.current.x + current.x) / 2, (startPoint.current.y + current.y) / 2, Math.abs(current.x - startPoint.current.x) / 2, Math.abs(current.y - startPoint.current.y) / 2, 0, 0, Math.PI * 2); ctx.stroke() }
    } else { ctx.lineTo(current.x, current.y); ctx.stroke() }
  }
  const end = () => { drawing.current = false; startPoint.current = null; beforeShape.current = null }
  const undo = () => {
    const canvas = canvasRef.current
    const previous = undoStack[undoStack.length - 1]
    if (!canvas || !previous) return
    setRedoStack(items => [...items, canvas.toDataURL('image/png')])
    setUndoStack(items => items.slice(0, -1))
    const image = new Image(); image.onload = () => context()?.drawImage(image, 0, 0); image.src = previous
  }
  const redo = () => {
    const canvas = canvasRef.current
    const next = redoStack[redoStack.length - 1]
    if (!canvas || !next) return
    setUndoStack(items => [...items, canvas.toDataURL('image/png')])
    setRedoStack(items => items.slice(0, -1))
    const image = new Image(); image.onload = () => context()?.drawImage(image, 0, 0); image.src = next
  }
  const clear = () => { snapshot(); setRedoStack([]); applyBackground() }
  const download = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const link = document.createElement('a'); link.download = `${drawingName.trim() || 'nexus-drawing'}.png`; link.href = canvas.toDataURL('image/png'); link.click()
  }
  const save = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const current = readCreativeStore()
    const drawing = { id: id(), name: drawingName.trim() || (lang === 'en' ? 'Untitled sketch' : 'Нэргүй зураг'), data: canvas.toDataURL('image/png'), date: new Date().toISOString() }
    const next = [drawing, ...current.drawings].slice(0, 8)
    try {
      localStorage.setItem(localKey, JSON.stringify({ ...current, drawings: next }))
      setSavedDrawings(next)
      onSync('artStudio', { drawings: next })
      onToast(lang === 'en' ? 'Drawing saved to this device.' : 'Зургийг энэ төхөөрөмжид хадгаллаа.')
    } catch {
      onToast(lang === 'en' ? 'Not enough browser storage. Download the PNG or remove older gallery items.' : 'Хөтчийн хадгалах зай хүрэлцэхгүй байна. PNG татах эсвэл хуучин зургийг устгана уу.')
    }
  }
  const openDrawing = (drawing: SavedDrawing) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const image = new Image(); image.onload = () => { snapshot(); context()?.clearRect(0, 0, canvas.width, canvas.height); context()?.drawImage(image, 0, 0, canvas.width, canvas.height) }; image.src = drawing.data
  }
  const removeDrawing = (drawingId: string) => {
    const next = readCreativeStore().drawings.filter(item => item.id !== drawingId)
    localStorage.setItem(localKey, JSON.stringify({ ...readCreativeStore(), drawings: next }))
    setSavedDrawings(next)
  }
  const tools = [
    { id: 'pencil', label: c('Pencil', 'Харандаа'), icon: Brush }, { id: 'brush', label: c('Brush', 'Бийр'), icon: Palette },
    { id: 'eraser', label: c('Eraser', 'Баллуур'), icon: Eraser }, { id: 'line', label: c('Line', 'Шугам'), icon: ArrowRight },
    { id: 'rectangle', label: c('Rectangle', 'Тэгш өнцөгт'), icon: ImagePlus }, { id: 'ellipse', label: c('Ellipse', 'Зууван'), icon: Clock3 },
    { id: 'fill', label: c('Fill', 'Дүүргэх'), icon: PaintBucket },
  ] as const
  const tutorials = lang === 'en' ? ['Draw a large oval for the head, then add two simple ears.', 'Build forms from circles and rectangles before adding details.', 'Use light strokes first; add darker lines only when the shape feels right.'] : ['Толгойн том зууван зурж, хоёр энгийн чих нэмээрэй.', 'Нарийн зүйл нэмэхээс өмнө дугуй, тэгш өнцөгтөөр дүрс бүтээ.', 'Эхлээд зөөлөн зураад хэлбэр зөв санагдсаны дараа бараан шугам нэм.']

  return <main className="page workspace-page new-feature-page">
    <header className="new-feature-heading"><span className="eyebrow"><Palette size={15}/> NEXUS · CREATE</span><h1>{lang === 'en' ? 'Art Studio' : 'Урлагийн студи'}<span className="title-dot">.</span></h1><p>{lang === 'en' ? 'A calm, browser-based sketch space. Draw with mouse, stylus, or touch; your gallery stays on this device.' : 'Хөтөч дээр ажиллах тайван зургийн орон зай. Хулгана, үзэг эсвэл мэдрэгчээр зур; галерей энэ төхөөрөмжид хадгалагдана.'}</p></header>
    <section className="art-workbench">    <div className="art-toolbar"><div className="art-tool-buttons">{tools.map(item => { const Icon = item.icon; return <button key={item.id} className={tool === item.id ? 'active' : ''} aria-label={text(item.label, lang)} title={text(item.label, lang)} onClick={() => setTool(item.id)}><Icon size={16}/></button> })}</div><label className="art-control">{lang === 'en' ? 'Color' : 'Өнгө'}<input type="color" value={color} onChange={event => setColor(event.target.value)} disabled={tool === 'eraser'}/></label><label className="art-control">{lang === 'en' ? 'Size' : 'Хэмжээ'} <input type="range" min="1" max="36" value={size} onChange={event => setSize(Number(event.target.value))}/><b>{size}px</b></label><label className="art-control">{lang === 'en' ? 'Paper' : 'Дэвсгэр'}<select value={background} onChange={event => { const paper = event.target.value as typeof background;setBackground(paper);applyBackground(paper) }}><option value="white">{lang === 'en' ? 'White' : 'Цагаан'}</option><option value="dark">{lang === 'en' ? 'Dark' : 'Бараан'}</option><option value="transparent">{lang === 'en' ? 'Transparent' : 'Тунгалаг'}</option></select></label><label className="art-control">{lang === 'en' ? 'Canvas' : 'Зургийн хэмжээ'}<select value={`${canvasSize.width}x${canvasSize.height}`} onChange={event => { const [width, height] = event.target.value.split('x').map(Number);setCanvasSize({ width, height }) }}><option value="900x560">900 × 560</option><option value="1200x800">1200 × 800</option><option value="640x640">640 × 640</option></select></label><button className="icon-btn" aria-label={lang === 'en' ? 'Undo' : 'Буцаах'} disabled={!undoStack.length} onClick={undo}><RotateCcw size={16}/></button><button className="icon-btn" aria-label={lang === 'en' ? 'Redo' : 'Дахих'} disabled={!redoStack.length} onClick={redo}><RotateCw size={16}/></button><button className="icon-btn" aria-label={lang === 'en' ? 'Clear canvas' : 'Зураг цэвэрлэх'} onClick={clear}><Trash2 size={16}/></button></div>
      <div className={`art-canvas-wrap paper-${background}`}><canvas ref={canvasRef} className="art-canvas" style={{ aspectRatio: `${canvasSize.width}/${canvasSize.height}` }} onPointerDown={begin} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onPointerLeave={event => { if (drawing.current && event.buttons === 0) end() }}/></div>
      <div className="art-save-row"><input value={drawingName} onChange={event => setDrawingName(event.target.value)} placeholder={lang === 'en' ? 'Name your drawing…' : 'Зургийн нэр…'} aria-label={lang === 'en' ? 'Drawing name' : 'Зургийн нэр'}/><button className="button button-small" onClick={save}><Save size={14}/>{lang === 'en' ? 'Save to gallery' : 'Галерейд хадгалах'}</button><button className="button button-small button-ghost" onClick={download}><ArrowDownToLine size={14}/>{lang === 'en' ? 'Download PNG' : 'PNG татах'}</button></div>
    </section>
    <section className="art-lower-grid"><article className="art-tutorials"><span className="eyebrow">{lang === 'en' ? 'DRAWING STARTERS' : 'ЗУРЖ ЭХЛЭХ ЗӨВЛӨГӨӨ'}</span><h2>{lang === 'en' ? 'Three gentle reminders' : 'Гурван зөөлөн зөвлөгөө'}</h2><ol>{tutorials.map(item => <li key={item}>{item}</li>)}</ol><p>{lang === 'en' ? 'Try the pencil, pressure-sensitive brush, eraser, flood fill, line, rectangle, and ellipse tools.' : 'Харандаа, даралт мэдэрдэг бийр, баллуур, дүүргэгч, шугам, тэгш өнцөгт, зууван хэрэгслийг туршаарай.'}</p></article><article className="art-gallery"><div className="panel-title"><div><span className="eyebrow">{lang === 'en' ? 'YOUR GALLERY' : 'ТАНЫ ГАЛЕРЕЙ'}</span><h2>{lang === 'en' ? 'Saved sketches' : 'Хадгалсан зураг'}</h2></div><span>{savedDrawings.length} / 8</span></div>{savedDrawings.length ? <div className="art-gallery-grid">{savedDrawings.map(item => <article key={item.id}><button className="art-gallery-image" onClick={() => openDrawing(item)}><img src={item.data} alt={item.name}/></button><b>{item.name}</b><button className="icon-btn" aria-label={lang === 'en' ? 'Delete drawing' : 'Зураг устгах'} onClick={() => removeDrawing(item.id)}><Trash2 size={14}/></button></article>)}</div> : <p>{lang === 'en' ? 'Save a sketch and it will appear here.' : 'Зургаа хадгалбал энд харагдана.'}</p>}</article></section>
  </main>
}

const tokenize = (input: string) => {
  const tokens: string[] = []
  const pattern = /\s*(?:(\d+(?:\.\d*)?|\.\d+)|(pi|sqrt|sin|cos|tan|log|ln)|([+\-*/^()%]))/igy
  let position = 0
  while (position < input.length) {
    pattern.lastIndex = position
    const match = pattern.exec(input)
    if (!match) {
      if (/^\s*$/.test(input.slice(position))) break
      throw new Error('Invalid character')
    }
    tokens.push(match[1] || (match[2] || '').toLowerCase() || match[3])
    position = pattern.lastIndex
  }
  return tokens
}
const calculate = (input: string): number => {
  const tokens = tokenize(input)
  let index = 0
  const peek = () => tokens[index]
  const take = () => tokens[index++]
  const primary = (): number => {
    const token = take()
    if (!token) throw new Error('Expected a number')
    if (token === '+' || token === '-') return token === '-' ? -primary() : primary()
    if (token === '(') {
      const value = expression()
      if (take() !== ')') throw new Error('Missing closing parenthesis')
      return value
    }
    if (token === 'pi') return Math.PI
    if (/^\d/.test(token) || /^\.\d/.test(token)) return Number(token)
    if (['sqrt', 'sin', 'cos', 'tan', 'log', 'ln'].includes(token)) {
      if (take() !== '(') throw new Error('Function needs parentheses')
      const value = expression()
      if (take() !== ')') throw new Error('Missing closing parenthesis')
      if (token === 'sqrt') return Math.sqrt(value)
      if (token === 'sin') return Math.sin(value * Math.PI / 180)
      if (token === 'cos') return Math.cos(value * Math.PI / 180)
      if (token === 'tan') return Math.tan(value * Math.PI / 180)
      if (token === 'log') return Math.log10(value)
      return Math.log(value)
    }
    throw new Error('Unexpected token')
  }
  const power = (): number => {
    let value = primary()
    if (peek() === '^') { take(); value = Math.pow(value, power()) }
    while (peek() === '%') { take(); value /= 100 }
    return value
  }
  const product = (): number => {
    let value = power()
    while (peek() === '*' || peek() === '/') {
      const operator = take()
      const right = power()
      if (operator === '/' && right === 0) throw new Error('Cannot divide by zero')
      value = operator === '*' ? value * right : value / right
    }
    return value
  }
  const expression = (): number => {
    let value = product()
    while (peek() === '+' || peek() === '-') {
      const operator = take()
      const right = product()
      value = operator === '+' ? value + right : value - right
    }
    return value
  }
  if (!tokens.length) throw new Error('Enter a calculation')
  const result = expression()
  if (index !== tokens.length || !Number.isFinite(result)) throw new Error('Invalid calculation')
  return Number(result.toPrecision(12))
}

function CalculatorPage({ lang }: { lang: Lang }) {
  const [expression, setExpression] = useState('')
  const [result, setResult] = useState('')
  const [error, setError] = useState('')
  const [history, setHistory] = useState<{ expression: string; result: string }[]>([])
  const calculateNow = () => {
    try {
      const value = calculate(expression)
      setResult(String(value)); setError('')
      setHistory(items => [{ expression, result: String(value) }, ...items].slice(0, 12))
    } catch (reason) {
      setError(reason instanceof Error && reason.message === 'Cannot divide by zero' ? (lang === 'en' ? 'Cannot divide by zero.' : 'Тэгт хувааж болохгүй.') : (lang === 'en' ? 'Check the expression and try again.' : 'Илэрхийллээ шалгаад дахин оролдоно уу.'))
    }
  }
  const press = (value: string) => {
    if (value === 'AC') { setExpression(''); setResult(''); setError(''); return }
    if (value === 'DEL') { setExpression(current => current.slice(0, -1)); setError(''); return }
    if (value === '=') { calculateNow(); return }
    setExpression(current => current + value)
    setError('')
  }
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLElement && event.target.closest('input,textarea,select,[contenteditable="true"]')) return
      if (event.altKey || event.ctrlKey || event.metaKey) return
      if (/^[0-9.+\-*/()%^()]$/.test(event.key)) { event.preventDefault(); press(event.key) }
      else if (event.key === 'Enter' || event.key === '=') { event.preventDefault(); calculateNow() }
      else if (event.key === 'Backspace') press('DEL')
      else if (event.key === 'Escape') press('AC')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })
  const buttons = ['AC', '(', ')', 'DEL', '7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', '0', '.', '%', '+', 'π', '^', 'sqrt(', '=']
  return <main className="page workspace-page new-feature-page">
    <header className="new-feature-heading"><span className="eyebrow"><CalculatorIcon size={15}/> NEXUS · TOOLS</span><h1>{lang === 'en' ? 'Calculator' : 'Тооцоолуур'}<span className="title-dot">.</span></h1><p>{lang === 'en' ? 'A safe expression calculator with scientific functions and a local history.' : 'Шинжлэх ухааны функц, дотоод түүхтэй илэрхийлэл бодогч.'}</p></header>
    <section className="calculator-layout"><article className="calculator-panel"><div className="calculator-display"><small>{expression || (lang === 'en' ? 'Enter a calculation' : 'Илэрхийлэл оруулна уу')}</small><output aria-live="polite">{error || result || '0'}</output></div><div className="calculator-keypad">{buttons.map((button, index) => <button key={`${button}-${index}`} className={`${['/', '*', '-', '+', '^', '%'].includes(button) ? 'operator' : ''} ${button === '=' ? 'equals' : ''} ${button === 'AC' || button === 'DEL' ? 'clear' : ''}`} onClick={() => press(button === 'π' ? 'pi' : button)}>{button === 'AC' ? 'AC' : button === 'DEL' ? '⌫' : button}</button>)}{['sin(', 'cos(', 'tan(', 'log(', 'ln(', 'pi'].map(item => <button key={item} className="scientific-key" onClick={() => setExpression(value => value + item)}>{item === 'pi' ? 'π' : `${item.slice(0, -1)}(`}</button>)}</div><p className="calculator-hint">{lang === 'en' ? 'Keyboard: digits, + − × ÷, %, parentheses, Enter, Backspace, Esc. Trigonometry uses degrees.' : 'Гар: тоо, + − × ÷, %, хаалт, Enter, Backspace, Esc. Тригонометр нь градус ашиглана.'}</p></article><aside className="calculator-history"><div className="panel-title"><div><span className="eyebrow">{lang === 'en' ? 'THIS SESSION' : 'ЭНЭ СЕСС'}</span><h2>{lang === 'en' ? 'Calculation history' : 'Тооцооны түүх'}</h2></div><button className="icon-btn" aria-label={lang === 'en' ? 'Clear history' : 'Түүх цэвэрлэх'} onClick={() => setHistory([])}><Trash2 size={15}/></button></div>{history.length ? history.map((item, index) => <button key={`${item.expression}-${index}`} onClick={() => { setExpression(item.expression);setResult(item.result) }}><small>{item.expression}</small><b>= {item.result}</b></button>) : <p>{lang === 'en' ? 'Calculations appear here for this visit.' : 'Энэ удаагийн тооцоолол энд харагдана.'}</p>}</aside></section>
  </main>
}

const zones = [
  { city: c('Ulaanbaatar', 'Улаанбаатар'), zone: 'Asia/Ulaanbaatar' }, { city: c('Tokyo', 'Токио'), zone: 'Asia/Tokyo' },
  { city: c('Seoul', 'Сөүл'), zone: 'Asia/Seoul' }, { city: c('London', 'Лондон'), zone: 'Europe/London' },
  { city: c('Paris', 'Парис'), zone: 'Europe/Paris' }, { city: c('New York', 'Нью-Йорк'), zone: 'America/New_York' },
  { city: c('Sydney', 'Сидней'), zone: 'Australia/Sydney' },
]
const dateFormatter = (date: Date, lang: Lang, zone?: string) => new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'mn-MN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', ...(zone ? { timeZone: zone } : {}) }).format(date)
const timeFormatter = (date: Date, zone?: string) => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, ...(zone ? { timeZone: zone } : {}) }).format(date)

function ClockPage({ lang }: { lang: Lang }) {
  const [now, setNow] = useState(() => new Date())
  const [watchStart, setWatchStart] = useState<number | null>(null)
  const [watchElapsed, setWatchElapsed] = useState(0)
  const [lapTimes, setLapTimes] = useState<number[]>([])
  const [timerMinutes, setTimerMinutes] = useState(5)
  const [timerEnd, setTimerEnd] = useState<number | null>(null)
  const [timerRemaining, setTimerRemaining] = useState<number | null>(null)
  const [selectedZones, setSelectedZones] = useState<string[]>(['Asia/Ulaanbaatar', 'Asia/Tokyo', 'Europe/London', 'America/New_York'])
  useEffect(() => {
    const interval = window.setInterval(() => {
      const current = new Date()
      setNow(current)
      if (watchStart !== null) setWatchElapsed(current.getTime() - watchStart)
      if (timerEnd !== null) {
        const remaining = Math.max(0, timerEnd - current.getTime())
        setTimerRemaining(remaining)
        if (remaining === 0) setTimerEnd(null)
      }
    }, 100)
    return () => window.clearInterval(interval)
  }, [watchStart, timerEnd])
  const clockParts = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).formatToParts(now)
  const hour = Number(clockParts.find(part => part.type === 'hour')?.value || 0) % 12
  const minute = Number(clockParts.find(part => part.type === 'minute')?.value || 0)
  const second = Number(clockParts.find(part => part.type === 'second')?.value || 0)
  const stopwatch = (ms: number) => `${String(Math.floor(ms / 60000)).padStart(2, '0')}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}.${String(Math.floor(ms / 10) % 100).padStart(2, '0')}`
  const startTimer = () => {
    const ends = Date.now() + Math.max(1, timerMinutes) * 60000
    setTimerEnd(ends); setTimerRemaining(ends - Date.now())
  }
  return <main className="page workspace-page new-feature-page">
    <header className="new-feature-heading"><span className="eyebrow"><Clock3 size={15}/> NEXUS · TOOLS</span><h1>{lang === 'en' ? 'Clock & Time' : 'Цаг ба хугацаа'}<span className="title-dot">.</span></h1><p>{lang === 'en' ? 'Local time, stopwatch, countdown, and world clocks using built-in time-zone data.' : 'Орон нутгийн цаг, секундомер, тоолол, суурилуулсан цагийн бүсийн мэдээлэл.'}</p></header>
    <section className="clock-hero"><div className="analog-clock" aria-label={timeFormatter(now)}><i className="clock-hand hour-hand" style={{ transform: `translateX(-50%) rotate(${hour * 30 + minute * .5}deg)` }}/><i className="clock-hand minute-hand" style={{ transform: `translateX(-50%) rotate(${minute * 6 + second * .1}deg)` }}/><i className="clock-hand second-hand" style={{ transform: `translateX(-50%) rotate(${second * 6}deg)` }}/><i className="clock-pin"/>{Array.from({ length: 12 }, (_, index) => <i className="clock-mark" key={index} style={{ transform: `translate(-50%, -50%) rotate(${index * 30}deg) translateY(-119px)` }}/>)}</div><div><span className="eyebrow">{lang === 'en' ? 'YOUR LOCAL TIME' : 'ТАНЫ ОРОН НУТГИЙН ЦАГ'}</span><strong className="digital-clock">{timeFormatter(now)}</strong><p>{dateFormatter(now, lang)}</p><small>{Intl.DateTimeFormat().resolvedOptions().timeZone}</small></div></section>
    <section className="clock-tools-grid"><article className="clock-tool-card"><span className="eyebrow">{lang === 'en' ? 'STOPWATCH' : 'СЕКУНДОМЕР'}</span><strong className="stopwatch-display">{stopwatch(watchElapsed)}</strong><div><button className="button button-small" onClick={() => setWatchStart(value => value === null ? Date.now() - watchElapsed : null)}>{watchStart === null ? <Play size={14}/> : <Pause size={14}/>} {watchStart === null ? (lang === 'en' ? 'Start' : 'Эхлэх') : (lang === 'en' ? 'Pause' : 'Түр зогсоох')}</button><button className="button button-small button-ghost" onClick={() => { setWatchStart(null);setWatchElapsed(0);setLapTimes([]) }}><RotateCcw size={14}/>{lang === 'en' ? 'Reset' : 'Тэглэх'}</button><button className="button button-small button-ghost" disabled={watchStart === null} onClick={() => setLapTimes(items => [watchElapsed, ...items].slice(0, 5))}>{lang === 'en' ? 'Lap' : 'Тойрог'}</button></div>{lapTimes.map((lap, index) => <small key={`${lap}-${index}`}>#{lapTimes.length - index} · {stopwatch(lap)}</small>)}</article><article className="clock-tool-card"><span className="eyebrow">{lang === 'en' ? 'COUNTDOWN' : 'ТООЛОЛ'}</span>{timerRemaining === null ? <label>{lang === 'en' ? 'Minutes' : 'Минут'}<input type="number" min="1" max="1440" value={timerMinutes} onChange={event => setTimerMinutes(Math.max(1, Math.min(1440, Number(event.target.value) || 1)))}/></label> : <strong className="stopwatch-display">{stopwatch(timerRemaining)}</strong>}<div><button className="button button-small" onClick={() => timerEnd === null ? startTimer() : (setTimerEnd(null), setTimerRemaining(null))}>{timerEnd === null ? <Play size={14}/> : <Pause size={14}/>} {timerEnd === null ? (lang === 'en' ? 'Start timer' : 'Тоолол эхлүүлэх') : (lang === 'en' ? 'Stop timer' : 'Зогсоох')}</button>{timerRemaining !== null && <button className="button button-small button-ghost" onClick={() => setTimerRemaining(null)}>{lang === 'en' ? 'Clear' : 'Цэвэрлэх'}</button>}</div>{timerRemaining === 0 && <p className="clock-timer-done">{lang === 'en' ? 'Time is up!' : 'Хугацаа дууслаа!'}</p>}</article></section>
    <section className="world-clocks"><div className="section-heading"><div><span className="eyebrow">{lang === 'en' ? 'AROUND THE WORLD' : 'ДЭЛХИЙН ЦАГ'}</span><h2>{lang === 'en' ? 'World clocks' : 'Дэлхийн цагууд'}</h2></div><select aria-label={lang === 'en' ? 'Add a city' : 'Хот нэмэх'} value="" onChange={event => { if (event.target.value) setSelectedZones(items => items.includes(event.target.value) ? items : [...items, event.target.value]) }}><option value="">{lang === 'en' ? 'Add a city…' : 'Хот нэмэх…'}</option>{zones.filter(item => !selectedZones.includes(item.zone)).map(item => <option key={item.zone} value={item.zone}>{text(item.city, lang)}</option>)}</select></div><div className="world-clock-grid">{selectedZones.map(zone => { const city = zones.find(item => item.zone === zone); if (!city) return null; return <article key={zone}><span>{text(city.city, lang)}</span><b>{timeFormatter(now, zone)}</b><small>{dateFormatter(now, lang, zone)} · {zone}</small><button className="icon-btn" aria-label={lang === 'en' ? `Remove ${text(city.city, lang)}` : `${text(city.city, lang)} хасах`} onClick={() => setSelectedZones(items => items.filter(value => value !== zone))}><X size={14}/></button></article> })}</div></section>
  </main>
}

export default function NexusNewFeatures({ page, lang, onToast, mascotsEnabled }: { page: NewFeaturePage; lang: Lang; onToast: (message: string) => void; mascotsEnabled: boolean }) {
  const auth = useAuth()
  const syncFeature = async (feature: 'guitar' | 'artStudio', value: Record<string, unknown>) => {
    const client = supabase
    const userId = auth.user?.id
    if (!userId || !client) return
    const { data, error } = await client.from('learning_progress').select('settings').eq('user_id', userId).maybeSingle()
    if (error) {
      onToast(lang === 'en' ? 'Could not load your account settings; saved locally instead.' : 'Бүртгэлийн тохиргоог уншиж чадсангүй; дотоодод хадгаллаа.')
      return
    }
    const settings = data?.settings && typeof data.settings === 'object' && !Array.isArray(data.settings) ? data.settings as Record<string, unknown> : {}
    const features = settings.nexusFeatures && typeof settings.nexusFeatures === 'object' && !Array.isArray(settings.nexusFeatures) ? settings.nexusFeatures as Record<string, unknown> : {}
    const { error: saveError } = await client.from('learning_progress').update({ settings: { ...settings, nexusFeatures: { ...features, [feature]: value, lastOpened: page } } }).eq('user_id', userId)
    if (saveError) onToast(lang === 'en' ? 'Account sync failed; your local copy is unchanged.' : 'Бүртгэлтэй синк амжилтгүй; дотоод хуулбар хэвээр.')
  }
  useEffect(() => {
    const client = supabase
    const userId = auth.user?.id
    if (!userId || !client) return
    const sync = async () => {
      const { data, error } = await client.from('learning_progress').select('settings').eq('user_id', userId).maybeSingle()
      if (error) {
        onToast(lang === 'en' ? 'Could not load saved creative progress from your account.' : 'Бүртгэлээс хадгалсан бүтээлч ахицыг уншиж чадсангүй.')
        return
      }
      const settings = data?.settings && typeof data.settings === 'object' && !Array.isArray(data.settings) ? data.settings as Record<string, unknown> : {}
      const features = settings.nexusFeatures && typeof settings.nexusFeatures === 'object' && !Array.isArray(settings.nexusFeatures) ? settings.nexusFeatures as Record<string, unknown> : {}
      const local = readCreativeStore()
      const remoteGuitar = features.guitar && typeof features.guitar === 'object' ? features.guitar as { guitarDone?: unknown } : {}
      const remoteArt = features.artStudio && typeof features.artStudio === 'object' ? features.artStudio as { drawings?: unknown } : {}
      const guitarDone = Array.from(new Set([...local.guitarDone, ...(Array.isArray(remoteGuitar.guitarDone) ? remoteGuitar.guitarDone.filter((value): value is string => typeof value === 'string') : [])]))
      const remoteDrawings = Array.isArray(remoteArt.drawings) ? remoteArt.drawings.filter((value): value is SavedDrawing => Boolean(value && typeof value === 'object' && 'id' in value && 'data' in value && 'name' in value && 'date' in value)) : []
      const drawings = [...new Map([...local.drawings, ...remoteDrawings].map(drawing => [drawing.id, drawing])).values()].slice(0, 8)
      const merged = { guitarDone, drawings }
      try { localStorage.setItem(localKey, JSON.stringify(merged)) } catch { onToast(lang === 'en' ? 'Account progress loaded, but there is not enough local storage for all drawings.' : 'Бүртгэлийн ахиц уншигдсан ч бүх зургийг дотоодод хадгалах зай хүрэлцэхгүй байна.') }
      const payload = { ...settings, nexusFeatures: { ...features, lastOpened: page } }
      const { error: updateError } = await client.from('learning_progress').update({ settings: payload }).eq('user_id', userId)
      if (updateError) onToast(lang === 'en' ? 'Could not update your feature settings.' : 'Функцийн тохиргоог шинэчилж чадсангүй.')
    }
    void sync()
  }, [auth.user?.id, page, lang])
  const context = page === 'guitar' ? 'Guitar learning' : page === 'artStudio' ? 'Art and drawing' : page === 'calculator' ? 'Quiz reactions' : 'Random thoughts'
  const message = page === 'guitar'
    ? lang === 'en' ? 'One chord at a time; let the music grow at your pace.' : 'Нэг аккордоор эхэл; хөгжим өөрийн хэмнэлээр ургаг.'
    : page === 'artStudio'
      ? lang === 'en' ? 'A first sketch is a lovely place to begin.' : 'Анхны ноорог эхлэхэд сайхан цэг.'
      : page === 'calculator'
        ? lang === 'en' ? 'We checked the numbers twice. Probably.' : 'Тоонуудыг хоёр удаа шалгалаа. Магадгүй.'
        : lang === 'en' ? 'A little time for wondering is never wasted.' : 'Гайхан бодох жаахан хугацаа хэзээ ч дэмий биш.'
  const mascot = mascotsEnabled && <div className="page feature-mascot"><MascotPair lang={lang} message={message} context={context} mood={page === 'guitar' ? 'happy' : 'thinking'} accessories={page === 'guitar' ? ['star', 'book'] : ['star', 'formula']}/></div>
  if (page === 'guitar') return <><GuitarAcademy lang={lang} onToast={onToast} onSync={(feature, value) => void syncFeature(feature, value)}/>{mascot}</>
  if (page === 'artStudio') return <><ArtStudio lang={lang} onToast={onToast} onSync={(feature, value) => void syncFeature(feature, value)}/>{mascot}</>
  if (page === 'calculator') return <><CalculatorPage lang={lang}/>{mascot}</>
  return <><ClockPage lang={lang}/>{mascot}</>
}
