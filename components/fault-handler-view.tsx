"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { CheckCircle, XCircle, Clock, AlertCircle, Eye, Play } from "lucide-react"
import { type User, type Requirement } from "@/lib/sdlc-store"
import { useRequirements } from "@/components/requirements-context"
import { RequirementDetail } from "./requirement-detail"

interface FaultHandlerViewProps {
  currentUser: User
}

export function FaultHandlerView({ currentUser }: FaultHandlerViewProps) {
  const { requirements, updateRequirement } = useRequirements()
  const [selectedReq, setSelectedReq] = useState<Requirement | null>(null)
  const [returnReason, setReturnReason] = useState("")
  const [handlerComment, setHandlerComment] = useState("")
  const [showReturnDialog, setShowReturnDialog] = useState(false)
  const [showApproveDialog, setShowApproveDialog] = useState(false)

  // Filter bug fixes assigned to this user
  const assignedReports = requirements.filter(r => 
    r.type === 'bug_fix' && 
    r.status === 'assigned' && 
    r.handledBy?.id === currentUser.id
  )

  const handleApprove = () => {
    if (!selectedReq) return
    updateRequirement(selectedReq.id, {
        status: 'pending_review',
        handlerComment
    })
    setShowApproveDialog(false)
    setSelectedReq(null)
  }

  const handleReturn = () => {
    if (!selectedReq || !returnReason.trim()) return
    updateRequirement(selectedReq.id, {
        status: 'returned',
        declineReason: returnReason,
        returnedAt: new Date()
    })
    setShowReturnDialog(false)
    setSelectedReq(null)
  }

  if (selectedReq) {
    return (
      <div className="space-y-6">
        <RequirementDetail 
            requirement={selectedReq}
            currentUser={currentUser}
            onBack={() => setSelectedReq(null)}
        />
        
        <Card>
            <CardHeader><CardTitle>Action (操作)</CardTitle></CardHeader>
            <CardContent className="flex gap-4">
                 <Dialog open={showApproveDialog} onOpenChange={setShowApproveDialog}>
                    <DialogTrigger asChild>
                        <Button className="bg-green-600 hover:bg-green-700">
                             <CheckCircle className="mr-2 h-4 w-4" />
                             Approve & Send to Manager (批准並提交給主管)
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Approve Report</DialogTitle>
                            <DialogDescription>Add optional comments for the manager.</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                            <Textarea 
                                placeholder="Handling notes..." 
                                value={handlerComment} 
                                onChange={e => setHandlerComment(e.target.value)}
                            />
                            <Button onClick={handleApprove}>Confirm Approval</Button>
                        </div>
                    </DialogContent>
                </Dialog>

                <Dialog open={showReturnDialog} onOpenChange={setShowReturnDialog}>
                    <DialogTrigger asChild>
                        <Button variant="destructive">
                             <XCircle className="mr-2 h-4 w-4" />
                             Return to User (退回給用戶)
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Return Report</DialogTitle>
                            <DialogDescription>Please provide a reason for returning this report.</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                            <Textarea 
                                placeholder="Return reason..." 
                                value={returnReason} 
                                onChange={e => setReturnReason(e.target.value)}
                            />
                            <Button variant="destructive" onClick={handleReturn} disabled={!returnReason.trim()}>
                                Confirm Return
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>
            </CardContent>
        </Card>
      </div>
    )
  }

  return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
            <div>
                 <h2 className="text-2xl font-semibold">Assigned Bug Fix Reports</h2>
                 <p className="text-muted-foreground">Reports waiting for your handling (待處理的故障報告)</p>
            </div>
            <div>
                 <Badge variant="outline">{currentUser.name}</Badge>
            </div>
        </div>

        <Card>
            <CardContent className="p-0">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Code</TableHead>
                            <TableHead>System(s)</TableHead>
                            <TableHead>Submitter</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Action</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {assignedReports.map(req => (
                            <TableRow key={req.id}>
                                <TableCell className="font-medium">{req.title.split(' ')[0]}</TableCell>
                                <TableCell>{req.bugFixDetails?.systemCodes.join(', ')}</TableCell>
                                <TableCell>{req.submittedBy.name}</TableCell>
                                <TableCell>{req.createdAt.toLocaleDateString()}</TableCell>
                                <TableCell>
                                     <Badge variant="secondary">Assigned To Me</Badge>
                                </TableCell>
                                <TableCell>
                                    <Button size="sm" onClick={() => setSelectedReq(req)}>
                                        Handle (處理)
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                        {assignedReports.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                                    No assigned reports. Waiting for assignments.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
      </div>
  )
}
