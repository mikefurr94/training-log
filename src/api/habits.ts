import { apiFetch } from './client'
import type { HabitDefinition } from '../store/habitTypes'

async function request<T>(url: string, body?: unknown): Promise<T> {
  const res = await apiFetch(url, body === undefined ? undefined : {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    const data = await res.json().catch(() => null)
    throw new Error(data?.error ?? 'Habit sync failed')
  }
  return res.json()
}

export const loadHabitDays = () => request<Record<string, string[]>>('/api/habits')
export const saveHabitDay = (date: string, habitIds: string[]) =>
  request('/api/habits', { date, habit_ids: habitIds })
export const loadHabitDefinitions = () => request<HabitDefinition[]>('/api/habits?resource=definitions')
export const saveHabitDefinitions = (habits: HabitDefinition[]) =>
  request('/api/habits?resource=definitions', { habits })
