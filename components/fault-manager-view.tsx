"use client"

import { useState } from "react"
import { useRequirements } from "./requirements-context"
import { type User, type Requirement, mockUsers } from "@/lib/sdlc-store"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { AlertCircle, CheckCircle, Clock, User as UserIcon } from "lucide-react"
import { RequirementDetail } from "./requirement-detail"

interface FaultManagerViewProps {
  currentUser: User
}

export function FaultManagerView({ currentUser }: FaultManagerViewProps) {
  const { requirements, updateRequirement } = useRequirements()
  const [selectedReqId, setSelectedReqId] = useState<string | null>(null)
  
  // Get all bug fixes
  const bugFixes = requirements.filter(req => req.type === 'bug_fix')
  
  // Pending Assignment: Submitted but not yet assigned
  // Or assigned but not yet processed by handler?
  // User says: "receive list... status is a dropdown list of Fault Handler"
  const receivedReports = bugFixes.filter(req => req.status === 'submitted' || req.status === 'assigned' || req.status === 'team_returned')

  // Processed Reports: Handler has finished, waiting for Manager/Team
  const processedReports = bugFixes.filter(req => req.status === 'pending_review' || req.status === 'final_approved')

  const faultHandlers = mockUsers.filter(u => u.role === 'fault_handler')

  const handleAssign = (reqId: string, handlerId: string) => {
    const handler = faultHandlers.find(u => u.id === handlerId)
    if (handler) {
        updateRequirement(reqId, {
            status: 'assigned',
            handledBy: handler
        })
    }
  }

  const selectedReq = requirements.find(r => r.id === selectedReqId)

  const handleManagerApprove = (req: Requirement) => {
      updateRequirement(req.id, {
          status: 'final_approved'
      })
      setSelectedReqId(null)
  }

  const handleManagerReturn = (req: Requirement, reason: string) => {
    updateRequirement(req.id, {
        status: 'returned',
        declineReason: reason,
        returnedAt: new Date()
    })
    setSelectedReqId(null)
  }

  if (selectedReq) {
      // If pending review, show approval options
      const isPendingReview = selectedReq.status === 'pending_review'
      
      return (
          <div className="space-y-6">
              <RequirementDetail 
                requirement={selectedReq}
                currentUser={currentUser}
                onBack={() => setSelectedReqId(null)}
              />
              
              {isPendingReview && (
                  <Card>
                      <CardHeader><CardTitle>Manager Review (主管審核)</CardTitle></CardHeader>
                      <CardContent>
                          <p className="mb-4 text-sm text-muted-foreground">
                              Handler Comment: {selectedReq.handlerComment || "No comment"}
                          </p>
                          <div className="flex gap-4">
                              <Button onClick={() => handleManagerApprove(selectedReq)} className="bg-green-600 hover:bg-green-700">
                                  Approve & Send to Team (批准並轉交組別)
                              </Button>
                              <Dialog>
                                <DialogTrigger asChild>
                                    <Button variant="destructive">Return to User (退回給用戶)</Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>Return Report</DialogTitle>
                                        <DialogDescription>Reason for returning to user</DialogDescription>
                                    </DialogHeader>
                                    <ReturnForm onSubmit={(reason) => handleManagerReturn(selectedReq, reason)} />
                                </DialogContent>
                              </Dialog>
                          </div>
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
          <h2 className="text-2xl font-bold tracking-tight">Fault Manager Dashboard</h2>
          <p className="text-muted-foreground">Manage bug reports and assignments (管理故障報告與分派)</p>
        </div>
        <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Current User: {currentUser.name}</span>
        </div>
      </div>

      <Tabs defaultValue="received">
        <TabsList>
          <TabsTrigger value="received">Received Reports ({receivedReports.length})</TabsTrigger>
          <TabsTrigger value="processed">Processed Reports ({processedReports.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="received" className="space-y-4">
            <Card>
                <CardHeader><CardTitle>Incoming Reports</CardTitle></CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Code</TableHead>
                                <TableHead>System(s)</TableHead>
                                <TableHead>Submitter</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead>Status / Assign To</TableHead>
                                <TableHead>Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {receivedReports.map(req => (
                                <TableRow key={req.id}>
                                    <TableCell className="font-medium">{req.title.split(' ')[0]}</TableCell>
                                    <TableCell>{req.bugFixDetails?.systemCodes.join(', ')}</TableCell>
                                    <TableCell>
                                        <div>{req.submittedBy.name}</div>
                                        <div className="text-xs text-muted-foreground">{req.submittedBy.role}</div>
                                    </TableCell>
                                    <TableCell>{req.createdAt.toLocaleDateString()}</TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2 mb-2">
                                            {req.status === 'assigned' && <Badge variant="secondary">Assigned</Badge>}
                                            {req.status === 'team_returned' && <Badge variant="destructive">Returned by Team</Badge>}
                                        </div>
                                        {/* Dropdown for Fault Handler */}
                                        <Select 
                                            value={req.handledBy?.id || "unassigned"} 
                                            onValueChange={(val) => handleAssign(req.id, val)}
                                        >
                                            <SelectTrigger className="w-[200px]">
                                                <SelectValue placeholder="Assign Handler" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="unassigned" disabled>Select Handler...</SelectItem>
                                                {faultHandlers.map(h => (
                                                    <SelectItem key={h.id} value={h.id}>{h.name}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </TableCell>
                                    <TableCell>
                                        <Button variant="ghost" size="sm" onClick={() => setSelectedReqId(req.id)}>View</Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {receivedReports.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                                        No incoming reports
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </TabsContent>

        <TabsContent value="processed" className="space-y-4">
             <Card>
                <CardHeader><CardTitle>Processed / Approved Reports</CardTitle></CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Code</TableHead>
                                <TableHead>System(s)</TableHead>
                                <TableHead>Handler</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {processedReports.map(req => (
                                <TableRow key={req.id}>
                                    <TableCell className="font-medium">{req.title.split(' ')[0]}</TableCell>
                                    <TableCell>{req.bugFixDetails?.systemCodes.join(', ')}</TableCell>
                                    <TableCell>{req.handledBy?.name || 'N/A'}</TableCell>
                                    <TableCell>
                                        <Badge variant={req.status === 'final_approved' ? 'default' : 'outline'}>
                                            {req.status === 'final_approved' ? 'Sent to Team' : 'Pending Review'}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <Button variant="ghost" size="sm" onClick={() => setSelectedReqId(req.id)}>Review</Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                             {processedReports.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                                        No processed reports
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

function ReturnForm({ onSubmit }: { onSubmit: (reason: string) => void }) {
    const [reason, setReason] = useState("")
    return (
        <div className="space-y-4">
            <Textarea 
                placeholder="Enter return reason..." 
                value={reason} 
                onChange={e => setReason(e.target.value)}
            />
            <Button onClick={() => onSubmit(reason)} disabled={!reason.trim()}>Confirm Return</Button>
        </div>
    )
}
