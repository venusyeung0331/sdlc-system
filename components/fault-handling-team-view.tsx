"use client"

import { useState } from "react"
import { useRequirements } from "./requirements-context"
import { type User } from "@/lib/sdlc-store"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Label } from "@/components/ui/label"
import { ChevronDown } from "lucide-react"
import { RequirementDetail } from "./requirement-detail"

interface FaultHandlingTeamViewProps {
  currentUser: User
}

export function FaultHandlingTeamView({ currentUser }: FaultHandlingTeamViewProps) {
  const { requirements, updateRequirement } = useRequirements()
  const [selectedReqId, setSelectedReqId] = useState<string | null>(null)
  
  // Tasks waiting for action
  const assignedTasks = requirements.filter(req => req.type === 'bug_fix' && req.status === 'final_approved')
  
  // History
  const approvedTasks = requirements.filter(req => req.type === 'bug_fix' && (req.status === 'approved' || req.status === 'cancelled'))

  const selectedReq = requirements.find(r => r.id === selectedReqId)

  const handleArchive = (reqId: string, departments: string[], operations: string[]) => {
    const req = requirements.find(r => r.id === reqId)
    if (req) {
        updateRequirement(reqId, {
            status: 'approved',
            bugFixDetails: req.bugFixDetails ? {
                ...req.bugFixDetails,
                responsibleDepartments: departments,
                responsibleOperations: operations
            } : undefined
        })
    }
    setSelectedReqId(null)
  }

  const handleReturn = (reqId: string, reason: string) => {
      updateRequirement(reqId, {
          status: 'team_returned',
          declineReason: reason,
          returnedAt: new Date()
      })
      setSelectedReqId(null)
  }

  const handleCancel = (reqId: string, reason: string) => {
      updateRequirement(reqId, {
          status: 'cancelled',
          declineReason: reason,
          returnedAt: new Date()
      })
      setSelectedReqId(null)
  }

  if (selectedReq) {
      const isPendingAction = selectedReq.status === 'final_approved'

      return (
          <div className="space-y-6">
            <RequirementDetail 
                requirement={selectedReq}
                currentUser={currentUser}
                onBack={() => setSelectedReqId(null)}
            />

            {isPendingAction && (
                <Card>
                    <CardHeader><CardTitle>Team Action (組別操作)</CardTitle></CardHeader>
                    <CardContent className="flex gap-4">
                        <Dialog>
                            <DialogTrigger asChild>
                                <Button className="bg-green-600 hover:bg-green-700">
                                    Archive / Approve (歸檔)
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Approve & Archive Report</DialogTitle>
                                    <DialogDescription>Please specify the responsibility details.</DialogDescription>
                                </DialogHeader>
                                <ApprovalForm onSubmit={(d, o) => handleArchive(selectedReq.id, d, o)} />
                            </DialogContent>
                        </Dialog>
                        
                        <Dialog>
                            <DialogTrigger asChild>
                                <Button variant="secondary">Return (退回)</Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Return to Manager (退回給處理故障主管)</DialogTitle>
                                    <DialogDescription>Reason for returning</DialogDescription>
                                </DialogHeader>
                                <ReasonForm onSubmit={(r) => handleReturn(selectedReq.id, r)} btnLabel="Confirm Return" />
                            </DialogContent>
                        </Dialog>

                        <Dialog>
                            <DialogTrigger asChild>
                                <Button variant="destructive">Cancel (取消)</Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Cancel Report (取消報告)</DialogTitle>
                                    <DialogDescription>Reason for cancellation</DialogDescription>
                                </DialogHeader>
                                <ReasonForm onSubmit={(r) => handleCancel(selectedReq.id, r)} btnLabel="Confirm Cancel" />
                            </DialogContent>
                        </Dialog>
                    </CardContent>
                </Card>
            )}
          </div>
      )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Fault Handling Team Dashboard</h2>
          <p className="text-muted-foreground">Team task list (故障統籌組別任務列表)</p>
        </div>
        <div className="flex items-center gap-2">
            <Badge variant="outline">{currentUser.name}</Badge>
        </div>
      </div>

      <Tabs defaultValue="pending">
          <TabsList>
              <TabsTrigger value="pending">Pending Action ({assignedTasks.length})</TabsTrigger>
              <TabsTrigger value="approved">Approved Reports ({approvedTasks.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="pending">
            <Card>
                <CardHeader>
                <CardTitle>Assigned Tasks</CardTitle>
                <CardDescription>Approved bug fixes ready for filing or return</CardDescription>
                </CardHeader>
                <CardContent>
                <Table>
                    <TableHeader>
                    <TableRow>
                        <TableHead>Code</TableHead>
                        <TableHead>System</TableHead>
                        <TableHead>Prior Handler</TableHead>
                        <TableHead>Date Received</TableHead>
                        <TableHead>Action</TableHead>
                    </TableRow>
                    </TableHeader>
                    <TableBody>
                    {assignedTasks.map(req => (
                        <TableRow key={req.id}>
                            <TableCell className="font-medium">{req.title.split(' ')[0]}</TableCell>
                            <TableCell>{req.bugFixDetails?.systemCodes.join(', ')}</TableCell>
                            <TableCell>{req.handledBy?.name}</TableCell>
                            <TableCell>{req.updatedAt.toLocaleDateString()}</TableCell>
                            <TableCell>
                                <Button variant="ghost" size="sm" onClick={() => setSelectedReqId(req.id)}>
                                    Process (處理)
                                </Button>
                            </TableCell>
                        </TableRow>
                    ))}
                    {assignedTasks.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                                No tasks pending.
                            </TableCell>
                        </TableRow>
                    )}
                    </TableBody>
                </Table>
                </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="approved">
            <Card>
                <CardHeader>
                <CardTitle>History</CardTitle>
                <CardDescription>Archived or Cancelled reports</CardDescription>
                </CardHeader>
                <CardContent>
                <Table>
                    <TableHeader>
                    <TableRow>
                        <TableHead>Code</TableHead>
                        <TableHead>System</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Action</TableHead>
                    </TableRow>
                    </TableHeader>
                    <TableBody>
                    {approvedTasks.map(req => (
                        <TableRow key={req.id}>
                            <TableCell className="font-medium">{req.title.split(' ')[0]}</TableCell>
                            <TableCell>{req.bugFixDetails?.systemCodes.join(', ')}</TableCell>
                            <TableCell>
                                <Badge variant={req.status === 'approved' ? 'default' : (req.status === 'cancelled' ? 'destructive' : 'outline')}>
                                    {req.status === 'approved' ? 'Approved' : 'Cancelled'}
                                </Badge>
                            </TableCell>
                            <TableCell>{req.updatedAt.toLocaleDateString()}</TableCell>
                            <TableCell>
                                <Button variant="ghost" size="sm" onClick={() => setSelectedReqId(req.id)}>
                                    View
                                </Button>
                            </TableCell>
                        </TableRow>
                    ))}
                    {approvedTasks.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                                No history yet.
                            </TableCell>
                        </TableRow>
                    )}
                    </TableBody>
                </Table>
                </CardContent>
            </Card>
          </TabsContent>
      </Tabs>
    </div>
  )
}

function ReasonForm({ onSubmit, btnLabel }: { onSubmit: (reason: string) => void, btnLabel: string }) {
    const [reason, setReason] = useState("")
    return (
        <div className="space-y-4">
            <Textarea 
                placeholder="Enter reason..." 
                value={reason} 
                onChange={e => setReason(e.target.value)}
            />
            <Button onClick={() => onSubmit(reason)} disabled={!reason.trim()}>{btnLabel}</Button>
        </div>
    )
}

function ApprovalForm({ onSubmit }: { onSubmit: (deps: string[], ops: string[]) => void }) {
    const [departments, setDepartments] = useState<string[]>([])
    const [operations, setOperations] = useState<string[]>([])

    const allDepartments = ['Team A', 'Team B', 'Team C', 'Team D', 'Team E']
    const allOperations = ['CRM', 'ERP', 'TRS']

    const toggleDepartment = (dep: string) => {
        setDepartments(prev => prev.includes(dep) ? prev.filter(d => d !== dep) : [...prev, dep])
    }

    const toggleOperation = (op: string) => {
        setOperations(prev => prev.includes(op) ? prev.filter(o => o !== op) : [...prev, op])
    }

    return (
        <div className="space-y-6 pt-4">
            <div className="space-y-2">
                <Label>承責部門 (Responsible Department)</Label>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline" className="w-full justify-between">
                            {departments.length > 0 ? departments.join(', ') : "Select Departments"}
                            <ChevronDown className="ml-2 h-4 w-4 opacity-50" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-[300px]">
                        <DropdownMenuLabel>Select Departments</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        {allDepartments.map(dep => (
                            <DropdownMenuCheckboxItem
                                key={dep}
                                checked={departments.includes(dep)}
                                onCheckedChange={() => toggleDepartment(dep)}
                            >
                                {dep}
                            </DropdownMenuCheckboxItem>
                        ))}
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            <div className="space-y-2">
                <Label>承責作業 (Responsible Operation)</Label>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline" className="w-full justify-between">
                            {operations.length > 0 ? operations.join(', ') : "Select Operations"}
                            <ChevronDown className="ml-2 h-4 w-4 opacity-50" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-[300px]">
                        <DropdownMenuLabel>Select Operations</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        {allOperations.map(op => (
                            <DropdownMenuCheckboxItem
                                key={op}
                                checked={operations.includes(op)}
                                onCheckedChange={() => toggleOperation(op)}
                            >
                                {op}
                            </DropdownMenuCheckboxItem>
                        ))}
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            <Button 
                onClick={() => onSubmit(departments, operations)} 
                disabled={departments.length === 0 || operations.length === 0}
                className="w-full"
            >
                Confirm Approval (確認歸檔)
            </Button>
        </div>
    )
}
