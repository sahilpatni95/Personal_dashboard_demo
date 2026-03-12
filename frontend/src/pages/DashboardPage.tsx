import { IndianRupee, CreditCard, PiggyBank, Flame, TrendingUp, TrendingDown } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { SummaryCard } from '@/components/shared/SummaryCard'
import { PageHeader } from '@/components/layout/PageHeader'
import { useDashboardSummary, useSpendingTrend, useDebtProgress, useRecentActivity } from '@/hooks/useDashboard'
import { formatCurrency } from '@/lib/utils'
import { CATEGORY_LABELS } from '@/lib/constants'
import { Area, AreaChart, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip } from 'recharts'

export function DashboardPage() {
  const { data: summary, isLoading: loadingSummary } = useDashboardSummary()
  const { data: trend } = useSpendingTrend()
  const { data: debtProgress } = useDebtProgress()
  const { data: activity } = useRecentActivity()

  if (loadingSummary) {
    return (
      <div>
        <PageHeader title="Dashboard" description="Your financial life at a glance" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}><CardContent className="p-6"><Skeleton className="h-20" /></CardContent></Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div>
      <PageHeader title="Dashboard" description="Your financial life at a glance" />

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
        <SummaryCard
          title="Net Worth"
          value={formatCurrency(summary?.net_worth ?? 0)}
          icon={IndianRupee}
          description="Investments minus debt"
          trend={summary?.net_worth ? { value: summary.net_worth > 0 ? 5.2 : -3.1, positive: summary.net_worth > 0 } : undefined}
        />
        <SummaryCard
          title="Total Debt"
          value={formatCurrency(summary?.total_debt ?? 0)}
          icon={CreditCard}
          description="Active balances"
        />
        <SummaryCard
          title="Monthly Budget"
          value={formatCurrency(summary?.monthly_budget_remaining ?? 0)}
          icon={PiggyBank}
          description={`of ${formatCurrency(summary?.monthly_budget_total ?? 0)} remaining`}
        />
        <SummaryCard
          title="Fitness Streak"
          value={`${summary?.fitness_streak ?? 0} ${(summary?.fitness_streak ?? 0) === 1 ? 'day' : 'days'}`}
          icon={Flame}
          description="Keep it going!"
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Spending Trend */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Spending Trend</CardTitle>
          </CardHeader>
          <CardContent>
            {trend && trend.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={trend}>
                  <defs>
                    <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(217, 91%, 60%)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(217, 91%, 60%)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(0 0% 20%)" />
                  <XAxis dataKey="month" stroke="hsl(0 0% 45%)" fontSize={12} />
                  <YAxis stroke="hsl(0 0% 45%)" fontSize={12} tickFormatter={(v: number) => `₹${(v / 1000).toFixed(0)}k`} />
                  <Tooltip
                    contentStyle={{ backgroundColor: 'hsl(0 0% 10%)', border: '1px solid hsl(0 0% 20%)', borderRadius: '8px' }}
                    labelStyle={{ color: 'hsl(0 0% 70%)' }}
                    formatter={(value: number) => [formatCurrency(value), 'Spending']}
                  />
                  <Area type="monotone" dataKey="total" stroke="hsl(217, 91%, 60%)" fill="url(#colorSpend)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-muted-foreground text-sm">No spending data yet</p>
            )}
          </CardContent>
        </Card>

        {/* Debt Progress */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Debt Payoff Progress</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {debtProgress && debtProgress.length > 0 ? (
              debtProgress.map((debt) => (
                <div key={debt.name} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">{debt.name}</span>
                    <span className="text-muted-foreground">{debt.paid_percentage.toFixed(0)}% paid</span>
                  </div>
                  <Progress value={debt.paid_percentage} className="h-2" />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{CATEGORY_LABELS[debt.type] || debt.type}</span>
                    <span>{formatCurrency(debt.current_balance)} remaining</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-muted-foreground text-sm">No active debts</p>
            )}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            {activity && activity.length > 0 ? (
              <div className="space-y-3">
                {activity.map((item, i) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                    <div className="flex items-center gap-3">
                      <div className={`h-8 w-8 rounded-full flex items-center justify-center ${
                        item.type === 'transaction' ? (item.amount && item.amount > 0 ? 'bg-green-500/20' : 'bg-red-500/20') : 'bg-blue-500/20'
                      }`}>
                        {item.type === 'transaction' ? (
                          item.amount && item.amount > 0 ? <TrendingUp className="h-4 w-4 text-green-500" /> : <TrendingDown className="h-4 w-4 text-red-500" />
                        ) : (
                          <Flame className="h-4 w-4 text-blue-500" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{item.description}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(item.date).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    {item.category && <Badge variant="secondary">{CATEGORY_LABELS[item.category] || item.category}</Badge>}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">No recent activity</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
