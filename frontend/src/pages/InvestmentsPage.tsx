import { useState } from 'react'
import { Plus, TrendingUp, TrendingDown, IndianRupee, PieChart as PieIcon, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { SummaryCard } from '@/components/shared/SummaryCard'
import { PageHeader } from '@/components/layout/PageHeader'
import { useHoldings, useCreateHolding, useDeleteHolding, usePortfolioSummary, usePortfolioAllocation, usePortfolioPerformance } from '@/hooks/useInvestments'
import { formatCurrency, cn } from '@/lib/utils'
import { INVESTMENT_TYPES, CATEGORY_LABELS, CHART_COLORS } from '@/lib/constants'
import type { HoldingCreate } from '@/types'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid } from 'recharts'

export function InvestmentsPage() {
  const [dialogOpen, setDialogOpen] = useState(false)
  const { data: holdings } = useHoldings()
  const { data: summary } = usePortfolioSummary()
  const { data: allocation } = usePortfolioAllocation()
  const { data: performance } = usePortfolioPerformance()
  const createHolding = useCreateHolding()
  const deleteHolding = useDeleteHolding()

  const [form, setForm] = useState<HoldingCreate>({
    name: '', type: 'stock', quantity: 0, buy_price: 0, current_price: 0,
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    createHolding.mutate(form, {
      onSuccess: () => {
        toast.success('Holding added')
        setDialogOpen(false)
        setForm({ name: '', type: 'stock', quantity: 0, buy_price: 0, current_price: 0 })
      },
    })
  }

  const perfData = performance?.map((p) => ({
    date: new Date(p.date).toLocaleDateString('en-IN', { month: 'short', year: '2-digit' }),
    value: p.total_value,
    cost: p.total_cost_basis,
  })) ?? []

  return (
    <div>
      <PageHeader title="Investments" description="Track your portfolio performance">
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild><Button><Plus className="h-4 w-4 mr-2" />Add Holding</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Add Holding</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required placeholder="e.g., Reliance Industries" /></div>
                <div><Label>Ticker</Label><Input value={form.ticker ?? ''} onChange={(e) => setForm({ ...form, ticker: e.target.value })} placeholder="e.g., RELIANCE" /></div>
              </div>
              <div>
                <Label>Type</Label>
                <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{INVESTMENT_TYPES.map((t) => <SelectItem key={t} value={t}>{CATEGORY_LABELS[t] || t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div><Label>Quantity</Label><Input type="number" step="0.001" min="0.001" value={form.quantity || ''} onChange={(e) => setForm({ ...form, quantity: parseFloat(e.target.value) || 0 })} /></div>
                <div><Label>Buy Price</Label><Input type="number" step="0.01" min="0.01" value={form.buy_price || ''} onChange={(e) => setForm({ ...form, buy_price: parseFloat(e.target.value) || 0 })} /></div>
                <div><Label>Current Price</Label><Input type="number" step="0.01" min="0.01" value={form.current_price || ''} onChange={(e) => setForm({ ...form, current_price: parseFloat(e.target.value) || 0 })} /></div>
              </div>
              <Button type="submit" className="w-full" disabled={createHolding.isPending}>Add Holding</Button>
            </form>
          </DialogContent>
        </Dialog>
      </PageHeader>

      {/* Summary */}
      <div className="grid gap-4 md:grid-cols-4 mb-6">
        <SummaryCard title="Portfolio Value" value={formatCurrency(summary?.total_current_value ?? 0)} icon={IndianRupee} />
        <SummaryCard title="Total Invested" value={formatCurrency(summary?.total_invested ?? 0)} icon={PieIcon} />
        <SummaryCard
          title="Total Gain/Loss"
          value={formatCurrency(summary?.total_gain_loss ?? 0)}
          icon={summary?.total_gain_loss && summary.total_gain_loss >= 0 ? TrendingUp : TrendingDown}
          trend={summary?.total_gain_loss_percentage ? { value: summary.total_gain_loss_percentage, positive: summary.total_gain_loss_percentage >= 0 } : undefined}
        />
        <SummaryCard title="Holdings" value={String(summary?.holdings_count ?? 0)} icon={PieIcon} description="active positions" />
      </div>

      <div className="grid gap-6 md:grid-cols-2 mb-6">
        {/* Allocation Pie */}
        <Card>
          <CardHeader><CardTitle className="text-base">Portfolio Allocation</CardTitle></CardHeader>
          <CardContent>
            {allocation && allocation.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie data={allocation.map((a) => ({ name: CATEGORY_LABELS[a.type] || a.type, value: a.total_value }))} cx="50%" cy="50%" outerRadius={80} innerRadius={40} dataKey="value" label={({ name, percent }: { name: string; percent: number }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                    {allocation.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(0 0% 10%)', border: '1px solid hsl(0 0% 20%)', borderRadius: '8px' }} formatter={(v: number) => formatCurrency(v)} />
                </PieChart>
              </ResponsiveContainer>
            ) : <p className="text-muted-foreground text-sm">No holdings yet</p>}
          </CardContent>
        </Card>

        {/* Performance Chart */}
        <Card>
          <CardHeader><CardTitle className="text-base">Portfolio Performance</CardTitle></CardHeader>
          <CardContent>
            {perfData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={perfData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(0 0% 20%)" />
                  <XAxis dataKey="date" stroke="hsl(0 0% 45%)" fontSize={12} />
                  <YAxis stroke="hsl(0 0% 45%)" fontSize={12} tickFormatter={(v: number) => `₹${(v / 1000).toFixed(0)}k`} />
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(0 0% 10%)', border: '1px solid hsl(0 0% 20%)', borderRadius: '8px' }} formatter={(v: number) => formatCurrency(v)} />
                  <Line type="monotone" dataKey="value" stroke="hsl(142, 71%, 45%)" strokeWidth={2} dot={false} name="Value" />
                  <Line type="monotone" dataKey="cost" stroke="hsl(0 0% 45%)" strokeWidth={1} strokeDasharray="5 5" dot={false} name="Cost Basis" />
                </LineChart>
              </ResponsiveContainer>
            ) : <p className="text-muted-foreground text-sm">No performance data</p>}
          </CardContent>
        </Card>
      </div>

      {/* Holdings Table */}
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Type</TableHead>
              <TableHead className="text-right">Qty</TableHead>
              <TableHead className="text-right">Buy Price</TableHead>
              <TableHead className="text-right">Current</TableHead>
              <TableHead className="text-right">Value</TableHead>
              <TableHead className="text-right">Gain/Loss</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {holdings?.map((h) => (
              <TableRow key={h.id}>
                <TableCell>
                  <div className="font-medium">{h.name}</div>
                  {h.ticker && <div className="text-xs text-muted-foreground">{h.ticker}</div>}
                </TableCell>
                <TableCell><Badge variant="secondary">{CATEGORY_LABELS[h.type] || h.type}</Badge></TableCell>
                <TableCell className="text-right">{h.quantity}</TableCell>
                <TableCell className="text-right">{formatCurrency(h.buy_price)}</TableCell>
                <TableCell className="text-right">{formatCurrency(h.current_price)}</TableCell>
                <TableCell className="text-right font-medium">{formatCurrency(h.current_value)}</TableCell>
                <TableCell className={cn("text-right font-medium", h.gain_loss >= 0 ? 'text-green-500' : 'text-red-500')}>
                  {h.gain_loss >= 0 ? '+' : ''}{formatCurrency(h.gain_loss)} ({h.gain_loss_percentage >= 0 ? '+' : ''}{h.gain_loss_percentage.toFixed(1)}%)
                </TableCell>
                <TableCell>
                  <Button variant="ghost" size="icon" onClick={() => deleteHolding.mutate(h.id, { onSuccess: () => toast.success('Deleted') })}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  )
}
