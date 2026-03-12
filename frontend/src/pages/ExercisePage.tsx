import { useState } from 'react'
import { Plus, Flame, Clock, Zap, Dumbbell, Trash2 } from 'lucide-react'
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
import { useWorkouts, useWorkoutStreak, useMonthlyWorkoutStats, useCreateWorkout, useDeleteWorkout } from '@/hooks/useWorkouts'
import { formatDate } from '@/lib/utils'
import { EXERCISE_TYPES, CATEGORY_LABELS, CHART_COLORS } from '@/lib/constants'
import type { WorkoutCreate } from '@/types'
import { Bar, BarChart, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

const now = new Date()

export function ExercisePage() {
  const [dialogOpen, setDialogOpen] = useState(false)
  const { data: workoutData } = useWorkouts()
  const { data: streak } = useWorkoutStreak()
  const { data: monthlyStats } = useMonthlyWorkoutStats(now.getMonth() + 1, now.getFullYear())
  const createWorkout = useCreateWorkout()
  const deleteWorkout = useDeleteWorkout()

  const [form, setForm] = useState<WorkoutCreate>({
    date: new Date().toISOString().split('T')[0],
    exercise_type: 'cardio', name: '', duration_minutes: 30, calories_burned: 200,
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    createWorkout.mutate(form, {
      onSuccess: () => {
        toast.success('Workout logged')
        setDialogOpen(false)
        setForm({ date: new Date().toISOString().split('T')[0], exercise_type: 'cardio', name: '', duration_minutes: 30, calories_burned: 200 })
      },
    })
  }

  const byType = monthlyStats?.by_type as Record<string, number> | undefined
  const typeData = byType ? Object.entries(byType).map(([type, count]) => ({
    name: CATEGORY_LABELS[type] || type, value: count,
  })) : []

  const dailyCalories = monthlyStats?.daily_calories as Record<string, number> | undefined
  const calorieData = dailyCalories ? Object.entries(dailyCalories).sort().slice(-14).map(([date, cals]) => ({
    date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    calories: cals,
  })) : []

  return (
    <div>
      <PageHeader title="Exercise Tracker" description="Log workouts and track your fitness">
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild><Button><Plus className="h-4 w-4 mr-2" />Log Workout</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Log Workout</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div><Label>Workout Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required placeholder="e.g., Morning Run" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Type</Label>
                  <Select value={form.exercise_type} onValueChange={(v) => setForm({ ...form, exercise_type: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{EXERCISE_TYPES.map((t) => <SelectItem key={t} value={t}>{CATEGORY_LABELS[t] || t}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div><Label>Date</Label><Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Duration (min)</Label><Input type="number" min="1" value={form.duration_minutes} onChange={(e) => setForm({ ...form, duration_minutes: parseInt(e.target.value) || 0 })} /></div>
                <div><Label>Calories</Label><Input type="number" min="0" value={form.calories_burned || ''} onChange={(e) => setForm({ ...form, calories_burned: parseInt(e.target.value) || 0 })} /></div>
              </div>
              <Button type="submit" className="w-full" disabled={createWorkout.isPending}>Log Workout</Button>
            </form>
          </DialogContent>
        </Dialog>
      </PageHeader>

      {/* Summary */}
      <div className="grid gap-4 md:grid-cols-4 mb-6">
        <SummaryCard title="Current Streak" value={`${streak?.current_streak ?? 0} days`} icon={Flame} />
        <SummaryCard title="Longest Streak" value={`${streak?.longest_streak ?? 0} days`} icon={Zap} />
        <SummaryCard title="This Month" value={`${(monthlyStats?.total_workouts as number) ?? 0} workouts`} icon={Dumbbell} />
        <SummaryCard title="Monthly Duration" value={`${(monthlyStats?.total_duration as number) ?? 0} min`} icon={Clock} />
      </div>

      <div className="grid gap-6 md:grid-cols-2 mb-6">
        {/* Calorie Chart */}
        <Card>
          <CardHeader><CardTitle className="text-base">Daily Calories Burned</CardTitle></CardHeader>
          <CardContent>
            {calorieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={calorieData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(0 0% 20%)" />
                  <XAxis dataKey="date" stroke="hsl(0 0% 45%)" fontSize={10} />
                  <YAxis stroke="hsl(0 0% 45%)" fontSize={12} />
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(0 0% 10%)', border: '1px solid hsl(0 0% 20%)', borderRadius: '8px' }} />
                  <Bar dataKey="calories" fill="hsl(25, 95%, 53%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : <p className="text-muted-foreground text-sm">No data this month</p>}
          </CardContent>
        </Card>

        {/* Type Distribution */}
        <Card>
          <CardHeader><CardTitle className="text-base">Workout Distribution</CardTitle></CardHeader>
          <CardContent>
            {typeData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={typeData} cx="50%" cy="50%" outerRadius={80} innerRadius={35} dataKey="value" label={({ name, percent }: { name: string; percent: number }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                    {typeData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(0 0% 10%)', border: '1px solid hsl(0 0% 20%)', borderRadius: '8px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : <p className="text-muted-foreground text-sm">No data this month</p>}
          </CardContent>
        </Card>
      </div>

      {/* Workout Table */}
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Type</TableHead>
              <TableHead className="text-right">Duration</TableHead>
              <TableHead className="text-right">Calories</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {workoutData?.items.map((w) => (
              <TableRow key={w.id}>
                <TableCell className="text-muted-foreground">{formatDate(w.date)}</TableCell>
                <TableCell className="font-medium">{w.name}</TableCell>
                <TableCell><Badge variant="secondary">{CATEGORY_LABELS[w.exercise_type] || w.exercise_type}</Badge></TableCell>
                <TableCell className="text-right">{w.duration_minutes} min</TableCell>
                <TableCell className="text-right">{w.calories_burned ?? '-'} cal</TableCell>
                <TableCell>
                  <Button variant="ghost" size="icon" onClick={() => deleteWorkout.mutate(w.id, { onSuccess: () => toast.success('Deleted') })}>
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
