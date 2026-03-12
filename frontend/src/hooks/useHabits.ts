import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { Habit, HabitCreate, HabitWithStatus, HabitLog } from '@/types'

export function useHabits() {
  return useQuery({
    queryKey: ['habits'],
    queryFn: () => api.get<Habit[]>('/habits'),
  })
}

export function useTodayHabits() {
  return useQuery({
    queryKey: ['habits', 'today'],
    queryFn: () => api.get<HabitWithStatus[]>('/habits/today'),
  })
}

export function useCreateHabit() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: HabitCreate) => api.post<Habit>('/habits', data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['habits'] })
    },
  })
}

export function useUpdateHabit() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<HabitCreate & { is_active: boolean }> }) =>
      api.put<Habit>(`/habits/${id}`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['habits'] })
    },
  })
}

export function useDeleteHabit() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.delete(`/habits/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['habits'] })
    },
  })
}

export function useToggleHabitLog() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ habitId, date }: { habitId: string; date?: string }) =>
      api.post<HabitLog>(`/habits/${habitId}/log`, date ? { date } : {}),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['habits'] })
    },
  })
}

export function useHabitLogs(habitId: string, startDate?: string, endDate?: string) {
  const sp = new URLSearchParams()
  if (startDate) sp.set('start_date', startDate)
  if (endDate) sp.set('end_date', endDate)
  const qs = sp.toString()
  return useQuery({
    queryKey: ['habits', habitId, 'logs', startDate, endDate],
    queryFn: () => api.get<HabitLog[]>(`/habits/${habitId}/logs${qs ? `?${qs}` : ''}`),
    enabled: !!habitId,
  })
}
