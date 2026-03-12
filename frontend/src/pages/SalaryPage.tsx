import { useState } from 'react'
import { Plus, IndianRupee, TrendingUp, Calculator, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { SummaryCard } from '@/components/shared/SummaryCard'
import { PageHeader } from '@/components/layout/PageHeader'
import { useSalaries, useAnnualSummary, useCreateSalary, useDeleteSalary } from '@/hooks/useSalaries'
import { formatCurrency } from '@/lib/utils'
import type { SalaryRecordCreate } from '@/types'
import { Bar, BarChart, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

const now = new Date()
const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function SalaryPage() {
  const [year, setYear] = useState(now.getFullYear())
  const [dialogOpen, setDialogOpen] = useState(false)
  const { data: salaries, isLoading } = useSalaries(year)
  const { data: annualSummary } = useAnnualSummary(year)
  const createSalary = useCreateSalary()
  const deleteSalary = useDeleteSalary()

  const [form, setForm] = useState<SalaryRecordCreate>({
    month: now.getMonth() + 1, year: now.getFullYear(), gross_amount: 0,
    basic_salary: 0, hra: 0, special_allowance: 0,
    pf_employee: 0, professional_tax: 0, tds: 0, other_deductions: 0, net_amount: 0,
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    createSalary.mutate(form, {
      onSuccess: () => { toast.success('Salary record added'); setDialogOpen(false) },
    })
  }

  // Chart data — stacked bar showing Net + deductions breakdown
  const chartData = salaries?.filter((s) => !s.is_bonus).map((s) => ({
    name: monthNames[s.month - 1],
    net: s.net_amount,
    pf: s.pf_employee,
    tds: s.tds,
    other: s.professional_tax + s.other_deductions,
  })) ?? []

  return (
    <div>
      <PageHeader title="Salary Tracker" description="Track your earnings and deductions">
        <Select value={String(year)} onValueChange={(v) => setYear(Number(v))}>
          <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
          <SelectContent>
            {[now.getFullYear(), now.getFullYear() - 1, now.getFullYear() - 2].map((y) => (
              <SelectItem key={y} value={String(y)}>{y}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild><Button><Plus className="h-4 w-4 mr-2" />Add Record</Button></DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>Add Salary Record</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Month</Label>
                  <Select value={String(form.month)} onValueChange={(v) => setForm({ ...form, month: Number(v) })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{monthNames.map((m, i) => <SelectItem key={i} value={String(i + 1)}>{m}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div><Label>Year</Label><Input type="number" value={form.year} onChange={(e) => setForm({ ...form, year: Number(e.target.value) })} /></div>
              </div>

              <p className="text-xs text-muted-foreground font-medium pt-1">Earnings</p>
              <div className="grid grid-cols-3 gap-3">
                <div><Label>Basic (₹)</Label><Input type="number" step="1" value={form.basic_salary || ''} onChange={(e) => setForm({ ...form, basic_salary: parseFloat(e.target.value) || 0 })} /></div>
                <div><Label>HRA (₹)</Label><Input type="number" step="1" value={form.hra || ''} onChange={(e) => setForm({ ...form, hra: parseFloat(e.target.value) || 0 })} /></div>
                <div><Label>Special Allow. (₹)</Label><Input type="number" step="1" value={form.special_allowance || ''} onChange={(e) => setForm({ ...form, special_allowance: parseFloat(e.target.value) || 0 })} /></div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div><Label>Gross (₹)</Label><Input type="number" step="0.01" value={form.gross_amount || ''} onChange={(e) => setForm({ ...form, gross_amount: parseFloat(e.target.value) || 0 })} /></div>
                <div><Label>Net / Take-home (₹)</Label><Input type="number" step="0.01" value={form.net_amount || ''} onChange={(e) => setForm({ ...form, net_amount: parseFloat(e.target.value) || 0 })} /></div>
              </div>

              <p className="text-xs text-muted-foreground font-medium pt-1">Deductions</p>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>PF (Employee)</Label><Input type="number" step="1" value={form.pf_employee || ''} onChange={(e) => setForm({ ...form, pf_employee: parseFloat(e.target.value) || 0 })} /></div>
                <div><Label>TDS / Income Tax</Label><Input type="number" step="1" value={form.tds || ''} onChange={(e) => setForm({ ...form, tds: parseFloat(e.target.value) || 0 })} /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Professional Tax</Label><Input type="number" step="1" value={form.professional_tax || ''} onChange={(e) => setForm({ ...form, professional_tax: parseFloat(e.target.value) || 0 })} /></div>
                <div><Label>Other Deductions</Label><Input type="number" step="1" value={form.other_deductions || ''} onChange={(e) => setForm({ ...form, other_deductions: parseFloat(e.target.value) || 0 })} /></div>
              </div>

              <Button type="submit" className="w-full" disabled={createSalary.isPending}>Add Record</Button>
            </form>
          </DialogContent>
        </Dialog>
      </PageHeader>

      {/* Summary */}
      <div className="grid gap-4 md:grid-cols-4 mb-6">
        <SummaryCard title="Annual Gross" value={formatCurrency(annualSummary?.total_gross ?? 0)} icon={IndianRupee} />
        <SummaryCard title="Annual Net" value={formatCurrency(annualSummary?.total_net ?? 0)} icon={TrendingUp} />
        <SummaryCard title="Total Deductions" value={formatCurrency(annualSummary?.total_deductions ?? 0)} icon={Calculator} />
        <SummaryCard title="Avg Monthly Net" value={formatCurrency(annualSummary?.average_monthly_net ?? 0)} icon={IndianRupee} />
      </div>

      {/* Chart */}
      {chartData.length > 0 && (
        <Card className="mb-6">
          <CardHeader><CardTitle className="text-base">Salary Breakdown</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(0 0% 20%)" />
                <XAxis dataKey="name" stroke="hsl(0 0% 45%)" fontSize={12} />
                <YAxis stroke="hsl(0 0% 45%)" fontSize={12} tickFormatter={(v: number) => `₹${(v / 1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ backgroundColor: 'hsl(0 0% 10%)', border: '1px solid hsl(0 0% 20%)', borderRadius: '8px' }} formatter={(v: number) => formatCurrency(v)} />
                <Legend />
                <Bar dataKey="net" stackId="a" fill="hsl(142, 71%, 45%)" name="Net Pay" />
                <Bar dataKey="tds" stackId="a" fill="hsl(0, 84%, 60%)" name="TDS / Tax" />
                <Bar dataKey="pf" stackId="a" fill="hsl(217, 91%, 60%)" name="PF" />
                <Bar dataKey="other" stackId="a" fill="hsl(45, 93%, 47%)" name="Prof. Tax & Other" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Table */}
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Period</TableHead>
              <TableHead className="text-right">Gross</TableHead>
              <TableHead className="text-right">Basic</TableHead>
              <TableHead className="text-right">HRA</TableHead>
              <TableHead className="text-right">PF</TableHead>
              <TableHead className="text-right">TDS</TableHead>
              <TableHead className="text-right">Net</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {salaries?.map((s) => (
              <TableRow key={s.id}>
                <TableCell className="font-medium">
                  {monthNames[s.month - 1]} {s.year}
                  {s.is_bonus && <Badge variant="secondary" className="ml-2">Bonus</Badge>}
                </TableCell>
                <TableCell className="text-right">{formatCurrency(s.gross_amount)}</TableCell>
                <TableCell className="text-right text-muted-foreground">{formatCurrency(s.basic_salary)}</TableCell>
                <TableCell className="text-right text-muted-foreground">{formatCurrency(s.hra)}</TableCell>
                <TableCell className="text-right text-blue-400">{formatCurrency(s.pf_employee)}</TableCell>
                <TableCell className="text-right text-red-400">{formatCurrency(s.tds)}</TableCell>
                <TableCell className="text-right font-bold text-green-500">{formatCurrency(s.net_amount)}</TableCell>
                <TableCell>
                  <Button variant="ghost" size="icon" onClick={() => deleteSalary.mutate(s.id, { onSuccess: () => toast.success('Deleted') })}>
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
