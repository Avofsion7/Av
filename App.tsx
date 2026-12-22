import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Activity, ArrowUpRight, BookOpen, Brain, BriefcaseBusiness, Check, ChevronRight, CircleDollarSign, Clapperboard, Droplets, Dumbbell, Film, Heart, Home, Moon, Plus, Settings2, ShoppingBag, Sparkles, Target, TrendingUp, Utensils, Wallet, Waves, NotebookPen, GraduationCap, Flame } from 'lucide-react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, todayKey } from './db'
import CrownScene from './CrownScene'

const sections = [
  { id:'dashboard', label:'Обзор', icon:Home },
  { id:'goals', label:'Цели и мечты', icon:Target },
  { id:'habits', label:'Привычки', icon:Flame },
  { id:'training', label:'Тренировки', icon:Dumbbell },
  { id:'nutrition', label:'Питание и КБЖУ', icon:Utensils },
  { id:'water', label:'Вода', icon:Droplets },
  { id:'sleep', label:'Сон', icon:Moon },
  { id:'books', label:'Книги', icon:BookOpen },
  { id:'cinema', label:'Фильмы и сериалы', icon:Clapperboard },
  { id:'learning', label:'Обучение', icon:GraduationCap },
  { id:'growth', label:'Саморазвитие', icon:Brain },
  { id:'finance', label:'Финансы', icon:Wallet },
  { id:'work', label:'Работа и заработок', icon:BriefcaseBusiness },
  { id:'relationships', label:'Отношения', icon:Heart },
  { id:'journal', label:'Дневник и заметки', icon:NotebookPen },
  { id:'wishlist', label:'Покупки и желания', icon:ShoppingBag },
  { id:'stats', label:'Статистика', icon:TrendingUp }
]
const dateLabel = new Intl.DateTimeFormat('ru-RU',{weekday:'long',day:'numeric',month:'long'}).format(new Date())

function App() {
  const [active, setActive] = useState('dashboard')
  const [waterTarget] = useState(2000)
  const [waterAmount, setWaterAmount] = useState(250)
  const [habitInput, setHabitInput] = useState('')
  const [goalInput, setGoalInput] = useState('')
  const [journalTitle, setJournalTitle] = useState('')
  const [journalBody, setJournalBody] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const habits = useLiveQuery(() => db.habits.filter(h => !h.archived).toArray(), []) ?? []
  const logs = useLiveQuery(() => db.habitLogs.where('date').equals(todayKey()).toArray(), []) ?? []
  const water = useLiveQuery(() => db.waterLogs.where('date').equals(todayKey()).toArray(), []) ?? []
  const goals = useLiveQuery(() => db.goals.toArray(), []) ?? []
  const entries = useLiveQuery(() => db.journal.orderBy('createdAt').reverse().limit(5).toArray(), []) ?? []
  const waterTotal = water.reduce((sum, item) => sum + item.amountMl, 0)
  const doneCount = habits.filter(h => logs.some(l => l.habitId === h.id && l.done)).length
  const progress = habits.length ? Math.round(doneCount / habits.length * 100) : 0
  const current = sections.find(s => s.id === active) ?? sections[0]
  const today = useMemo(() => dateLabel.charAt(0).toUpperCase()+dateLabel.slice(1), [])

  useEffect(() => { document.title = active === 'dashboard' ? 'AV — Обзор' : `AV — ${current.label}` }, [active, current.label])

  async function addHabit() {
    const title = habitInput.trim(); if (!title) return
    await db.habits.add({ title, createdAt: new Date().toISOString() }); setHabitInput('')
  }
  async function toggleHabit(id:number, done:boolean) {
    const old = await db.habitLogs.where({habitId:id,date:todayKey()}).first()
    if (old?.id) await db.habitLogs.update(old.id,{done})
    else await db.habitLogs.add({habitId:id,date:todayKey(),done})
  }
  async function addWater() {
    await db.waterLogs.add({amountMl:waterAmount,date:todayKey(),createdAt:new Date().toISOString()})
  }
  async function addGoal() {
    const title=goalInput.trim(); if(!title)return
    await db.goals.add({title,details:'',progress:0,createdAt:new Date().toISOString()}); setGoalInput('')
  }
  async function addJournal() {
    const title=journalTitle.trim(); if(!title || !journalBody.trim())return
    await db.journal.add({title,body:journalBody,date:todayKey(),createdAt:new Date().toISOString()})
    setJournalTitle('');setJournalBody('')
  }

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">AV<span>.</span></div><div><b>AV</b><small>PERSONAL LIFE OS</small></div></div>
      <div className="side-caption">WORKSPACE</div>
      <nav>{sections.map(s=>{const Icon=s.icon;return <button key={s.id} className={`nav-item ${active===s.id?'active':''}`} onClick={()=>setActive(s.id)}><Icon size={17}/><span>{s.label}</span>{active===s.id&&<i/>}</button>})}</nav>
      <div className="sidebar-bottom"><div className="local-pill"><span/> LOCAL MODE · ON</div><button className="nav-item"><Settings2 size={17}/>Настройки</button></div>
    </aside>
    <main className="main">
      <header className="topbar"><div className="mobile-brand">AV<span>.</span></div><div className="crumb">PERSONAL SPACE <ChevronRight size={13}/> <b>{current.label.toUpperCase()}</b></div><div className="top-right"><span className="date-top">{today}</span><div className="avatar">AV</div></div></header>
      <div className="content">
        <AnimatePresence mode="wait">
          <motion.div key={active} initial={{opacity:0,y:12,filter:'blur(4px)'}} animate={{opacity:1,y:0,filter:'blur(0px)'}} exit={{opacity:0,y:-8}} transition={{duration:.22}}>
            {active==='dashboard' ? <Dashboard today={today} progress={progress} habits={habits} logs={logs} toggleHabit={toggleHabit} waterTotal={waterTotal} waterTarget={waterTarget} goals={goals.length} open={setActive}/> :
             active==='habits' ? <SectionPage title="Привычки" subtitle="Система маленьких действий, которые меняют результат." icon={<Flame/>}><div className="inline-add"><input value={habitInput} onChange={e=>setHabitInput(e.target.value)} placeholder="Например: читать 20 минут"/><button onClick={addHabit}><Plus size={16}/>Добавить</button></div><div className="list-card">{habits.map(h=><label className="check-row" key={h.id}><input type="checkbox" checked={logs.some(l=>l.habitId===h.id&&l.done)} onChange={e=>toggleHabit(h.id!,e.target.checked)}/><span>{h.title}</span><small>{logs.some(l=>l.habitId===h.id&&l.done)?'Выполнено':'Сегодня'}</small></label>)}{!habits.length&&<Empty text="Добавь первую привычку, чтобы начать отслеживать прогресс."/>}</div></SectionPage> :
             active==='water' ? <SectionPage title="Вода" subtitle="Отслеживай потребление воды в течение дня." icon={<Droplets/>}><div className="metric-card water-card"><div className="metric-label">ВЫПИТО СЕГОДНЯ</div><div className="big-number">{(waterTotal/1000).toFixed(2)} <small>л</small></div><div className="progress-track"><div style={{width:`${Math.min(100,waterTotal/waterTarget*100)}%`}}/></div><p>{waterTotal} из {waterTarget} мл · {Math.round(waterTotal/waterTarget*100)}%</p><div className="inline-add"><select value={waterAmount} onChange={e=>setWaterAmount(Number(e.target.value))}><option value="150">150 мл</option><option value="200">200 мл</option><option value="250">250 мл</option><option value="330">330 мл</option><option value="500">500 мл</option></select><button onClick={addWater}><Plus size={16}/>Записать воду</button></div></div></SectionPage> :
             active==='goals' ? <SectionPage title="Цели и мечты" subtitle="Формулируй направление и превращай его в конкретные шаги." icon={<Target/>}><div className="inline-add"><input value={goalInput} onChange={e=>setGoalInput(e.target.value)} placeholder="Новая цель..."/><button onClick={addGoal}><Plus size={16}/>Добавить</button></div><div className="list-card">{goals.map(g=><div className="goal-row" key={g.id}><div><b>{g.title}</b><small>{g.progress}% выполнено</small></div><div className="mini-track"><span style={{width:`${g.progress}%`}}/></div></div>)}{!goals.length&&<Empty text="Здесь появятся твои цели и мечты."/>}</div></SectionPage> :
             active==='journal' ? <SectionPage title="Заметки и дневник" subtitle="Личное пространство для мыслей и наблюдений." icon={<NotebookPen/>}><div className="form-card"><input value={journalTitle} onChange={e=>setJournalTitle(e.target.value)} placeholder="Заголовок записи"/><textarea value={journalBody} onChange={e=>setJournalBody(e.target.value)} placeholder="О чём думаешь сегодня?"/><button onClick={addJournal}>Сохранить запись</button></div><div className="journal-list">{entries.map(e=><article className="journal-entry" key={e.id}><small>{e.date}</small><b>{e.title}</b><p>{e.body}</p></article>)}{!entries.length&&<Empty text="Твои записи будут храниться только на этом устройстве."/>}</div></SectionPage> :
             active==='stats' ? <SectionPage title="Статистика" subtitle="Общая картина твоего движения вперёд." icon={<TrendingUp/>}><div className="stats-grid"><Stat label="Привычки сегодня" value={`${doneCount}/${habits.length}`}/><Stat label="Вода сегодня" value={`${waterTotal} мл`}/><Stat label="Активные цели" value={`${goals.length}`}/><Stat label="Записи в дневнике" value={`${entries.length}`}/></div><p className="muted-note">Показатели будут расширяться по мере подключения остальных модулей.</p></SectionPage> :
             <SectionPage title={current.label} subtitle="Раздел AV — персональное пространство для этой категории." icon={<current.icon/>}><div className="feature-placeholder"><div className="placeholder-orb"><Sparkles size={30}/></div><h3>Модуль запланирован</h3><p>Архитектура раздела предусмотрена. Следующим этапом добавим формы, историю, фильтры и аналитику.</p><span>LOCAL-FIRST · PRIVATE BY DESIGN</span></div></SectionPage>}
          </motion.div>
        </AnimatePresence>
      </div>
      <nav className="mobile-nav">{sections.slice(0,5).map(s=>{const Icon=s.icon;return <button key={s.id} className={active===s.id?'selected':''} onClick={()=>setActive(s.id)}><Icon size={19}/><small>{s.label.split(' ')[0]}</small></button>})}<button onClick={()=>setShowAdd(!showAdd)}><Plus size={19}/><small>Ещё</small></button></nav>
      {showAdd&&<div className="mobile-more">{sections.slice(5).map(s=><button key={s.id} onClick={()=>{setActive(s.id);setShowAdd(false)}}>{s.label}<ChevronRight size={15}/></button>)}</div>}
    </main>
  </div>
}

function Dashboard({today,progress,habits,logs,toggleHabit,waterTotal,waterTarget,goals,open}:any) {
  return <><div className="hero-row"><div><div className="eyebrow"><span/> YOUR PERSONAL SPACE</div><h1>Твой день.<br/><em>Твои правила.</em></h1><p className="muted">{today} · двигайся в собственном темпе.</p></div><CrownScene/></div>
    <div className="section-heading"><div><h2>Обзор дня</h2><p>Ключевые показатели на сегодня</p></div><span className="live-tag"><i/> LIVE TRACKING</span></div>
    <div className="dashboard-grid">
      <div className="panel progress-panel"><div className="panel-top"><span>DAILY CONSISTENCY</span><Activity size={17}/></div><div className="progress-content"><div className="progress-ring" style={{'--progress':`${progress}%`} as any}><div><b>{progress}<small>%</small></b><span>ПРОГРЕСС</span></div></div><div><h3>Дисциплина дня</h3><p>{habits.length?`${logs.filter((l:any)=>l.done).length} из ${habits.length} привычек выполнено`:'Добавь привычки, чтобы увидеть прогресс'}</p><button className="text-button" onClick={()=>open('habits')}>К привычкам <ArrowUpRight size={14}/></button></div></div></div>
      <div className="panel water-panel"><div className="panel-top"><span>HYDRATION</span><Droplets size={17}/></div><div className="water-stat"><b>{(waterTotal/1000).toFixed(2)}</b><span> / {(waterTarget/1000).toFixed(1)} л</span></div><div className="progress-track"><div style={{width:`${Math.min(100,waterTotal/waterTarget*100)}%`}}/></div><p>Вода за сегодня</p><button className="text-button" onClick={()=>open('water')}>Открыть трекер <ArrowUpRight size={14}/></button></div>
      <div className="panel goals-panel"><div className="panel-top"><span>YOUR DIRECTION</span><Target size={17}/></div><div className="big-stat">{goals}<small> целей</small></div><p>Активные направления</p><button className="text-button" onClick={()=>open('goals')}>Мои цели <ArrowUpRight size={14}/></button></div>
    </div>
    <div className="section-heading second"><div><h2>Привычки сегодня</h2><p>Последовательность важнее идеальности</p></div><button className="ghost-button" onClick={()=>open('habits')}>Все привычки <ChevronRight size={15}/></button></div>
    <div className="habit-preview panel">{habits.slice(0,5).map((h:any)=><label className="check-row" key={h.id}><input type="checkbox" checked={logs.some((l:any)=>l.habitId===h.id&&l.done)} onChange={e=>toggleHabit(h.id,e.target.checked)}/><span>{h.title}</span><small>{logs.some((l:any)=>l.habitId===h.id&&l.done)?'DONE':'PENDING'}</small></label>)}{!habits.length&&<Empty text="Пока нет привычек. Открой раздел «Привычки» и добавь первую."/>}</div>
  </>
}
function SectionPage({title,subtitle,icon,children}:any){return <section><div className="page-title"><div className="page-icon">{icon}</div><div><div className="eyebrow">AV MODULE</div><h1>{title}</h1><p>{subtitle}</p></div></div>{children}</section>}
function Empty({text}:any){return <div className="empty">{text}</div>}
function Stat({label,value}:any){return <div className="panel stat-tile"><small>{label}</small><b>{value}</b></div>}
export default App
