
import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Activity, ArrowUpRight, BookOpen, Brain, BriefcaseBusiness,
  ChevronLeft, ChevronRight, Clapperboard, Droplets, Dumbbell,
  Heart, Home, Moon, Plus, ShoppingBag, Target, TrendingUp,
  Utensils, Wallet, NotebookPen, GraduationCap, Flame, Sparkles
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, todayKey } from './db'

type MainSection = 'overview' | 'knowledge' | 'finance'

const categories: { id: string; label: string; description: string; icon: LucideIcon }[] = [
  { id: 'habits', label: 'Привычки', description: 'Ежедневные действия и дисциплина', icon: Flame },
  { id: 'training', label: 'Тренировки', description: 'Упражнения и спортивный прогресс', icon: Dumbbell },
  { id: 'nutrition', label: 'Питание', description: 'Рацион и КБЖУ', icon: Utensils },
  { id: 'water', label: 'Вода', description: 'Потребление воды', icon: Droplets },
  { id: 'sleep', label: 'Сон', description: 'Режим и качество сна', icon: Moon },
  { id: 'health', label: 'Здоровье', description: 'Самочувствие и показатели', icon: Heart },
  { id: 'goals', label: 'Цели и мечты', description: 'Планы и достижения', icon: Target },
  { id: 'books', label: 'Книги', description: 'Прочитанное и личные заметки', icon: BookOpen },
  { id: 'cinema', label: 'Фильмы и сериалы', description: 'Просмотренное и оценки', icon: Clapperboard },
  { id: 'learning', label: 'Обучение', description: 'Предметы и материалы', icon: GraduationCap },
  { id: 'growth', label: 'Саморазвитие', description: 'Навыки и личный рост', icon: Brain },
  { id: 'work', label: 'Работа', description: 'Проекты и заработок', icon: BriefcaseBusiness },
  { id: 'relationships', label: 'Отношения', description: 'Важные люди и события', icon: Heart },
  { id: 'journal', label: 'Дневник и заметки', description: 'Мысли и личные записи', icon: NotebookPen },
  { id: 'wishlist', label: 'Покупки и желания', description: 'Список желаемого', icon: ShoppingBag }
]

const mainButtons: { id: MainSection; label: string; icon: LucideIcon }[] = [
  { id: 'overview', label: 'Обзор', icon: Home },
  { id: 'knowledge', label: 'Знания', icon: Brain },
  { id: 'finance', label: 'Финансы', icon: Wallet }
]

const dateLabel = new Intl.DateTimeFormat('ru-RU', {
  weekday: 'long', day: 'numeric', month: 'long'
}).format(new Date())

function App() {
  const [active, setActive] = useState<MainSection>('overview')
  const [category, setCategory] = useState<string | null>(null)

  const [waterTarget] = useState(2000)
  const [waterAmount, setWaterAmount] = useState(250)
  const [habitInput, setHabitInput] = useState('')
  const [goalInput, setGoalInput] = useState('')
  const [journalTitle, setJournalTitle] = useState('')
  const [journalBody, setJournalBody] = useState('')

  const habits = useLiveQuery(
    () => db.habits.filter(h => !h.archived).toArray(), []
  ) ?? []
  const logs = useLiveQuery(
    () => db.habitLogs.where('date').equals(todayKey()).toArray(), []
  ) ?? []
  const water = useLiveQuery(
    () => db.waterLogs.where('date').equals(todayKey()).toArray(), []
  ) ?? []
  const goals = useLiveQuery(() => db.goals.toArray(), []) ?? []
  const entries = useLiveQuery(
    () => db.journal.orderBy('createdAt').reverse().limit(5).toArray(), []
  ) ?? []

  const waterTotal = water.reduce((sum, item) => sum + item.amountMl, 0)
  const doneCount = habits.filter(h =>
    logs.some(l => l.habitId === h.id && l.done)
  ).length
  const progress = habits.length
    ? Math.round(doneCount / habits.length * 100)
    : 0

  const today = useMemo(
    () => dateLabel.charAt(0).toUpperCase() + dateLabel.slice(1), []
  )

  const currentCategory = categories.find(item => item.id === category)
  const pageTitle = active === 'overview'
    ? 'Обзор'
    : active === 'knowledge'
      ? currentCategory?.label ?? 'Знания'
      : 'Финансы'

  useEffect(() => {
    document.title = `AV — ${pageTitle}`
  }, [pageTitle])

  function openMain(id: MainSection) {
    setActive(id)
    setCategory(null)
  }

  async function addHabit() {
    const title = habitInput.trim()
    if (!title) return
    await db.habits.add({ title, createdAt: new Date().toISOString() })
    setHabitInput('')
  }

  async function toggleHabit(id: number, done: boolean) {
    const old = await db.habitLogs.where({
      habitId: id, date: todayKey()
    }).first()

    if (old?.id) {
      await db.habitLogs.update(old.id, { done })
    } else {
      await db.habitLogs.add({ habitId: id, date: todayKey(), done })
    }
  }

  async function addWater() {
    await db.waterLogs.add({
      amountMl: waterAmount,
      date: todayKey(),
      createdAt: new Date().toISOString()
    })
  }

  async function addGoal() {
    const title = goalInput.trim()
    if (!title) return
    await db.goals.add({
      title, details: '', progress: 0,
      createdAt: new Date().toISOString()
    })
    setGoalInput('')
  }

  async function addJournal() {
    const title = journalTitle.trim()
    if (!title || !journalBody.trim()) return

    await db.journal.add({
      title,
      body: journalBody,
      date: todayKey(),
      createdAt: new Date().toISOString()
    })
    setJournalTitle('')
    setJournalBody('')
  }

  const openCategory = (id: string) => {
    setCategory(id)
    setActive('knowledge')
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">AV<span>.</span></div>
          <div><b>AV</b><small>PERSONAL LIFE OS</small></div>
        </div>

        <div className="side-caption">MAIN SPACE</div>
        <nav className="main-nav">
          {mainButtons.map(item => {
            const Icon = item.icon
            return (
              <button
                key={item.id}
                className={`main-nav-item ${active === item.id ? 'active' : ''}`}
                onClick={() => openMain(item.id)}
              >
                <Icon size={22} />
                <span>{item.label}</span>
                {active === item.id && <i />}
              </button>
            )
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="local-pill"><span /> LOCAL MODE · ON</div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="mobile-brand">AV<span>.</span></div>
          <div className="crumb">
            PERSONAL SPACE <ChevronRight size={13} />
            <b>{pageTitle.toUpperCase()}</b>
          </div>
          <div className="top-right">
            <span className="date-top">{today}</span>
            <div className="avatar">AV</div>
          </div>
        </header>

        <div className="content">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${active}-${category ?? ''}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: .2 }}
            >
              {active === 'overview' && (
                <Dashboard
                  today={today}
                  progress={progress}
                  habits={habits}
                  logs={logs}
                  toggleHabit={toggleHabit}
                  waterTotal={waterTotal}
                  waterTarget={waterTarget}
                  goals={goals.length}
                  entries={entries.length}
                  openCategory={openCategory}
                  openKnowledge={() => openMain('knowledge')}
                />
              )}

              {active === 'knowledge' && !category && (
                <KnowledgeHome openCategory={openCategory} />
              )}

              {active === 'knowledge' && category && (
                <KnowledgePage
                  category={category}
                  back={() => setCategory(null)}
                  habits={habits}
                  logs={logs}
                  toggleHabit={toggleHabit}
                  habitInput={habitInput}
                  setHabitInput={setHabitInput}
                  addHabit={addHabit}
                  waterTotal={waterTotal}
                  waterTarget={waterTarget}
                  waterAmount={waterAmount}
                  setWaterAmount={setWaterAmount}
                  addWater={addWater}
                  goals={goals}
                  goalInput={goalInput}
                  setGoalInput={setGoalInput}
                  addGoal={addGoal}
                  entries={entries}
                  journalTitle={journalTitle}
                  setJournalTitle={setJournalTitle}
                  journalBody={journalBody}
                  setJournalBody={setJournalBody}
                  addJournal={addJournal}
                />
              )}

              {active === 'finance' && <FinanceHome />}
            </motion.div>
          </AnimatePresence>
        </div>

        <nav className="mobile-nav">
          {mainButtons.map(item => {
            const Icon = item.icon
            return (
              <button
                key={item.id}
                className={active === item.id ? 'selected' : ''}
                onClick={() => openMain(item.id)}
              >
                <Icon size={23} />
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>
      </main>
    </div>
  )
}

function Dashboard({
  today, progress, habits, logs, toggleHabit, waterTotal,
  waterTarget, goals, entries, openCategory, openKnowledge
}: any) {
  return (
    <>
      <div className="hero-row">
        <div>
          <div className="eyebrow"><span /> YOUR PERSONAL SPACE</div>
          <h1>Твой день.<br /><em>Твои правила.</em></h1>
          <p className="muted">{today} · двигайся в собственном темпе.</p>
        </div>
      </div>

      <div className="section-heading">
        <div><h2>Общая статистика</h2><p>Текущая картина твоей активности</p></div>
        <span className="live-tag"><i /> LIVE TRACKING</span>
      </div>

      <div className="dashboard-grid overview-grid">
        <div className="panel progress-panel">
          <div className="panel-top"><span>DAILY CONSISTENCY</span><Activity size={17} /></div>
          <div className="progress-content">
            <div className="progress-ring" style={{ '--progress': `${progress}%` } as any}>
              <div><b>{progress}<small>%</small></b><span>ПРОГРЕСС</span></div>
            </div>
            <div>
              <h3>Привычки сегодня</h3>
              <p>{habits.length ? `${logs.filter((l: any) => l.done).length} из ${habits.length} выполнено` : 'Пока нет добавленных привычек'}</p>
              <button className="text-button" onClick={openKnowledge}>Открыть знания <ArrowUpRight size={14} /></button>
            </div>
          </div>
        </div>

        <div className="panel water-panel">
          <div className="panel-top"><span>HYDRATION</span><Droplets size={17} /></div>
          <div className="water-stat"><b>{(waterTotal / 1000).toFixed(2)}</b><span> / {(waterTarget / 1000).toFixed(1)} л</span></div>
          <div className="progress-track"><div style={{ width: `${Math.min(100, waterTotal / waterTarget * 100)}%` }} /></div>
          <p>Вода за сегодня</p>
          <button className="text-button" onClick={() => openCategory('water')}>Открыть <ArrowUpRight size={14} /></button>
        </div>

        <div className="panel goals-panel">
          <div className="panel-top"><span>YOUR DIRECTION</span><Target size={17} /></div>
          <div className="big-stat">{goals}<small> целей</small></div>
          <p>Всего активных направлений</p>
          <button className="text-button" onClick={() => openCategory('goals')}>Мои цели <ArrowUpRight size={14} /></button>
        </div>

        <div className="panel goals-panel">
          <div className="panel-top"><span>PERSONAL NOTES</span><NotebookPen size={17} /></div>
          <div className="big-stat">{entries}<small> записей</small></div>
          <p>Последние записи дневника</p>
          <button className="text-button" onClick={() => openCategory('journal')}>Открыть дневник <ArrowUpRight size={14} /></button>
        </div>
      </div>

      <div className="section-heading second">
        <div><h2>Привычки сегодня</h2><p>Последовательность важнее идеальности</p></div>
        <button className="ghost-button" onClick={() => openCategory('habits')}>Все привычки <ChevronRight size={15} /></button>
      </div>

      <div className="habit-preview panel">
        {habits.slice(0, 5).map((h: any) => (
          <label className="check-row" key={h.id}>
            <input
              type="checkbox"
              checked={logs.some((l: any) => l.habitId === h.id && l.done)}
              onChange={e => toggleHabit(h.id, e.target.checked)}
            />
            <span>{h.title}</span>
            <small>{logs.some((l: any) => l.habitId === h.id && l.done) ? 'DONE' : 'PENDING'}</small>
          </label>
        ))}
        {!habits.length && <Empty text="Пока нет привычек. Открой «Знания» и добавь первую." />}
      </div>
    </>
  )
}

function KnowledgeHome({ openCategory }: any) {
  return (
    <section>
      <div className="page-title">
        <div className="page-icon"><Brain /></div>
        <div><div className="eyebrow">PERSONAL DEVELOPMENT</div><h1>Знания</h1><p>Все сферы твоей жизни в одном пространстве.</p></div>
      </div>

      <div className="knowledge-grid">
        {categories.map(item => {
          const Icon = item.icon
          return (
            <button className="knowledge-card" key={item.id} onClick={() => openCategory(item.id)}>
              <div className="knowledge-card-icon"><Icon size={22} /></div>
              <div className="knowledge-card-copy">
                <b>{item.label}</b>
                <small>{item.description}</small>
              </div>
              <ChevronRight className="knowledge-arrow" size={18} />
            </button>
          )
        })}
      </div>
    </section>
  )
}

function KnowledgePage(props: any) {
  const {
    category, back, habits, logs, toggleHabit, habitInput, setHabitInput,
    addHabit, waterTotal, waterTarget, waterAmount, setWaterAmount,
    addWater, goals, goalInput, setGoalInput, addGoal, entries,
    journalTitle, setJournalTitle, journalBody, setJournalBody, addJournal
  } = props

  const item = categories.find(c => c.id === category)
  if (!item) return null
  const Icon = item.icon

  return (
    <SectionPage
      title={item.label}
      subtitle={item.description}
      icon={<Icon />}
      back={back}
    >
      {category === 'habits' && (
        <>
          <div className="inline-add">
            <input value={habitInput} onChange={e => setHabitInput(e.target.value)} placeholder="Например: читать 20 минут" />
            <button onClick={addHabit}><Plus size={16} />Добавить</button>
          </div>
          <div className="list-card">
            {habits.map((h: any) => (
              <label className="check-row" key={h.id}>
                <input type="checkbox" checked={logs.some((l: any) => l.habitId === h.id && l.done)} onChange={e => toggleHabit(h.id, e.target.checked)} />
                <span>{h.title}</span>
                <small>{logs.some((l: any) => l.habitId === h.id && l.done) ? 'Выполнено' : 'Сегодня'}</small>
              </label>
            ))}
            {!habits.length && <Empty text="Добавь первую привычку." />}
          </div>
        </>
      )}

      {category === 'water' && (
        <div className="metric-card water-card">
          <div className="metric-label">ВЫПИТО СЕГОДНЯ</div>
          <div className="big-number">{(waterTotal / 1000).toFixed(2)} <small>л</small></div>
          <div className="progress-track"><div style={{ width: `${Math.min(100, waterTotal / waterTarget * 100)}%` }} /></div>
          <p>{waterTotal} из {waterTarget} мл · {Math.round(waterTotal / waterTarget * 100)}%</p>
          <div className="inline-add">
            <select value={waterAmount} onChange={e => setWaterAmount(Number(e.target.value))}>
              <option value="150">150 мл</option><option value="200">200 мл</option>
              <option value="250">250 мл</option><option value="330">330 мл</option>
              <option value="500">500 мл</option>
            </select>
            <button onClick={addWater}><Plus size={16} />Записать воду</button>
          </div>
        </div>
      )}

      {category === 'goals' && (
        <>
          <div className="inline-add">
            <input value={goalInput} onChange={e => setGoalInput(e.target.value)} placeholder="Новая цель..." />
            <button onClick={addGoal}><Plus size={16} />Добавить</button>
          </div>
          <div className="list-card">
            {goals.map((g: any) => (
              <div className="goal-row" key={g.id}>
                <div><b>{g.title}</b><small>{g.progress}% выполнено</small></div>
                <div className="mini-track"><span style={{ width: `${g.progress}%` }} /></div>
              </div>
            ))}
            {!goals.length && <Empty text="Здесь появятся твои цели и мечты." />}
          </div>
        </>
      )}

      {category === 'journal' && (
        <>
          <div className="form-card">
            <input value={journalTitle} onChange={e => setJournalTitle(e.target.value)} placeholder="Заголовок записи" />
            <textarea value={journalBody} onChange={e => setJournalBody(e.target.value)} placeholder="О чём думаешь сегодня?" />
            <button onClick={addJournal}>Сохранить запись</button>
          </div>
          <div className="journal-list">
            {entries.map((e: any) => (
              <article className="journal-entry" key={e.id}>
                <small>{e.date}</small><b>{e.title}</b><p>{e.body}</p>
              </article>
            ))}
            {!entries.length && <Empty text="Твои записи будут храниться только на этом устройстве." />}
          </div>
        </>
      )}

      {!['habits', 'water', 'goals', 'journal'].includes(category) && (
        <div className="feature-placeholder">
          <div className="placeholder-orb"><Sparkles size={30} /></div>
          <h3>Модуль подготовлен к разработке</h3>
          <p>Здесь появятся собственные записи, инструменты, история и статистика категории.</p>
          <span>LOCAL-FIRST · PRIVATE BY DESIGN</span>
        </div>
      )}
    </SectionPage>
  )
}

function FinanceHome() {
  return (
    <SectionPage
      title="Финансы"
      subtitle="Баланс, доходы, расходы и финансовая статистика."
      icon={<Wallet />}
    >
      <div className="feature-placeholder finance-placeholder">
        <div className="placeholder-orb"><Wallet size={30} /></div>
        <h3>Финансовый центр</h3>
        <p>Следующим этапом подключим баланс, операции, категории расходов, доходы и статистику за месяц, год и всё время.</p>
        <span>LOCAL-FIRST · PRIVATE BY DESIGN</span>
      </div>
    </SectionPage>
  )
}

function SectionPage({ title, subtitle, icon, children, back }: any) {
  return (
    <section>
      {back && <button className="back-button" onClick={back}><ChevronLeft size={17} /> Все категории</button>}
      <div className="page-title">
        <div className="page-icon">{icon}</div>
        <div><div className="eyebrow">AV MODULE</div><h1>{title}</h1><p>{subtitle}</p></div>
      </div>
      {children}
    </section>
  )
}

function Empty({ text }: any) {
  return <div className="empty">{text}</div>
}

export default App
