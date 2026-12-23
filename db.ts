import Dexie, { type Table } from 'dexie'

export type Habit = { id?: number; title: string; createdAt: string; archived?: boolean }
export type HabitLog = { id?: number; habitId: number; date: string; done: boolean }
export type WaterLog = { id?: number; amountMl: number; date: string; createdAt: string }
export type JournalEntry = { id?: number; title: string; body: string; date: string; createdAt: string }
export type Goal = { id?: number; title: string; details: string; progress: number; deadline?: string; createdAt: string }

class AVDatabase extends Dexie {
  habits!: Table<Habit, number>
  habitLogs!: Table<HabitLog, number>
  waterLogs!: Table<WaterLog, number>
  journal!: Table<JournalEntry, number>
  goals!: Table<Goal, number>
  constructor() {
    super('AVLifeOS')
    this.version(1).stores({
      habits: '++id, title, archived',
      habitLogs: '++id, habitId, date, [habitId+date]',
      waterLogs: '++id, date, createdAt',
      journal: '++id, date, createdAt',
      goals: '++id, title, deadline'
    })
  }
}
export const db = new AVDatabase()

export const todayKey = () => {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}
