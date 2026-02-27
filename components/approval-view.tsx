"use client"

import React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  AlertCircle,
  Calendar,
  FolderOpen,
  Users,
  AlertTriangle,
  FileWarning
} from "lucide-react"
import { 
  type User,
  type ApprovalRequest,
  type Project,
  type Requirement,
  getMonthName,
  getMonthNameCn,
  isStandardMonth,
  mockSystems
} from "@/lib/sdlc-store"
import { useRequirements } from "@/components/requirements-context"

const typeMap: Record<string, string> = {
  'it_project': 'IT專項',
  'business_project': '業務項目',
  'bug_fix': '故障修改',
  'non_logical': '非邏輯性修改'
}

interface ApprovalViewProps {
  currentUser: User
}

export function ApprovalView({ currentUser }: ApprovalViewProps) {
  const { getPendingApprovalsForUser, respondToApproval, projects, requirements, updateRequirement } = useRequirements()
  const [showResponseDialog, setShowResponseDialog] = useState(false)
  const [selectedApproval, setSelectedApproval] = useState<{ projectId: string; approval: ApprovalRequest } | null>(null)
  const [responseType, setResponseType] = useState<'approved' | 'rejected'>('approved')
  const [rejectReason, setRejectReason] = useState("")
  
  const isDivisionHead = currentUser.role === 'division_head'
  const isDgm = currentUser.role === 'dgm'
  const isQm = currentUser.role === 'qm'
  const canApprove = isDivisionHead || isDgm || isQm
  
  if (!canApprove) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">Approvals (審批)</h2>
          <p className="text-muted-foreground">Review and approve project submissions</p>
        </div>
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <AlertCircle className="h-12 w-12 text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-medium text-foreground">Access Restricted</h3>
            <p className="mt-2 text-center text-sm text-muted-foreground">
              This page is only accessible to Division Heads, QM and DGM.<br />
              Please switch to an appropriate user to view approvals.
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const pendingApprovals = getPendingApprovalsForUser(currentUser)
  
  // Get pending bug fixes
  const pendingBugFixes = requirements.filter(r => {
    if (r.type !== 'bug_fix') return false
    if (isDivisionHead && r.status === 'pending_division_head') {
      // Check if this division head is responsible for the system
      const systemCode = r.bugFixDetails?.systemCodes[0]
      const system = mockSystems.find(s => s.code === systemCode)
      return system?.divisionHead.id === currentUser.id
    }
    if (isQm && r.status === 'pending_qm') return true
    return false
  })

  // Get past approvals
  const pastApprovals = projects
    .filter(p => p.approvalRequests.some(a => a.approver.id === currentUser.id && a.status !== 'pending'))
    .map(p => ({
      project: p,
      approvals: p.approvalRequests.filter(a => a.approver.id === currentUser.id && a.status !== 'pending')
    }))

  const pastBugFixes = requirements.filter(r => {
    if (r.type !== 'bug_fix') return false
    if (isDivisionHead && (r.status === 'pending_qm' || r.status === 'approved')) {
      const systemCode = r.bugFixDetails?.systemCodes[0]
      const system = mockSystems.find(s => s.code === systemCode)
      return system?.divisionHead.id === currentUser.id
    }
    if (isQm && r.status === 'approved') return true
    return false
  })

  const [selectedBugFix, setSelectedBugFix] = useState<Requirement | null>(null)
  const [qmResponsibleSystem, setQmResponsibleSystem] = useState("")
  const [qmResponsibleTeam, setQmResponsibleTeam] = useState("")

  const handleOpenResponse = (projectId: string, approval: ApprovalRequest) => {
    setSelectedApproval({ projectId, approval })
    setResponseType('approved')
    setRejectReason("")
    setShowResponseDialog(true)
  }

  const handleOpenBugFixResponse = (bugFix: Requirement) => {
    setSelectedBugFix(bugFix)
    setResponseType('approved')
    setRejectReason("")
    setQmResponsibleSystem(bugFix.bugFixDetails?.systemCodes[0] || "")
    const system = mockSystems.find(s => s.code === bugFix.bugFixDetails?.systemCodes[0])
    setQmResponsibleTeam(system?.businessOwnerUnit || "SW&E")
    setShowResponseDialog(true)
  }

  const handleSubmitResponse = (type: 'approved' | 'rejected') => {
    if (selectedBugFix) {
      if (type === 'approved') {
        if (isDivisionHead) {
          updateRequirement(selectedBugFix.id, { status: 'pending_qm' })
        } else if (isQm) {
          updateRequirement(selectedBugFix.id, { 
            status: 'approved',
            bugFixDetails: {
              ...selectedBugFix.bugFixDetails!,
              reviewerName: `${currentUser.name} (${currentUser.role.toUpperCase()})`,
              responsibleSystem: qmResponsibleSystem,
              responsibleTeam: qmResponsibleTeam
            }
          })
        }
      } else {
        updateRequirement(selectedBugFix.id, { 
          status: 'pending_system_owner',
          declineReason: rejectReason,
          returnedAt: new Date()
        })
      }
      setShowResponseDialog(false)
      setSelectedBugFix(null)
      return
    }

    if (!selectedApproval) return
    
    respondToApproval(
      selectedApproval.projectId, 
      selectedApproval.approval.id, 
      type,
      type === 'rejected' ? rejectReason : undefined
    )
    
    setShowResponseDialog(false)
    setSelectedApproval(null)
  }

  const approvalTypeConfig: Record<string, { label: string; labelCn: string; icon: React.ReactNode; description: string }> = {
    late_submission: { 
      label: 'Late Submission', 
      labelCn: '逾期提交',
      icon: <Clock className="h-4 w-4 text-destructive" />,
      description: 'The project submission is past the deadline.（此項目提交已超過截止日期。）'
    },
    non_standard_month: { 
      label: 'Concentrated Edition', 
      labelCn: '集中版',
      icon: <Calendar className="h-4 w-4 text-warning-foreground" />,
      description: 'This project has requirements scheduled outside the Major Release months.（此項目包含了非大版投產月份的需求。）'
    },
    dgm_late: { 
      label: 'DGM Late Approval', 
      labelCn: '副總逾期審批',
      icon: <AlertTriangle className="h-4 w-4 text-destructive" />,
      description: 'Late submission requires DGM approval after Division Head approval.（逾期提交在處主管批准後需要副總審批。）'
    },
    late_and_non_standard: { 
        label: 'Late & Concentrated Edition', 
        labelCn: '逾期提交及集中版',
        icon: <FileWarning className="h-4 w-4 text-destructive" />,
        description: 'Both late submission and concentrated edition approval required.（需同時審批逾期提交和集中版。）'
    },
    qm_non_standard: {
        label: 'QM Review (Conc. Edition)',
        labelCn: 'QM 審核 (集中版)',
        icon: <Calendar className="h-4 w-4 text-warning-foreground" />,
        description: 'Concentrated Edition requires QM review after Division Head approval.（集中版在處主管批准後需要QM審核。）'
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-foreground">Approvals (審批)</h2>
        <p className="text-muted-foreground">
          Welcome, {currentUser.name} ({currentUser.nameCn}) - 
          {isDgm ? ' DGM (副總)' : isQm ? ' QM (質量管理)' : ' Division Head (處主管)'}
        </p>
      </div>

      {isDgm && (
        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="py-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-5 w-5 text-primary" />
              <div>
                <p className="font-medium text-foreground">副總審批角色 (DGM Approval Role)</p>
                <p className="text-sm text-muted-foreground">
                  You will receive approval requests for late submissions after Division Heads have approved.
                  （在處主管批准逾期提交後，您將收到審批請求。）
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {isDivisionHead && (
        <Card className="border-accent/30 bg-accent/5">
          <CardContent className="py-4">
            <div className="flex items-center gap-3">
              <Users className="h-5 w-5 text-accent" />
              <div>
                <p className="font-medium text-foreground">處主管審批角色 (Division Head Approval Role)</p>
                <p className="text-sm text-muted-foreground">
                  You will receive approval requests for late submissions and concentrated editions (non-major releases) for your division's systems.
                  （您將收到有關您部門系統的逾期提交和集中版（非大版投產）的審批請求。）
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {isQm && (
        <Card className="border-warning/30 bg-warning/5">
          <CardContent className="py-4">
            <div className="flex items-center gap-3">
              <Calendar className="h-5 w-5 text-warning-foreground" />
              <div>
                <p className="font-medium text-warning-foreground">QM 審核角色 (QM Review Role)</p>
                <p className="text-sm text-muted-foreground">
                  You will receive review requests for concentrated edition projects after Division Head approval.
                  （在處主管批准集中版後，您將收到審核請求。）
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="pending" className="space-y-4">
        <TabsList>
          <TabsTrigger value="pending" className="gap-2">
            待審批 (Pending)
            {(pendingApprovals.length > 0 || pendingBugFixes.length > 0) && (
              <Badge variant="secondary">{pendingApprovals.reduce((sum, pa) => sum + pa.approvals.length, 0) + pendingBugFixes.length}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="history">歷史記錄 (History)</TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4">
          {pendingApprovals.length === 0 && pendingBugFixes.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <CheckCircle className="h-12 w-12 text-accent/50" />
                <h3 className="mt-4 text-lg font-medium text-foreground">無待審批項目 (No Pending Approvals)</h3>
                <p className="mt-2 text-center text-sm text-muted-foreground">
                  目前沒有待審批的請求。 (You have no pending approval requests at the moment.)
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {pendingBugFixes.map(bugFix => (
                <Card key={bugFix.id} className="border-warning/50">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <CardTitle>{bugFix.title}</CardTitle>
                          <Badge variant="destructive">故障修改</Badge>
                        </div>
                        <CardDescription>
                          System Owner: {bugFix.submittedBy.name} ({bugFix.submittedBy.nameCn})
                        </CardDescription>
                      </div>
                      <Badge variant="outline" className="border-warning text-warning-foreground">
                        待處理 (Pending)
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground">{bugFix.description}</p>
                    
                    <div className="space-y-3">
                      <div className="rounded-lg border p-4 bg-muted/30">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3">
                            <AlertTriangle className="h-5 w-5 text-warning-foreground mt-0.5" />
                            <div>
                              <p className="font-medium text-foreground">
                                {isDivisionHead ? 'Division Head Approval (處主管審批)' : 'QM Review (QM 審核)'}
                              </p>
                              <p className="text-sm text-muted-foreground mt-1">
                                Please review the bug fix report and impact analysis.
                              </p>
                            </div>
                          </div>
                          <Button onClick={() => handleOpenBugFixResponse(bugFix)}>
                            Review (審查)
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {pendingApprovals.map(({ project, approvals }) => (
                <Card key={project.id} className="border-warning/50">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <CardTitle>{project.name}</CardTitle>
                          {project.requirements[0]?.type && (
                            <Badge variant={project.requirements[0].type === 'it_project' ? 'default' : 'secondary'}>
                              {typeMap[project.requirements[0].type] || 'IT專項'}
                            </Badge>
                          )}
                        </div>
                        <CardDescription>
                          IT PM: {project.pm.name} ({project.pm.nameCn})
                        </CardDescription>
                      </div>
                      <Badge variant="outline" className="border-warning text-warning-foreground">
                        {approvals.length} 待處理 (Pending)
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground">{project.description}</p>
                    
                    <div className="space-y-3">
                      {approvals.map(approval => {
                        const config = approvalTypeConfig[approval.type]
                        const req = project.requirements.find(r => r.id === approval.requirementId)
                        
                        return (
                          <Card key={approval.id} className="bg-muted/30">
                            <CardContent className="py-4">
                              <div className="flex items-start justify-between gap-4">
                                <div className="flex-1 space-y-2">
                                  <div className="flex items-center gap-2">
                                    {config?.icon}
                                    <span className="font-medium">{config?.label} ({config?.labelCn})</span>
                                  </div>
                                  <p className="text-sm text-muted-foreground">{config?.description}</p>
                                  {req && (
                                    <div className="text-sm">
                                      <span className="text-muted-foreground">需求 (Requirement): </span>
                                      <span className="font-medium">{req.title}</span>
                                    </div>
                                  )}
                                  <p className="text-xs text-muted-foreground">
                                    請求時間 (Requested): {approval.createdAt.toLocaleDateString()}
                                  </p>
                                </div>
                                <div className="flex gap-2">
                                  <Button 
                                    variant="outline" 
                                    size="sm"
                                    onClick={() => handleOpenResponse(project.id, { ...approval, status: 'rejected' })}
                                    className="border-destructive text-destructive hover:bg-destructive/10"
                                  >
                                    <XCircle className="h-4 w-4 mr-1" />
                                    拒絕 (Reject)
                                  </Button>
                                  <Button 
                                    size="sm"
                                    onClick={() => handleOpenResponse(project.id, { ...approval, status: 'approved' })}
                                  >
                                    <CheckCircle className="h-4 w-4 mr-1" />
                                    批准 (Approve)
                                  </Button>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        )
                      })}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          {pastApprovals.length === 0 && pastBugFixes.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <FolderOpen className="h-12 w-12 text-muted-foreground/50" />
                <h3 className="mt-4 text-lg font-medium text-foreground">無審批歷史 (No Approval History)</h3>
                <p className="mt-2 text-center text-sm text-muted-foreground">
                  您尚未回應任何審批請求。 (You haven't responded to any approval requests yet.)
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {pastBugFixes.map(bugFix => (
                <Card key={bugFix.id}>
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-base">{bugFix.title}</CardTitle>
                      <Badge variant="destructive">故障修改</Badge>
                    </div>
                    <CardDescription>
                      System Owner: {bugFix.submittedBy.name} ({bugFix.submittedBy.nameCn})
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between rounded-lg p-3 bg-accent/10">
                        <div className="flex items-center gap-3">
                          <CheckCircle className="h-4 w-4 text-accent" />
                          <div>
                            <p className="font-medium text-sm text-foreground">
                              {isDivisionHead ? 'Division Head Approval (處主管審批)' : 'QM Review (QM 審核)'}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Fault No: {bugFix.bugFixDetails?.faultNo}
                            </p>
                          </div>
                        </div>
                        <Badge variant="default">
                          <CheckCircle className="h-3 w-3 mr-1" />已批准 (Approved)
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {pastApprovals.map(({ project, approvals }) => (
                <Card key={project.id}>
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-base">{project.name}</CardTitle>
                      {project.requirements[0]?.type && (
                        <Badge variant={project.requirements[0].type === 'it_project' ? 'default' : 'secondary'}>
                          {typeMap[project.requirements[0].type] || 'IT專項'}
                        </Badge>
                      )}
                    </div>
                    <CardDescription>
                      IT PM: {project.pm.name} ({project.pm.nameCn})
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {approvals.map(approval => {
                        const config = approvalTypeConfig[approval.type]
                        
                        return (
                          <div 
                            key={approval.id} 
                            className={`flex items-center justify-between rounded-lg p-3 ${
                              approval.status === 'approved' ? 'bg-accent/10' : 'bg-destructive/10'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              {config?.icon}
                              <span className="text-sm font-medium">{config?.label} ({config?.labelCn})</span>
                            </div>
                            <div className="flex items-center gap-2">
                              {approval.respondedAt && (
                                <span className="text-xs text-muted-foreground">
                                  {approval.respondedAt.toLocaleDateString()}
                                </span>
                              )}
                              <Badge variant={approval.status === 'approved' ? 'default' : 'destructive'}>
                                {approval.status === 'approved' ? (
                                  <><CheckCircle className="h-3 w-3 mr-1" />已批准 (Approved)</>
                                ) : (
                                  <><XCircle className="h-3 w-3 mr-1" />已拒絕 (Rejected)</>
                                )}
                              </Badge>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Response Dialog */}
      <Dialog open={showResponseDialog} onOpenChange={setShowResponseDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {responseType === 'approved' ? '批准請求 (Approve Request)' : '拒絕請求 (Reject Request)'}
            </DialogTitle>
            <DialogDescription>
              {selectedApproval && approvalTypeConfig[selectedApproval.approval.type]?.description}
              {selectedBugFix && (isDivisionHead ? 'Review and approve the bug fix report. (審查並批准故障報告。)' : 'Review and approve the bug fix report as QM. (作為QM審查並批准故障報告。)')}
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            {selectedApproval && (
              <div className="rounded-lg bg-muted p-4 space-y-2">
                <div className="flex items-center gap-2">
                  {approvalTypeConfig[selectedApproval.approval.type]?.icon}
                  <span className="font-medium">
                    {approvalTypeConfig[selectedApproval.approval.type]?.label}
                    {' '}({approvalTypeConfig[selectedApproval.approval.type]?.labelCn})
                  </span>
                </div>
              </div>
            )}

            {selectedBugFix && (
              <div className="rounded-lg bg-muted p-4 space-y-2">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-warning-foreground" />
                  <span className="font-medium">
                    {selectedBugFix.title}
                  </span>
                </div>
                <div className="text-sm text-muted-foreground mt-2">
                  <p><strong>Fault No:</strong> {selectedBugFix.bugFixDetails?.faultNo}</p>
                  <p><strong>Root Cause:</strong> {selectedBugFix.bugFixDetails?.rootCause}</p>
                  <p><strong>Immediate Action:</strong> {selectedBugFix.bugFixDetails?.immediateAction}</p>
                </div>
              </div>
            )}

            {selectedBugFix && isQm && responseType === 'approved' && (
              <div className="mt-4 space-y-4">
                <div className="space-y-2">
                  <Label>承責系統 (Responsible System)</Label>
                  <Select value={qmResponsibleSystem} onValueChange={(val) => {
                    setQmResponsibleSystem(val)
                    const system = mockSystems.find(s => s.code === val)
                    if (system) {
                      setQmResponsibleTeam(system.businessOwnerUnit)
                    }
                  }}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select responsible system" />
                    </SelectTrigger>
                    <SelectContent>
                      {mockSystems.map(sys => (
                        <SelectItem key={sys.code} value={sys.code}>
                          {sys.code} - {sys.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>承責組別 (Responsible Team)</Label>
                  <Select value={qmResponsibleTeam} onValueChange={setQmResponsibleTeam}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select responsible team" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SW&E">SW&E</SelectItem>
                      <SelectItem value="IT Infrastructure">IT Infrastructure</SelectItem>
                      <SelectItem value="IT Security">IT Security</SelectItem>
                      <SelectItem value="Business Unit">Business Unit</SelectItem>
                      <SelectItem value="External Vendor">External Vendor</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
            
            {responseType === 'rejected' && (
              <div className="mt-4 space-y-2">
                <Label>拒絕原因 (選填) (Rejection Reason)</Label>
                <Textarea 
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="請提供拒絕原因... (Please provide a reason for rejection...)"
                  rows={3}
                />
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowResponseDialog(false)}>
              取消 (Cancel)
            </Button>
            <Button 
              onClick={() => {
                setResponseType('rejected')
                handleSubmitResponse('rejected')
              }}
              variant="outline"
              className="border-destructive text-destructive hover:bg-destructive/10"
            >
              <XCircle className="h-4 w-4 mr-1" />
              拒絕 (Reject)
            </Button>
            <Button 
              onClick={() => {
                setResponseType('approved')
                handleSubmitResponse('approved')
              }}
              disabled={selectedBugFix !== null && isQm && responseType === 'approved' && (!qmResponsibleSystem || !qmResponsibleTeam)}
            >
              <CheckCircle className="h-4 w-4 mr-1" />
              批准 (Approve)
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
