import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { Goal, GoalCreate } from '@/types'

export function useGoals(category?: string, status?: string) {
  const sp = new URLSearchParams()
  if (category) sp.set('category', category)
  if (status) sp.set('status', status)
  const qs = sp.toString()
  return useQuery({
    queryKey: ['goals', category, status],
    queryFn: () => api.get<Goal[]>(`/goals${qs ? `?${qs}` : ''}`),
  })
}

export function useCreateGoal() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: GoalCreate) => api.post<Goal>('/goals', data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['goals'] }) },
  })
}

export function useUpdateGoal() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<GoalCreate & { status: string }> }) =>
      api.put<Goal>(`/goals/${id}`, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['goals'] }) },
  })
}

export function useDeleteGoal() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.delete(`/goals/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['goals'] }) },
  })
}

export function useUpdateGoalProgress() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, current_value }: { id: string; current_value: number }) =>
      api.patch<Goal>(`/goals/${id}/progress`, { current_value }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['goals'] }) },
  })
}
