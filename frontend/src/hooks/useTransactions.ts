import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { Transaction, TransactionCreate, TransactionListResponse, MonthlySummary, CategorySpending } from '@/types'

export function useTransactions(params?: { type?: string; category?: string; skip?: number; limit?: number }) {
  const sp = new URLSearchParams()
  if (params?.type) sp.set('type', params.type)
  if (params?.category) sp.set('category', params.category)
  if (params?.skip !== undefined) sp.set('skip', String(params.skip))
  if (params?.limit !== undefined) sp.set('limit', String(params.limit))
  const qs = sp.toString()
  return useQuery({
    queryKey: ['transactions', params],
    queryFn: () => api.get<TransactionListResponse>(`/transactions${qs ? `?${qs}` : ''}`),
  })
}

export function useCreateTransaction() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: TransactionCreate) => api.post<Transaction>('/transactions', data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['transactions'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      qc.invalidateQueries({ queryKey: ['budgets'] })
    },
  })
}

export function useUpdateTransaction() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<TransactionCreate> }) =>
      api.put<Transaction>(`/transactions/${id}`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['transactions'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      qc.invalidateQueries({ queryKey: ['budgets'] })
    },
  })
}

export function useDeleteTransaction() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.delete(`/transactions/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['transactions'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      qc.invalidateQueries({ queryKey: ['budgets'] })
    },
  })
}

export function useMonthlyStats(year: number) {
  return useQuery({
    queryKey: ['transactions', 'monthly', year],
    queryFn: () => api.get<MonthlySummary[]>(`/transactions/stats/monthly?year=${year}`),
  })
}

export function useCategorySpending(month: number, year: number) {
  return useQuery({
    queryKey: ['transactions', 'category', month, year],
    queryFn: () => api.get<CategorySpending[]>(`/transactions/stats/by-category?month=${month}&year=${year}`),
  })
}
