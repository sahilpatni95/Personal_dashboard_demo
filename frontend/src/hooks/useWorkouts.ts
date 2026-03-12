import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { Workout, WorkoutCreate, WorkoutListResponse, WorkoutStreak } from '@/types'

export function useWorkouts(params?: { exercise_type?: string; skip?: number; limit?: number }) {
  const sp = new URLSearchParams()
  if (params?.exercise_type) sp.set('exercise_type', params.exercise_type)
  if (params?.skip !== undefined) sp.set('skip', String(params.skip))
  if (params?.limit !== undefined) sp.set('limit', String(params.limit))
  const qs = sp.toString()
  return useQuery({
    queryKey: ['workouts', params],
    queryFn: () => api.get<WorkoutListResponse>(`/workouts${qs ? `?${qs}` : ''}`),
  })
}

export function useWorkoutStreak() {
  return useQuery({
    queryKey: ['workouts', 'streak'],
    queryFn: () => api.get<WorkoutStreak>('/workouts/streak'),
  })
}

export function useMonthlyWorkoutStats(month: number, year: number) {
  return useQuery({
    queryKey: ['workouts', 'monthly', month, year],
    queryFn: () => api.get<Record<string, unknown>>(`/workouts/stats/monthly?month=${month}&year=${year}`),
  })
}

export function useCreateWorkout() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: WorkoutCreate) => api.post<Workout>('/workouts', data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['workouts'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useUpdateWorkout() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<WorkoutCreate> }) =>
      api.put<Workout>(`/workouts/${id}`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['workouts'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useDeleteWorkout() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.delete(`/workouts/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['workouts'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}
