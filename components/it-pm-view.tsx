"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Check, X, FolderPlus, User, Calendar, AlertCircle, Inbox } from "lucide-react"
import { type User as UserType, type Requirement } from "@/lib/sdlc-store"
import { useRequirements } from "@/components/requirements-context"
import { RequirementDetail } from "./requirement-detail"

const typeMap: Record<string, string> = {
  'it_project': 'IT專項',
  'business_project': '業務項目',
  'bug_fix': '故障修改',
  'non_logical': '非邏輯性修改'
}

interface ItPmViewProps {
  currentUser: UserType
}

export function ItPmView({ currentUser }: ItPmViewProps) {
  const { requirements, acceptRequirement, declineRequirement, createProject } = useRequirements()
  const [selectedRequirement, setSelectedRequirement] = useState<Requirement | null>(null)
  const [viewingRequirement, setViewingRequirement] = useState<Requirement | null>(null)
  const [showDeclineDialog, setShowDeclineDialog] = useState(false)
  const [declineReason, setDeclineReason] = useState("")

  const isPm = currentUser.role === 'it_pm'
  
  const assignedRequirements = requirements.filter(
    r => r.assignedPm?.id === currentUser.id && r.status === 'submitted'
  )
  const acceptedRequirements = requirements.filter(
    r => r.assignedPm?.id === currentUser.id && r.status === 'accepted'
  )

  if (!isPm) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">指派需求確認列表 (Assignment List)</h2>
          <p className="text-muted-foreground">Review and manage assigned requirements (審核和管理已分配的需求)</p>
        </div>
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <AlertCircle className="h-12 w-12 text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-medium text-foreground">Access Restricted (存取受限)</h3>
            <p className="mt-2 text-center text-sm text-muted-foreground">
              This dashboard is only accessible to IT Project Managers.<br />
              Please switch to an IT PM user to view this page.
              (此儀表板僅供 IT 主責訪存。請切換至 IT 主責用戶以查看此頁面。)
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (viewingRequirement) {
    return (
      <RequirementDetail 
        requirement={viewingRequirement} 
        onBack={() => setViewingRequirement(null)} 
        currentUser={currentUser}
      />
    )
  }

  const handleAccept = (requirement: Requirement) => {
    acceptRequirement(requirement.id, currentUser)
  }

  const handleDecline = () => {
    if (selectedRequirement && declineReason.trim()) {
      declineRequirement(selectedRequirement.id, declineReason)
      setShowDeclineDialog(false)
      setDeclineReason("")
      setSelectedRequirement(null)
    }
  }

  const handleCreateProject = (requirement: Requirement) => {
    createProject(requirement.id, currentUser)
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-foreground">指派需求確認列表 (Assignment List)</h2>
        <p className="text-muted-foreground">
          Welcome, {currentUser.name} ({currentUser.nameCn}) - 審核和管理已分配的需求 (Review and manage assigned requirements)
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Pending Assignments */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Inbox className="h-5 w-5" />
              待處理分配 (Pending Assignments)
            </CardTitle>
            <CardDescription>
              等待您審核的需求 (Requirements waiting for your review) ({assignedRequirements.length})
            </CardDescription>
          </CardHeader>
          <CardContent>
            {assignedRequirements.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border p-6 text-center">
                <Inbox className="mx-auto h-8 w-8 text-muted-foreground/50" />
                <p className="mt-2 text-sm text-muted-foreground">無待處理分配 (No pending assignments)</p>
              </div>
            ) : (
              <div className="space-y-4">
                {assignedRequirements.map(req => (
                  <Card key={req.id} className="bg-muted/30 transition-colors hover:bg-muted/50">
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        <div 
                          className="cursor-pointer"
                          onClick={() => setViewingRequirement(req)}
                        >
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold text-foreground hover:underline">{req.title}</h4>
                            {req.type && (
                                <Badge variant="outline" className="text-xs font-normal">
                                    {typeMap[req.type] || 'IT專項'}
                                </Badge>
                            )}
                          </div>
                          <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                            {req.description}
                          </p>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                            {req.submittedBy.name} ({req.submittedBy.nameCn})
                          </div>
                          <div className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {req.createdAt.toLocaleDateString()}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {req.documentName && (
                            <Badge variant="secondary" className="text-xs">
                              已有文件 (Has Document)
                            </Badge>
                          )}
                          {req.initiatives.length > 0 && (
                            <Badge variant="secondary" className="text-xs">
                              {req.initiatives.length} 戰略主題 (Initiatives)
                            </Badge>
                          )}
                        </div>
                        <div className="flex gap-2 pt-2">
                          <Button 
                            size="sm" 
                            className="flex-1 gap-1"
                            onClick={() => handleAccept(req)}
                          >
                            <Check className="h-4 w-4" />
                            接受 (Accept)
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="flex-1 gap-1 bg-transparent"
                            onClick={() => {
                              setSelectedRequirement(req)
                              setShowDeclineDialog(true)
                            }}
                          >
                            <X className="h-4 w-4" />
                            拒絕 (Decline)
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Accepted Requirements */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Check className="h-5 w-5 text-accent" />
              已接受的需求 (Accepted Requirements)
            </CardTitle>
            <CardDescription>
              準備建立項目 (Ready to create projects) ({acceptedRequirements.length})
            </CardDescription>
          </CardHeader>
          <CardContent>
            {acceptedRequirements.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border p-6 text-center">
                <FolderPlus className="mx-auto h-8 w-8 text-muted-foreground/50" />
                <p className="mt-2 text-sm text-muted-foreground">尚無已接受的需求 (No accepted requirements yet)</p>
              </div>
            ) : (
              <div className="space-y-4">
                {acceptedRequirements.map(req => (
                  <Card key={req.id} className="border-accent/30 bg-accent/5 transition-colors hover:bg-accent/10">
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        <div 
                          className="cursor-pointer"
                          onClick={() => setViewingRequirement(req)}
                        >
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold text-foreground hover:underline">{req.title}</h4>
                            {req.type && (
                                <Badge variant="outline" className="text-xs font-normal">
                                    {typeMap[req.type] || 'IT專項'}
                                </Badge>
                            )}
                          </div>
                          <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                            {req.description}
                          </p>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                            {req.submittedBy.name} ({req.submittedBy.nameCn})
                          </div>
                        </div>
                        <Button 
                          size="sm" 
                          className="w-full gap-1"
                          onClick={() => handleCreateProject(req)}
                        >
                          <FolderPlus className="h-4 w-4" />
                          建立項目 (Create Project)
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Decline Dialog */}
      <Dialog open={showDeclineDialog} onOpenChange={setShowDeclineDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>拒絕需求 (Decline Requirement)</DialogTitle>
            <DialogDescription>
              請提供拒絕此需求的原因。提交者將會看到此原因。 (Please provide a reason for declining this requirement. This will be visible to the submitter.)
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {selectedRequirement && (
              <div className="rounded-lg bg-muted p-3">
                <p className="font-medium text-foreground">{selectedRequirement.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  來自 (From): {selectedRequirement.submittedBy.name} ({selectedRequirement.submittedBy.nameCn})
                </p>
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="decline-reason">拒絕原因 (Reason for Declining)</Label>
              <Textarea
                id="decline-reason"
                placeholder="請解釋為何無法接受此需求... (Please explain why this requirement cannot be accepted...)"
                rows={4}
                value={declineReason}
                onChange={(e) => setDeclineReason(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeclineDialog(false)}>
              取消 (Cancel)
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleDecline}
              disabled={!declineReason.trim()}
            >
              確認拒絕 (Confirm Decline)
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
