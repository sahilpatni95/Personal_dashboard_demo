import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { DashboardSummary, RecentActivity, SpendingTrendItem, DebtProgressItem, InvestmentGrowthItem } from '@/types'

export function useDashboardSummary() {
  return useQuery({
    queryKey: ['dashboard', 'summary'],
    queryFn: () => api.get<DashboardSummary>('/dashboard/summary'),
  })
}

export function useRecentActivity() {
  return useQuery({
    queryKey: ['dashboard', 'recent-activity'],
    queryFn: () => api.get<RecentActivity[]>('/dashboard/recent-activity'),
  })
}

export function useSpendingTrend() {
  return useQuery({
    queryKey: ['dashboard', 'spending-trend'],
    queryFn: () => api.get<SpendingTrendItem[]>('/dashboard/spending-trend'),
  })
}

export function useDebtProgress() {
  return useQuery({
    queryKey: ['dashboard', 'debt-progress'],
    queryFn: () => api.get<DebtProgressItem[]>('/dashboard/debt-progress'),
  })
}

export function useInvestmentGrowth() {
  return useQuery({
    queryKey: ['dashboard', 'investment-growth'],
    queryFn: () => api.get<InvestmentGrowthItem[]>('/dashboard/investment-growth'),
  })
}
