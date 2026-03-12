import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { DebtAccount, DebtAccountCreate, DebtOverview, DebtPayment, DebtPaymentCreate } from '@/types'

export function useDebts() {
  return useQuery({
    queryKey: ['debts'],
    queryFn: () => api.get<DebtAccount[]>('/debts'),
  })
}

export function useDebtOverview() {
  return useQuery({
    queryKey: ['debts', 'overview'],
    queryFn: () => api.get<DebtOverview>('/debts/overview'),
  })
}

export function useCreateDebt() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: DebtAccountCreate) => api.post<DebtAccount>('/debts', data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['debts'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useUpdateDebt() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<DebtAccountCreate> }) =>
      api.put<DebtAccount>(`/debts/${id}`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['debts'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useDeleteDebt() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.delete(`/debts/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['debts'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useDebtPayments(debtId: string) {
  return useQuery({
    queryKey: ['debts', debtId, 'payments'],
    queryFn: () => api.get<DebtPayment[]>(`/debts/${debtId}/payments`),
    enabled: !!debtId,
  })
}

export function useCreatePayment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ debtId, data }: { debtId: string; data: DebtPaymentCreate }) =>
      api.post<DebtPayment>(`/debts/${debtId}/payments`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['debts'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}
