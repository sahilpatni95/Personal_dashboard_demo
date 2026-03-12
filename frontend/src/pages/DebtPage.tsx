import { useState } from 'react'
import { Plus, CreditCard, IndianRupee, Percent, Calendar, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { SummaryCard } from '@/components/shared/SummaryCard'
import { PageHeader } from '@/components/layout/PageHeader'
import { useDebtOverview, useCreateDebt, useCreatePayment, useDeleteDebt } from '@/hooks/useDebts'
import { formatCurrency } from '@/lib/utils'
import { DEBT_TYPES, CATEGORY_LABELS } from '@/lib/constants'
import type { DebtAccountCreate, DebtPaymentCreate } from '@/types'

export function DebtPage() {
  const { data: overview, isLoading } = useDebtOverview()
  const createDebt = useCreateDebt()
  const createPayment = useCreatePayment()
  const deleteDebt = useDeleteDebt()
  const [debtDialogOpen, setDebtDialogOpen] = useState(false)
  const [paymentDialog, setPaymentDialog] = useState<string | null>(null)

  const [debtForm, setDebtForm] = useState<DebtAccountCreate>({
    name: '', type: 'credit_card', original_amount: 0, current_balance: 0, interest_rate: 0, minimum_payment: 0,
  })

  const [paymentForm, setPaymentForm] = useState<DebtPaymentCreate>({
    amount: 0, date: new Date().toISOString().split('T')[0],
  })

  function handleCreateDebt(e: React.FormEvent) {
    e.preventDefault()
    createDebt.mutate(debtForm, {
      onSuccess: () => { toast.success('Debt account added'); setDebtDialogOpen(false); setDebtForm({ name: '', type: 'credit_card', original_amount: 0, current_balance: 0, interest_rate: 0, minimum_payment: 0 }) },
    })
  }

  function handleCreatePayment(e: React.FormEvent) {
    e.preventDefault()
    if (!paymentDialog) return
    createPayment.mutate({ debtId: paymentDialog, data: paymentForm }, {
      onSuccess: () => { toast.success('Payment recorded'); setPaymentDialog(null); setPaymentForm({ amount: 0, date: new Date().toISOString().split('T')[0] }) },
    })
  }

  return (
    <div>
      <PageHeader title="Debt Tracker" description="Manage and pay down your debts">
        <Dialog open={debtDialogOpen} onOpenChange={setDebtDialogOpen}>
          <DialogTrigger asChild><Button><Plus className="h-4 w-4 mr-2" />Add Debt</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Add Debt Account</DialogTitle></DialogHeader>
            <form onSubmit={handleCreateDebt} className="space-y-4">
              <div><Label>Name</Label><Input value={debtForm.name} onChange={(e) => setDebtForm({ ...debtForm, name: e.target.value })} required placeholder="e.g., SBI Home Loan" /></div>
              <div>
                <Label>Type</Label>
                <Select value={debtForm.type} onValueChange={(v) => setDebtForm({ ...debtForm, type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{DEBT_TYPES.map((t) => <SelectItem key={t} value={t}>{CATEGORY_LABELS[t] || t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Original Amount (₹)</Label><Input type="number" step="0.01" min="0.01" value={debtForm.original_amount || ''} onChange={(e) => setDebtForm({ ...debtForm, original_amount: parseFloat(e.target.value) || 0 })} /></div>
                <div><Label>Current Balance (₹)</Label><Input type="number" step="0.01" min="0" value={debtForm.current_balance || ''} onChange={(e) => setDebtForm({ ...debtForm, current_balance: parseFloat(e.target.value) || 0 })} /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Interest Rate (%)</Label><Input type="number" step="0.01" min="0" value={debtForm.interest_rate || ''} onChange={(e) => setDebtForm({ ...debtForm, interest_rate: parseFloat(e.target.value) || 0 })} /></div>
                <div><Label>Min Payment (₹)</Label><Input type="number" step="0.01" min="0" value={debtForm.minimum_payment || ''} onChange={(e) => setDebtForm({ ...debtForm, minimum_payment: parseFloat(e.target.value) || 0 })} /></div>
              </div>
              <Button type="submit" className="w-full" disabled={createDebt.isPending}>Add Debt Account</Button>
            </form>
          </DialogContent>
        </Dialog>
      </PageHeader>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3 mb-6">
        <SummaryCard title="Total Debt" value={formatCurrency(overview?.total_debt ?? 0)} icon={CreditCard} />
        <SummaryCard title="Monthly Minimum" value={formatCurrency(overview?.total_minimum_payments ?? 0)} icon={IndianRupee} description="Total minimum payments" />
        <SummaryCard title="Overall Progress" value={`${overview?.overall_paid_percentage?.toFixed(1) ?? 0}%`} icon={Percent} description="paid off" />
      </div>

      {/* Debt Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {overview?.accounts.map((debt) => (
          <Card key={debt.id}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">{debt.name}</CardTitle>
                <Badge variant="secondary">{CATEGORY_LABELS[debt.type] || debt.type}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Balance</span>
                <span className="font-bold">{formatCurrency(debt.current_balance)}</span>
              </div>
              <Progress value={debt.paid_percentage} className="h-2" />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{debt.paid_percentage.toFixed(1)}% paid</span>
                <span>of {formatCurrency(debt.original_amount)}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="flex items-center gap-1"><Percent className="h-3 w-3" /> {debt.interest_rate}% p.a.</div>
                <div className="flex items-center gap-1"><IndianRupee className="h-3 w-3" /> {formatCurrency(debt.minimum_payment)}/mo</div>
              </div>
              <div className="flex gap-2">
                <Dialog open={paymentDialog === debt.id} onOpenChange={(open) => setPaymentDialog(open ? debt.id : null)}>
                  <DialogTrigger asChild><Button size="sm" className="flex-1">Record Payment</Button></DialogTrigger>
                  <DialogContent>
                    <DialogHeader><DialogTitle>Record Payment - {debt.name}</DialogTitle></DialogHeader>
                    <form onSubmit={handleCreatePayment} className="space-y-4">
                      <div><Label>Amount (₹)</Label><Input type="number" step="0.01" min="0.01" value={paymentForm.amount || ''} onChange={(e) => setPaymentForm({ ...paymentForm, amount: parseFloat(e.target.value) || 0 })} /></div>
                      <div><Label>Date</Label><Input type="date" value={paymentForm.date} onChange={(e) => setPaymentForm({ ...paymentForm, date: e.target.value })} /></div>
                      <Button type="submit" className="w-full" disabled={createPayment.isPending}>Record Payment</Button>
                    </form>
                  </DialogContent>
                </Dialog>
                <Button size="sm" variant="destructive" onClick={() => deleteDebt.mutate(debt.id, { onSuccess: () => toast.success('Deleted') })}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

