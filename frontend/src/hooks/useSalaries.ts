import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { SalaryRecord, SalaryRecordCreate, AnnualSummary } from '@/types'

export function useSalaries(year?: number) {
  return useQuery({
    queryKey: ['salaries', year],
    queryFn: () => api.get<SalaryRecord[]>(year ? `/salaries?year=${year}` : '/salaries'),
  })
}

export function useAnnualSummary(year: number) {
  return useQuery({
    queryKey: ['salaries', 'annual', year],
    queryFn: () => api.get<AnnualSummary>(`/salaries/annual-summary?year=${year}`),
  })
}

export function useYearOverYear() {
  return useQuery({
    queryKey: ['salaries', 'yoy'],
    queryFn: () => api.get<AnnualSummary[]>('/salaries/year-over-year'),
  })
}

export function useCreateSalary() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: SalaryRecordCreate) => api.post<SalaryRecord>('/salaries', data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['salaries'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useUpdateSalary() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<SalaryRecordCreate> }) =>
      api.put<SalaryRecord>(`/salaries/${id}`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['salaries'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useDeleteSalary() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.delete(`/salaries/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['salaries'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}
