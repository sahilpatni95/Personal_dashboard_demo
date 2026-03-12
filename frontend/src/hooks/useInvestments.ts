import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { Holding, HoldingCreate, PortfolioSummary, AllocationItem, PortfolioSnapshot } from '@/types'

export function useHoldings() {
  return useQuery({
    queryKey: ['investments', 'holdings'],
    queryFn: () => api.get<Holding[]>('/investments/holdings'),
  })
}

export function useCreateHolding() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: HoldingCreate) => api.post<Holding>('/investments/holdings', data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['investments'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useUpdateHolding() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<HoldingCreate> }) =>
      api.put<Holding>(`/investments/holdings/${id}`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['investments'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useDeleteHolding() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.delete(`/investments/holdings/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['investments'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function usePortfolioSummary() {
  return useQuery({
    queryKey: ['investments', 'summary'],
    queryFn: () => api.get<PortfolioSummary>('/investments/portfolio/summary'),
  })
}

export function usePortfolioAllocation() {
  return useQuery({
    queryKey: ['investments', 'allocation'],
    queryFn: () => api.get<AllocationItem[]>('/investments/portfolio/allocation'),
  })
}

export function usePortfolioPerformance() {
  return useQuery({
    queryKey: ['investments', 'performance'],
    queryFn: () => api.get<PortfolioSnapshot[]>('/investments/portfolio/performance'),
  })
}
