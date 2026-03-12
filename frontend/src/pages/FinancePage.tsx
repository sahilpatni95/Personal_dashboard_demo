import { useState } from 'react'
import { Plus, Trash2, Pencil } from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { PageHeader } from '@/components/layout/PageHeader'
import { useTransactions, useCreateTransaction, useDeleteTransaction, useMonthlyStats, useCategorySpending } from '@/hooks/useTransactions'
import { useBudgetStatus, useCreateBudget } from '@/hooks/useBudgets'
import { formatCurrency, formatDate, cn } from '@/lib/utils'
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, CATEGORY_LABELS, CHART_COLORS } from '@/lib/constants'
import type { TransactionCreate, BudgetCreate } from '@/types'
import { Bar, BarChart, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'

const now = new Date()

export function FinancePage() {
  const [tab, setTab] = useState('transactions')
  const [txDialogOpen, setTxDialogOpen] = useState(false)
  const [budgetDialogOpen, setBudgetDialogOpen] = useState(false)
  const [typeFilter, setTypeFilter] = useState<string>('')

  const { data: txData, isLoading } = useTransactions(typeFilter && typeFilter !== 'all' ? { type: typeFilter } : undefined)
  const createTx = useCreateTransaction()
  const deleteTx = useDeleteTransaction()
  const { data: budgetStatus } = useBudgetStatus(now.getMonth() + 1, now.getFullYear())
  const { data: monthlyStats } = useMonthlyStats(now.getFullYear())
  const { data: catSpending } = useCategorySpending(now.getMonth() + 1, now.getFullYear())
  const createBudget = useCreateBudget()

  // Transaction form
  const [txForm, setTxForm] = useState<TransactionCreate>({
    type: 'expense', category: 'food', amount: 0, description: '', date: new Date().toISOString().split('T')[0],
  })

  function handleCreateTx(e: React.FormEvent) {
    e.preventDefault()
    createTx.mutate(txForm, {
      onSuccess: () => { toast.success('Transaction added'); setTxDialogOpen(false); setTxForm({ type: 'expense', category: 'food', amount: 0, description: '', date: new Date().toISOString().split('T')[0] }) },
    })
  }

  // Budget form
  const [budgetForm, setBudgetForm] = useState<BudgetCreate>({
    category: 'food', month: now.getMonth() + 1, year: now.getFullYear(), limit_amount: 0,
  })

  function handleCreateBudget(e: React.FormEvent) {
    e.preventDefault()
    createBudget.mutate(budgetForm, {
      onSuccess: () => { toast.success('Budget saved'); setBudgetDialogOpen(false) },
    })
  }

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const barData = monthlyStats?.map((s) => ({ name: monthNames[s.month - 1], income: s.total_income, expenses: s.total_expenses })) ?? []

  return (
    <div>
      <PageHeader title="Finance" description="Track income, expenses, and budgets" />

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
          <TabsTrigger value="budgets">Budgets</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        {/* TRANSACTIONS TAB */}
        <TabsContent value="transactions" className="mt-4">
          <div className="flex items-center justify-between mb-4">
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-40"><SelectValue placeholder="All types" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All types</SelectItem>
                <SelectItem value="income">Income</SelectItem>
                <SelectItem value="expense">Expense</SelectItem>
              </SelectContent>
            </Select>

            <Dialog open={txDialogOpen} onOpenChange={setTxDialogOpen}>
              <DialogTrigger asChild><Button><Plus className="h-4 w-4 mr-2" />Add Transaction</Button></DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Add Transaction</DialogTitle></DialogHeader>
                <form onSubmit={handleCreateTx} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Type</Label>
                      <Select value={txForm.type} onValueChange={(v) => setTxForm({ ...txForm, type: v, category: v === 'income' ? 'salary' : 'food' })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="income">Income</SelectItem>
                          <SelectItem value="expense">Expense</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Category</Label>
                      <Select value={txForm.category} onValueChange={(v) => setTxForm({ ...txForm, category: v })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {(txForm.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map((c) => (
                            <SelectItem key={c} value={c}>{CATEGORY_LABELS[c] || c}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div>
                    <Label>Amount (₹)</Label>
                    <Input type="number" step="0.01" min="0.01" value={txForm.amount || ''} onChange={(e) => setTxForm({ ...txForm, amount: parseFloat(e.target.value) || 0 })} />
                  </div>
                  <div>
                    <Label>Description</Label>
                    <Input value={txForm.description} onChange={(e) => setTxForm({ ...txForm, description: e.target.value })} required />
                  </div>
                  <div>
                    <Label>Date</Label>
                    <Input type="date" value={txForm.date} onChange={(e) => setTxForm({ ...txForm, date: e.target.value })} />
                  </div>
                  <Button type="submit" className="w-full" disabled={createTx.isPending}>
                    {createTx.isPending ? 'Adding...' : 'Add Transaction'}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {isLoading ? (
            <div className="space-y-2">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : (
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {txData?.items.map((tx) => (
                    <TableRow key={tx.id}>
                      <TableCell className="text-muted-foreground">{formatDate(tx.date)}</TableCell>
                      <TableCell className="font-medium">{tx.description}</TableCell>
                      <TableCell><Badge variant="secondary">{CATEGORY_LABELS[tx.category] || tx.category}</Badge></TableCell>
                      <TableCell>
                        <Badge variant={tx.type === 'income' ? 'default' : 'destructive'}>{tx.type}</Badge>
                      </TableCell>
                      <TableCell className={cn("text-right font-medium", tx.type === 'income' ? 'text-green-500' : 'text-red-500')}>
                        {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                      </TableCell>
                      <TableCell>
                        <Button variant="ghost" size="icon" onClick={() => deleteTx.mutate(tx.id, { onSuccess: () => toast.success('Deleted') })}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          )}
        </TabsContent>

        {/* BUDGETS TAB */}
        <TabsContent value="budgets" className="mt-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">{monthNames[now.getMonth()]} {now.getFullYear()} Budgets</h3>
            <Dialog open={budgetDialogOpen} onOpenChange={setBudgetDialogOpen}>
              <DialogTrigger asChild><Button><Plus className="h-4 w-4 mr-2" />Set Budget</Button></DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Set Budget</DialogTitle></DialogHeader>
                <form onSubmit={handleCreateBudget} className="space-y-4">
                  <div>
                    <Label>Category</Label>
                    <Select value={budgetForm.category} onValueChange={(v) => setBudgetForm({ ...budgetForm, category: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {EXPENSE_CATEGORIES.map((c) => (
                          <SelectItem key={c} value={c}>{CATEGORY_LABELS[c] || c}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Monthly Limit (₹)</Label>
                    <Input type="number" step="1" min="1" value={budgetForm.limit_amount || ''} onChange={(e) => setBudgetForm({ ...budgetForm, limit_amount: parseFloat(e.target.value) || 0 })} />
                  </div>
                  <Button type="submit" className="w-full" disabled={createBudget.isPending}>Save Budget</Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {budgetStatus?.map((bs) => {
              const pct = Math.min(bs.percentage_used, 100)
              const color = pct > 90 ? 'text-red-500' : pct > 70 ? 'text-yellow-500' : 'text-green-500'
              return (
                <Card key={bs.category}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">{CATEGORY_LABELS[bs.category] || bs.category}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex justify-between text-sm mb-2">
                      <span className={color}>{formatCurrency(bs.spent)} spent</span>
                      <span className="text-muted-foreground">of {formatCurrency(bs.budgeted)}</span>
                    </div>
                    <Progress value={pct} className="h-2" />
                    <p className="text-xs text-muted-foreground mt-2">{formatCurrency(bs.remaining)} remaining</p>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </TabsContent>

        {/* ANALYTICS TAB */}
        <TabsContent value="analytics" className="mt-4">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader><CardTitle className="text-base">Income vs Expenses</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={barData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(0 0% 20%)" />
                    <XAxis dataKey="name" stroke="hsl(0 0% 45%)" fontSize={12} />
                    <YAxis stroke="hsl(0 0% 45%)" fontSize={12} tickFormatter={(v: number) => `₹${(v / 1000).toFixed(0)}k`} />
                    <Tooltip contentStyle={{ backgroundColor: 'hsl(0 0% 10%)', border: '1px solid hsl(0 0% 20%)', borderRadius: '8px' }} formatter={(v: number) => formatCurrency(v)} />
                    <Bar dataKey="income" fill="hsl(142, 71%, 45%)" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="expenses" fill="hsl(0, 84%, 60%)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="text-base">Spending by Category</CardTitle></CardHeader>
              <CardContent>
                {catSpending && catSpending.length > 0 ? (
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie data={catSpending.map((c) => ({ name: CATEGORY_LABELS[c.category] || c.category, value: c.total }))} cx="50%" cy="50%" outerRadius={80} innerRadius={40} dataKey="value" label={({ name, percent }: { name: string; percent: number }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                        {catSpending.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: 'hsl(0 0% 10%)', border: '1px solid hsl(0 0% 20%)', borderRadius: '8px' }} formatter={(v: number) => formatCurrency(v)} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-muted-foreground text-sm">No spending data for this month</p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
