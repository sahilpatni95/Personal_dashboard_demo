import { useState } from 'react'
import { Plus, Target, CheckCircle2, Circle, Flame, Trash2, TrendingUp } from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { PageHeader } from '@/components/layout/PageHeader'
import { useGoals, useCreateGoal, useDeleteGoal, useUpdateGoalProgress } from '@/hooks/useGoals'
import { useTodayHabits, useCreateHabit, useDeleteHabit, useToggleHabitLog } from '@/hooks/useHabits'
import { GOAL_CATEGORIES, CATEGORY_LABELS } from '@/lib/constants'
import { formatDate } from '@/lib/utils'
import type { GoalCreate, HabitCreate } from '@/types'

const STATUS_COLORS: Record<string, string> = {
  in_progress: 'bg-blue-500/20 text-blue-400',
  completed: 'bg-green-500/20 text-green-400',
  abandoned: 'bg-red-500/20 text-red-400',
  not_started: 'bg-zinc-500/20 text-zinc-400',
}

const HABIT_CATEGORIES = ['health', 'finance', 'career', 'personal'] as const

export function GoalsPage() {
  const [categoryFilter, setCategoryFilter] = useState<string>('')
  const [goalDialogOpen, setGoalDialogOpen] = useState(false)
  const [habitDialogOpen, setHabitDialogOpen] = useState(false)
  const [progressDialog, setProgressDialog] = useState<{ id: string; current: number; target: number } | null>(null)

  const { data: goals } = useGoals(categoryFilter || undefined)
  const createGoal = useCreateGoal()
  const deleteGoal = useDeleteGoal()
  const updateProgress = useUpdateGoalProgress()

  const { data: todayHabits } = useTodayHabits()
  const createHabit = useCreateHabit()
  const deleteHabit = useDeleteHabit()
  const toggleLog = useToggleHabitLog()

  const [goalForm, setGoalForm] = useState<GoalCreate>({
    title: '', category: 'health', target_value: 100, current_value: 0, unit: '', target_date: '',
  })

  const [habitForm, setHabitForm] = useState<HabitCreate>({
    name: '', category: 'health', frequency: 'daily', target_per_period: 1,
  })

  const [progressValue, setProgressValue] = useState(0)

  function handleGoalSubmit(e: React.FormEvent) {
    e.preventDefault()
    createGoal.mutate(goalForm, {
      onSuccess: () => {
        toast.success('Goal created')
        setGoalDialogOpen(false)
        setGoalForm({ title: '', category: 'health', target_value: 100, current_value: 0, unit: '', target_date: '' })
      },
    })
  }

  function handleHabitSubmit(e: React.FormEvent) {
    e.preventDefault()
    createHabit.mutate(habitForm, {
      onSuccess: () => {
        toast.success('Habit created')
        setHabitDialogOpen(false)
        setHabitForm({ name: '', category: 'health', frequency: 'daily', target_per_period: 1 })
      },
    })
  }

  function handleProgressSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!progressDialog) return
    updateProgress.mutate({ id: progressDialog.id, current_value: progressValue }, {
      onSuccess: () => {
        toast.success('Progress updated')
        setProgressDialog(null)
      },
    })
  }

  const activeGoals = goals?.filter((g) => g.status === 'in_progress') ?? []
  const completedGoals = goals?.filter((g) => g.status === 'completed') ?? []

  return (
    <div>
      <PageHeader title="Goals & Habits" description="Track your goals and build daily habits" />

      <Tabs defaultValue="goals" className="space-y-6">
        <TabsList>
          <TabsTrigger value="goals">Goals</TabsTrigger>
          <TabsTrigger value="habits">Daily Habits</TabsTrigger>
        </TabsList>

        {/* ── Goals Tab ── */}
        <TabsContent value="goals" className="space-y-6">
          <div className="flex items-center gap-3">
            <Select value={categoryFilter || 'all'} onValueChange={(v) => setCategoryFilter(v === 'all' ? '' : v)}>
              <SelectTrigger className="w-[180px]"><SelectValue placeholder="All categories" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {GOAL_CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>{CATEGORY_LABELS[c] || c}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Dialog open={goalDialogOpen} onOpenChange={setGoalDialogOpen}>
              <DialogTrigger asChild><Button><Plus className="h-4 w-4 mr-2" />New Goal</Button></DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Create Goal</DialogTitle></DialogHeader>
                <form onSubmit={handleGoalSubmit} className="space-y-4">
                  <div>
                    <Label>Title</Label>
                    <Input value={goalForm.title} onChange={(e) => setGoalForm({ ...goalForm, title: e.target.value })} required placeholder="e.g., Save $10,000" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Category</Label>
                      <Select value={goalForm.category} onValueChange={(v) => setGoalForm({ ...goalForm, category: v })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>{GOAL_CATEGORIES.map((c) => <SelectItem key={c} value={c}>{CATEGORY_LABELS[c] || c}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Target Date</Label>
                      <Input type="date" value={goalForm.target_date || ''} onChange={(e) => setGoalForm({ ...goalForm, target_date: e.target.value })} />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <Label>Target Value</Label>
                      <Input type="number" min="1" value={goalForm.target_value || ''} onChange={(e) => setGoalForm({ ...goalForm, target_value: parseInt(e.target.value) || 0 })} />
                    </div>
                    <div>
                      <Label>Current Value</Label>
                      <Input type="number" min="0" value={goalForm.current_value || ''} onChange={(e) => setGoalForm({ ...goalForm, current_value: parseInt(e.target.value) || 0 })} />
                    </div>
                    <div>
                      <Label>Unit</Label>
                      <Input value={goalForm.unit || ''} onChange={(e) => setGoalForm({ ...goalForm, unit: e.target.value })} placeholder="e.g., $, lbs" />
                    </div>
                  </div>
                  <Button type="submit" className="w-full" disabled={createGoal.isPending}>Create Goal</Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Active Goals */}
          {activeGoals.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-3">Active Goals ({activeGoals.length})</h3>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {activeGoals.map((goal) => (
                  <Card key={goal.id}>
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between">
                        <div className="space-y-1">
                          <CardTitle className="text-base">{goal.title}</CardTitle>
                          {goal.description && <CardDescription>{goal.description}</CardDescription>}
                        </div>
                        <Badge className={STATUS_COLORS[goal.status] || ''} variant="secondary">
                          {goal.status.replace('_', ' ')}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">
                          {goal.current_value}{goal.unit ? ` ${goal.unit}` : ''} / {goal.target_value ?? '∞'}{goal.unit ? ` ${goal.unit}` : ''}
                        </span>
                        <span className="font-medium">{goal.progress_percentage.toFixed(0)}%</span>
                      </div>
                      <Progress value={goal.progress_percentage} className="h-2" />

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{CATEGORY_LABELS[goal.category] || goal.category}</Badge>
                          {goal.target_date && (
                            <span className="text-xs text-muted-foreground">Due {formatDate(goal.target_date)}</span>
                          )}
                        </div>
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost" size="icon"
                            onClick={() => {
                              setProgressDialog({ id: goal.id, current: goal.current_value, target: goal.target_value ?? 100 })
                              setProgressValue(goal.current_value)
                            }}
                          >
                            <TrendingUp className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => deleteGoal.mutate(goal.id, { onSuccess: () => toast.success('Goal deleted') })}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Completed Goals */}
          {completedGoals.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-3">Completed ({completedGoals.length})</h3>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {completedGoals.map((goal) => (
                  <Card key={goal.id} className="opacity-75">
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between">
                        <CardTitle className="text-base">{goal.title}</CardTitle>
                        <Badge className={STATUS_COLORS.completed} variant="secondary">Completed</Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between">
                        <Badge variant="outline">{CATEGORY_LABELS[goal.category] || goal.category}</Badge>
                        {goal.completed_date && (
                          <span className="text-xs text-muted-foreground">Completed {formatDate(goal.completed_date)}</span>
                        )}
                        <Button variant="ghost" size="icon" onClick={() => deleteGoal.mutate(goal.id, { onSuccess: () => toast.success('Goal deleted') })}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {(goals?.length ?? 0) === 0 && (
            <Card className="py-12">
              <CardContent className="text-center">
                <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No goals yet. Create your first goal to get started!</p>
              </CardContent>
            </Card>
          )}

          {/* Update Progress Dialog */}
          <Dialog open={!!progressDialog} onOpenChange={(open) => !open && setProgressDialog(null)}>
            <DialogContent>
              <DialogHeader><DialogTitle>Update Progress</DialogTitle></DialogHeader>
              <form onSubmit={handleProgressSubmit} className="space-y-4">
                <div>
                  <Label>Current Value</Label>
                  <Input type="number" min="0" value={progressValue} onChange={(e) => setProgressValue(parseInt(e.target.value) || 0)} />
                  {progressDialog && (
                    <p className="text-xs text-muted-foreground mt-1">Target: {progressDialog.target}</p>
                  )}
                </div>
                <Button type="submit" className="w-full" disabled={updateProgress.isPending}>Update</Button>
              </form>
            </DialogContent>
          </Dialog>
        </TabsContent>

        {/* ── Habits Tab ── */}
        <TabsContent value="habits" className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-muted-foreground">Today&apos;s Habits</h3>
            <Dialog open={habitDialogOpen} onOpenChange={setHabitDialogOpen}>
              <DialogTrigger asChild><Button size="sm"><Plus className="h-4 w-4 mr-2" />New Habit</Button></DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Create Habit</DialogTitle></DialogHeader>
                <form onSubmit={handleHabitSubmit} className="space-y-4">
                  <div>
                    <Label>Habit Name</Label>
                    <Input value={habitForm.name} onChange={(e) => setHabitForm({ ...habitForm, name: e.target.value })} required placeholder="e.g., Meditate 10 minutes" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Category</Label>
                      <Select value={habitForm.category} onValueChange={(v) => setHabitForm({ ...habitForm, category: v })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>{HABIT_CATEGORIES.map((c) => <SelectItem key={c} value={c}>{CATEGORY_LABELS[c] || c}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Frequency</Label>
                      <Select value={habitForm.frequency || 'daily'} onValueChange={(v) => setHabitForm({ ...habitForm, frequency: v })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="daily">Daily</SelectItem>
                          <SelectItem value="weekly">Weekly</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div>
                    <Label>Target Per Period</Label>
                    <Input type="number" min="1" value={habitForm.target_per_period || 1} onChange={(e) => setHabitForm({ ...habitForm, target_per_period: parseInt(e.target.value) || 1 })} />
                  </div>
                  <Button type="submit" className="w-full" disabled={createHabit.isPending}>Create Habit</Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {todayHabits && todayHabits.length > 0 ? (
            <div className="space-y-3">
              {todayHabits.map((habit) => (
                <Card key={habit.id} className={habit.completed_today ? 'border-green-500/30' : ''}>
                  <CardContent className="flex items-center justify-between py-4">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => toggleLog.mutate({ habitId: habit.id }, { onSuccess: () => toast.success(habit.completed_today ? 'Unmarked' : 'Done!') })}
                        className="flex-shrink-0"
                      >
                        {habit.completed_today ? (
                          <CheckCircle2 className="h-6 w-6 text-green-500" />
                        ) : (
                          <Circle className="h-6 w-6 text-muted-foreground hover:text-primary transition-colors" />
                        )}
                      </button>
                      <div>
                        <p className={`font-medium ${habit.completed_today ? 'line-through text-muted-foreground' : ''}`}>
                          {habit.name}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <Badge variant="outline" className="text-xs">{CATEGORY_LABELS[habit.category] || habit.category}</Badge>
                          <span className="text-xs text-muted-foreground">{habit.frequency}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {habit.current_streak > 0 && (
                        <div className="flex items-center gap-1 text-orange-400">
                          <Flame className="h-4 w-4" />
                          <span className="text-sm font-medium">{habit.current_streak}</span>
                        </div>
                      )}
                      <Button variant="ghost" size="icon" onClick={() => deleteHabit.mutate(habit.id, { onSuccess: () => toast.success('Habit deleted') })}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="py-12">
              <CardContent className="text-center">
                <CheckCircle2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No habits yet. Create your first habit to start building streaks!</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
