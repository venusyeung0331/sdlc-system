"use client"

import React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  ArrowLeft, 
  CheckCircle, 
  XCircle, 
  Clock, 
  AlertCircle,
  Calendar,
  Briefcase,
  Users,
  Settings,
  FolderOpen
} from "lucide-react"
import { 
  type User, 
  type Project,
  type Requirement,
  type SystemAssignment,
  type EpicResponse,
  type CallingSystemDetail,
  type SystemInfo,
  getMonthName,
  getMonthNameCn,
  isStandardMonth,
  generateId,
  mockSystems
} from "@/lib/sdlc-store"
import { useRequirements } from "@/components/requirements-context"
import { Checkbox } from "@/components/ui/checkbox"
import { Plus, Trash2 } from "lucide-react"

import { RequirementForm } from "@/components/requirement-form"
import { RequirementDetail } from "@/components/requirement-detail"

const typeMap: Record<string, string> = {
  'it_project': 'IT專項',
  'business_project': '業務項目',
  'bug_fix': '故障修改',
  'non_logical': '非邏輯性修改'
}

interface SystemOwnerViewProps {
  currentUser: User
}

export function SystemOwnerView({ currentUser }: SystemOwnerViewProps) {
  const { getAssignmentsForOwner, respondToAssignment, projects, requirements } = useRequirements()
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [selectedRequirement, setSelectedRequirement] = useState<Requirement | null>(null)
  
  const isSystemOwner = currentUser.role === 'system_owner'
  
  if (!isSystemOwner) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">我的任務 (My Assignments)</h2>
          <p className="text-muted-foreground">檢視並回覆系統分派 (View and respond to system assignments)</p>
        </div>
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <AlertCircle className="h-12 w-12 text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-medium text-foreground">存取受限 (Access Restricted)</h3>
            <p className="mt-2 text-center text-sm text-muted-foreground">
              此頁面僅供配合系統 (System Owners) 存取。<br />
              請切換至配合系統用戶以檢視任務。
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const projectAssignments = getAssignmentsForOwner(currentUser)
  
  // Separate pending and responded
  const pendingProjects = projectAssignments.filter(pa => 
    pa.assignments.some(a => a.status === 'pending')
  )
  const respondedProjects = projectAssignments.filter(pa => 
    pa.assignments.every(a => a.status !== 'pending')
  )

  const pendingBugFixes = requirements.filter(r => 
    r.type === 'bug_fix' && 
    r.status === 'pending_system_owner' && 
    r.bugFixDetails?.systemCodes.includes(currentUser.systemCode || '')
  )

  const respondedBugFixes = requirements.filter(r => 
    r.type === 'bug_fix' && 
    r.status !== 'pending_system_owner' && 
    r.status !== 'draft' &&
    r.bugFixDetails?.systemCodes.includes(currentUser.systemCode || '')
  )

  if (selectedProject) {
    return (
      <ProjectAssignmentDetail 
        project={selectedProject}
        currentUser={currentUser}
        onBack={() => setSelectedProject(null)}
      />
    )
  }

  if (selectedRequirement) {
    if (selectedRequirement.status === 'pending_system_owner') {
      return (
        <RequirementForm 
          currentUser={currentUser}
          initialType="bug_fix"
          initialData={selectedRequirement}
          onCancel={() => setSelectedRequirement(null)}
          onSuccess={() => setSelectedRequirement(null)}
        />
      )
    } else {
      return (
        <RequirementDetail 
          requirement={selectedRequirement}
          currentUser={currentUser}
          onBack={() => setSelectedRequirement(null)}
        />
      )
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-foreground">我的任務 (My Assignments)</h2>
        <p className="text-muted-foreground">
          歡迎 (Welcome), {currentUser.name} ({currentUser.nameCn}) - 系統 (System): {currentUser.systemCode}
        </p>
      </div>

      <Tabs defaultValue="pending" className="space-y-4">
        <TabsList>
          <TabsTrigger value="pending" className="gap-2">
            待處理 (Pending)
            {(pendingProjects.length + pendingBugFixes.length) > 0 && (
              <Badge variant="secondary" className="ml-1">{pendingProjects.length + pendingBugFixes.length}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="responded">已回覆 (Responded)</TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4">
          {(pendingProjects.length === 0 && pendingBugFixes.length === 0) ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <CheckCircle className="h-12 w-12 text-accent/50" />
                <h3 className="mt-4 text-lg font-medium text-foreground">無待處理任務 (No Pending Assignments)</h3>
                <p className="mt-2 text-center text-sm text-muted-foreground">
                  目前沒有待處理的系統分派 (You have no pending system assignments at the moment)。
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {pendingBugFixes.map(req => (
                <Card 
                  key={req.id}
                  className="cursor-pointer transition-colors hover:bg-muted/50 border-warning/50"
                  onClick={() => setSelectedRequirement(req)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-lg">{req.title}</CardTitle>
                        <Badge variant="secondary">IT系統問題處理請求</Badge>
                      </div>
                      <Badge variant="outline" className="border-warning text-warning-foreground">
                        待處理 (Pending)
                      </Badge>
                    </div>
                    <CardDescription className="line-clamp-2">
                      {req.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        <span>提交人 (Submitter): {req.submittedBy.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Settings className="h-4 w-4" />
                        <span>系統 (System): {currentUser.systemCode}</span>
                      </div>
                      {req.declineReason ? (
                        <div className="flex items-center gap-2 text-destructive">
                          <AlertCircle className="h-4 w-4" />
                          <span>已退回 (Returned): {req.declineReason}</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <AlertCircle className="h-4 w-4" />
                          <span>需要填寫影響情況 (Impact Analysis Required)</span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
              {pendingProjects.map(({ project, assignments }) => {
                const pendingCount = assignments.filter(a => a.status === 'pending').length
                
                return (
                  <Card 
                    key={project.id}
                    className="cursor-pointer transition-colors hover:bg-muted/50 border-warning/50"
                    onClick={() => setSelectedProject(project)}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2">
                          <CardTitle className="text-lg">{project.name}</CardTitle>
                          {project.requirements[0]?.type && (
                            <Badge variant={project.requirements[0].type === 'it_project' ? 'default' : 'secondary'}>
                              {typeMap[project.requirements[0].type] || 'IT專項'}
                            </Badge>
                          )}
                        </div>
                        <Badge variant="outline" className="border-warning text-warning-foreground">
                          {pendingCount} 待處理 (Pending)
                        </Badge>
                      </div>
                      <CardDescription className="line-clamp-2">
                        {project.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4" />
                          <span>PM: {project.pm.name} ({project.pm.nameCn})</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Settings className="h-4 w-4" />
                          <span>系統 (System): {currentUser.systemCode}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Briefcase className="h-4 w-4" />
                          <span>{assignments.length} 個任務分派 (Assignment(s) for you)</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="responded" className="space-y-4">
          {(respondedProjects.length === 0 && respondedBugFixes.length === 0) ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <FolderOpen className="h-12 w-12 text-muted-foreground/50" />
                <h3 className="mt-4 text-lg font-medium text-foreground">無已回覆任務 (No Responded Assignments)</h3>
                <p className="mt-2 text-center text-sm text-muted-foreground">
                  尚無已回覆的任務 (You haven't responded to any assignments yet)。
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {respondedBugFixes.map(req => (
                <Card 
                  key={req.id}
                  className="cursor-pointer transition-colors hover:bg-muted/50"
                  onClick={() => setSelectedRequirement(req)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-lg">{req.title}</CardTitle>
                        <Badge variant="secondary">IT系統問題處理請求</Badge>
                      </div>
                      <Badge className="bg-accent/10 text-accent">已回覆 (Responded)</Badge>
                    </div>
                    <CardDescription className="line-clamp-2">
                      {req.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        <span>提交人 (Submitter): {req.submittedBy.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Settings className="h-4 w-4" />
                        <span>系統 (System): {currentUser.systemCode}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {respondedProjects.map(({ project, assignments }) => {
                const acceptedCount = assignments.filter(a => a.status === 'accepted').length
                const declinedCount = assignments.filter(a => a.status === 'declined').length
                
                return (
                  <Card 
                    key={project.id}
                    className="cursor-pointer transition-colors hover:bg-muted/50"
                    onClick={() => setSelectedProject(project)}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2">
                          <CardTitle className="text-lg">{project.name}</CardTitle>
                          {project.requirements[0]?.type && (
                            <Badge variant={project.requirements[0].type === 'it_project' ? 'default' : 'secondary'}>
                              {typeMap[project.requirements[0].type] || 'IT專項'}
                            </Badge>
                          )}
                        </div>
                        <div className="flex gap-1">
                          {acceptedCount > 0 && (
                            <Badge className="bg-accent/10 text-accent">{acceptedCount} 已接受 (Accepted)</Badge>
                          )}
                          {declinedCount > 0 && (
                            <Badge variant="destructive">{declinedCount} 已拒絕 (Declined)</Badge>
                          )}
                        </div>
                      </div>
                      <CardDescription className="line-clamp-2">
                        {project.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4" />
                          <span>PM: {project.pm.name} ({project.pm.nameCn})</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Settings className="h-4 w-4" />
                          <span>系統 (System): {currentUser.systemCode}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Briefcase className="h-4 w-4" />
                          <span>{assignments.length} 個任務 (Assignment(s))</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

interface ProjectAssignmentDetailProps {
  project: Project
  currentUser: User
  onBack: () => void
}

function ProjectAssignmentDetail({ project, currentUser, onBack }: ProjectAssignmentDetailProps) {
  const { respondToAssignment, addSystemAssignment, updateSystemAssignment, getDeadlineForEdition } = useRequirements()
  const [selectedAssignment, setSelectedAssignment] = useState<SystemAssignment | null>(null)
  const [showResponseDialog, setShowResponseDialog] = useState(false)
  
  // Response form state
  const [epicResponses, setEpicResponses] = useState<Record<string, EpicResponse>>({})

  const myAssignments = project.systemAssignments.filter(a => a.systemOwner.id === currentUser.id)
  const months = Array.from({ length: 12 }, (_, i) => i + 1)
  const years = [2025, 2026, 2027, 2028]

  const handleOpenResponse = (assignment: SystemAssignment) => {
    setSelectedAssignment(assignment)
    
    // Initialize responses if they exist, otherwise default to accept for all epics
    const initialResponses: Record<string, EpicResponse> = {}
    
    // Get all epics for this assignment
    const epics = assignment.epicIds || []
    
    epics.forEach(epicId => {
      // Use existing response if available
      if (assignment.epicResponses && assignment.epicResponses[epicId]) {
        initialResponses[epicId] = { ...assignment.epicResponses[epicId] }
      } else {
        // Default new response
        initialResponses[epicId] = {
          status: 'accepted',
          insiderMandays: 0,
          outsiderMandays: 0,
          declineReason: 'edition_mismatch',
          alternativeMonth: 5,
          alternativeYear: 2026
        }
      }
    })
    
    setEpicResponses(initialResponses)
    
    setShowResponseDialog(true)
  }

  const updateEpicResponse = (epicId: string, updates: Partial<EpicResponse>) => {
    setEpicResponses(prev => ({
      ...prev,
      [epicId]: { ...prev[epicId], ...updates }
    }))
  }

  const handleSubmitResponse = () => {
    if (!selectedAssignment) return
    
    // Check if we have mixed responses (some accepted, some declined)
    const acceptedEpics = Object.entries(epicResponses).filter(([_, r]) => r.status === 'accepted')
    const declinedEpics = Object.entries(epicResponses).filter(([_, r]) => r.status === 'declined')
    
    // Calculate totals for backward compatibility
    const totalInsider = Object.values(epicResponses).reduce((sum, r) => sum + (r.insiderMandays || 0), 0)
    const totalOutsider = Object.values(epicResponses).reduce((sum, r) => sum + (r.outsiderMandays || 0), 0)

    // Scenario 1: Mixed Response - Split into two assignments
    if (acceptedEpics.length > 0 && declinedEpics.length > 0) {
       // 1. Create NEW assignment for Accepted Epics
       const acceptedEpicIds = acceptedEpics.map(([id]) => id)
       const acceptedResponses = Object.fromEntries(acceptedEpics)
       const acceptedDescriptions = Object.fromEntries(
         Object.entries(selectedAssignment.epicDescriptions || {})
           .filter(([id]) => acceptedEpicIds.includes(id))
       )
       
       const acceptedInsider = acceptedEpics.reduce((sum, [_, r]) => sum + (r.insiderMandays || 0), 0)
       const acceptedOutsider = acceptedEpics.reduce((sum, [_, r]) => sum + (r.outsiderMandays || 0), 0)

       addSystemAssignment(project.id, {
         requirementId: selectedAssignment.requirementId,
         system: selectedAssignment.system,
         systemOwner: selectedAssignment.systemOwner,
         editionMonth: selectedAssignment.editionMonth,
         editionYear: selectedAssignment.editionYear,
         jobDescription: selectedAssignment.jobDescription, // Or filter if needed
         status: 'accepted',
         epicIds: acceptedEpicIds,
         epicDescriptions: acceptedDescriptions,
         epicResponses: acceptedResponses,
         insiderMandays: acceptedInsider,
         outsiderMandays: acceptedOutsider,
         respondedAt: new Date()
       })
       // ... (Rest of split logic same as before)


       // 2. Update EXISTING assignment to contain only Declined Epics
       const declinedEpicIds = declinedEpics.map(([id]) => id)
       const declinedResponses = Object.fromEntries(declinedEpics)
       const declinedDescriptions = Object.fromEntries(
         Object.entries(selectedAssignment.epicDescriptions || {})
           .filter(([id]) => declinedEpicIds.includes(id))
       )

       respondToAssignment(project.id, selectedAssignment.id, {
         status: 'declined', // Explicitly declined
         epicIds: declinedEpicIds,
         epicDescriptions: declinedDescriptions,
         epicResponses: declinedResponses,
         insiderMandays: 0, // Declined usually has 0 or irrelevant
         outsiderMandays: 0,
         declineReason: 'other', // Or derive from specific reasons
         declineExplanation: 'Partially declined assignment (split)',
       })
       
    } else {
      // Scenario 2: All Accepted or All Declined
      // Standard behavior (keep as one)
      const hasDeclinedEpic = Object.values(epicResponses).some(r => r.status === 'declined')
      const overallStatus = hasDeclinedEpic ? 'declined' : 'accepted'
      
      respondToAssignment(project.id, selectedAssignment.id, {
        status: overallStatus,
        epicResponses: epicResponses,
        insiderMandays: totalInsider,
        outsiderMandays: totalOutsider,
        declineReason: hasDeclinedEpic ? 'other' : undefined,
        declineExplanation: hasDeclinedEpic ? 'All epics declined' : undefined
      })
    }
    
    setShowResponseDialog(false)
    setSelectedAssignment(null)
  }

  const statusConfig: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
    pending: { label: '待回覆 (Pending Response)', icon: <Clock className="h-4 w-4" />, color: 'text-warning-foreground' },
    accepted: { label: '已接受 (Accepted)', icon: <CheckCircle className="h-4 w-4" />, color: 'text-accent' },
    declined: { label: '已拒絕 (Declined)', icon: <XCircle className="h-4 w-4" />, color: 'text-destructive' }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <h2 className="text-2xl font-semibold text-foreground">{project.name}</h2>
          <p className="text-muted-foreground">
            PM (項目經理): {project.pm.name} ({project.pm.nameCn})
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>項目描述 (Project Description)</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">{project.description}</p>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-foreground">您的任務 (Your Assignments)</h3>

        {myAssignments.map(assignment => {
          const req = project.requirements.find(r => r.id === assignment.requirementId)
          const status = statusConfig[assignment.status]
          
          return (
            <Card key={assignment.id} className={
              assignment.status === 'pending' ? 'border-warning/50' :
              assignment.status === 'declined' ? 'border-destructive/50' : ''
            }>
              <CardContent className="py-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 space-y-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold text-foreground">{req?.title}</h4>
                        {req?.type && (
                          <Badge variant={req.type === 'it_project' ? 'default' : 'secondary'}>
                            {typeMap[req.type] || 'IT專項'}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{req?.description}</p>
                    </div>
                    
                    <div className="flex flex-wrap gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span>
                          {getMonthName(assignment.editionMonth)} {assignment.editionYear}
                          {' '}({getMonthNameCn(assignment.editionMonth)})
                        </span>
                        {isStandardMonth(assignment.editionMonth) ? (
                          <Badge variant="secondary" className="text-xs">大版投產 (Standard)</Badge>
                        ) : (
                          <Badge variant="outline" className="text-xs border-warning text-warning-foreground">集中版 (Non-standard)</Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <Settings className="h-4 w-4 text-muted-foreground" />
                        <span>{assignment.system.code} - {assignment.system.nameCn}</span>
                      </div>
                    </div>
                    
                    <div className="rounded-lg bg-muted/50 p-3">
                      <p className="text-xs text-muted-foreground mb-1">Job Description (工作內容)</p>
                      <p className="text-sm">{assignment.jobDescription}</p>
                    </div>
                    
                    {assignment.status === 'accepted' && (
                      <div className="grid grid-cols-2 gap-4 rounded-lg bg-accent/5 p-3">
                        <div>
                          <p className="text-xs text-muted-foreground">Insider Mandays (內部人日)</p>
                          <p className="font-semibold">{assignment.insiderMandays}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Outsider Mandays (外部人日)</p>
                          <p className="font-semibold">{assignment.outsiderMandays}</p>
                        </div>
                        <div className="col-span-2 flex justify-end">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => handleOpenResponse(assignment)}
                            className="gap-2"
                          >
                            編輯回覆 (Edit Response)
                          </Button>
                        </div>
                      </div>
                    )}
                    
                    {assignment.status === 'declined' && (
                      <div className="rounded-lg bg-destructive/5 p-3">
                        <p className="text-xs text-muted-foreground mb-1">拒絕原因 (Decline Reason)</p>
                        {assignment.declineReason === 'edition_mismatch' ? (
                          <div>
                            <p className="font-medium text-destructive">投產版度未能配合</p>
                            <p className="text-sm text-muted-foreground mt-1">
                              可支援於 (Can support): {getMonthName(assignment.alternativeMonth!)} {assignment.alternativeYear}
                            </p>
                          </div>
                        ) : (
                          <div>
                            <p className="font-medium text-destructive">其他</p>
                            <p className="text-sm text-muted-foreground mt-1">{assignment.declineExplanation}</p>
                          </div>
                        )}
                        <div className="mt-2 flex justify-end">
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => handleOpenResponse(assignment)}
                              className="gap-2 border-destructive/20 hover:bg-destructive/10"
                            >
                              編輯回覆 (Edit Response)
                            </Button>
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex flex-col items-end gap-2">
                    <Badge className={
                      assignment.status === 'accepted' ? 'bg-accent/10 text-accent' :
                      assignment.status === 'declined' ? 'bg-destructive/10 text-destructive' :
                      'bg-warning/10 text-warning-foreground'
                    }>
                      <span className={`flex items-center gap-1 ${status.color}`}>
                        {status.icon}
                        {status.label}
                      </span>
                    </Badge>
                    
                    {assignment.status === 'pending' && (
                      <Button onClick={() => handleOpenResponse(assignment)}>
                        回覆 (Respond)
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Response Dialog */}
      <Dialog open={showResponseDialog} onOpenChange={setShowResponseDialog}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>回覆任務 (Respond to Assignment)</DialogTitle>
            <DialogDescription>
              {selectedAssignment && (
                <div className="flex flex-col gap-2">
                  <span>
                    針對需求 (For): {project.requirements.find(r => r.id === selectedAssignment.requirementId)?.title}
                  </span>
                  
                  {(() => {
                    const deadline = getDeadlineForEdition(selectedAssignment!.editionMonth, selectedAssignment!.editionYear)
                    
                    // Use appropriate deadline based on project type
                    const isSpecializedProject = project.requirements.some(r => r.type === 'it_project')
                    const deadlineDate = isSpecializedProject 
                      ? deadline?.specializedDeptApprovalDeadline 
                      : deadline?.businessReqDeadline || deadline?.deadline

                    const isLate = deadlineDate && new Date() > deadlineDate
                    
                    if (isLate) {
                        return (
                            <span className="flex items-center gap-2 text-destructive font-medium bg-destructive/10 p-2 rounded-md">
                                <AlertCircle className="h-4 w-4" />
                                遲交提交：需處主管及副總批准 (Late Submission: Approval from Division Head & DGM required)。
                            </span>
                        )
                    }
                    return null
                  })()}
                </div>
              )}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <ScrollArea className="h-[60vh]">
              <div className="space-y-4 pr-4">
                {(selectedAssignment?.epicIds || []).map(epicId => {
                  const epicResponse = epicResponses[epicId] || { status: 'pending' as const }
                  const jobDesc = selectedAssignment?.epicDescriptions?.[epicId] || 'No description available'
                  
                  // Find the epic object to get its title
                  const epic = project.requirements
                    .flatMap(r => r.initiatives)
                    .flatMap(i => i.epics)
                    .find(e => e.id === epicId)

                  return (
                    <Card key={epicId} className={epicResponse.status === 'accepted' ? 'border-accent' : epicResponse.status === 'declined' ? 'border-destructive' : ''}>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-base font-medium">{epic?.title || 'Unknown Epic'}</CardTitle>
                        <CardDescription className="mt-1 text-sm text-muted-foreground bg-muted/30 p-2 rounded-md">
                          <span className="font-medium text-foreground">工作內容 (Job Description): </span>
                          {jobDesc}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <RadioGroup 
                            value={epicResponse.status} 
                            onValueChange={(v) => updateEpicResponse(epicId, { status: v as 'accepted' | 'declined' })}
                          >
                            <div className="flex gap-4">
                              <div className="flex items-center space-x-2">
                                <RadioGroupItem value="accepted" id={`accept-${epicId}`} />
                                <Label htmlFor={`accept-${epicId}`}>接受 (Accept)</Label>
                              </div>
                              <div className="flex items-center space-x-2">
                                <RadioGroupItem value="declined" id={`decline-${epicId}`} />
                                <Label htmlFor={`decline-${epicId}`}>拒絕 (Decline)</Label>
                              </div>
                            </div>
                          </RadioGroup>

                          {epicResponse.status === 'accepted' && (
                            <div className="grid grid-cols-2 gap-4 pt-2">
                              <div className="space-y-2">
                                <Label>內部人日 (Insider Mandays)</Label>
                                <Input 
                                  type="number" 
                                  min="0"
                                  value={epicResponse.insiderMandays || ''}
                                  onChange={(e) => updateEpicResponse(epicId, { insiderMandays: parseInt(e.target.value) || 0 })}
                                />
                              </div>
                              <div className="space-y-2">
                                <Label>外部人日 (Outsider Mandays)</Label>
                                <Input 
                                  type="number" 
                                  min="0"
                                  value={epicResponse.outsiderMandays || ''}
                                  onChange={(e) => updateEpicResponse(epicId, { outsiderMandays: parseInt(e.target.value) || 0 })}
                                />
                              </div>
                            </div>
                          )}

                          {epicResponse.status === 'declined' && (
                            <div className="space-y-4 pt-2">
                              <div className="space-y-2">
                                <Label>原因 (Reason)</Label>
                                <RadioGroup 
                                  value={epicResponse.declineReason || ''} 
                                  onValueChange={(v) => updateEpicResponse(epicId, { declineReason: v as 'edition_mismatch' | 'other' })}
                                >
                                  <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="edition_mismatch" id={`reason-edition-${epicId}`} />
                                    <Label htmlFor={`reason-edition-${epicId}`}>版本不符 (Edition Mismatch)</Label>
                                  </div>
                                  <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="other" id={`reason-other-${epicId}`} />
                                    <Label htmlFor={`reason-other-${epicId}`}>其他 (Other)</Label>
                                  </div>
                                </RadioGroup>
                              </div>

                              {epicResponse.declineReason === 'edition_mismatch' && (
                                <div className="grid grid-cols-2 gap-4">
                                  <Select 
                                    value={epicResponse.alternativeMonth?.toString() || ''} 
                                    onValueChange={(v) => updateEpicResponse(epicId, { alternativeMonth: parseInt(v) })}
                                  >
                                    <SelectTrigger><SelectValue placeholder="月份 (Month)" /></SelectTrigger>
                                    <SelectContent>
                                      {months.map(m => <SelectItem key={m} value={m.toString()}>{getMonthName(m)}</SelectItem>)}
                                    </SelectContent>
                                  </Select>
                                  <Select 
                                    value={epicResponse.alternativeYear?.toString() || ''} 
                                    onValueChange={(v) => updateEpicResponse(epicId, { alternativeYear: parseInt(v) })}
                                  >
                                    <SelectTrigger><SelectValue placeholder="年份 (Year)" /></SelectTrigger>
                                    <SelectContent>
                                      {years.map(y => <SelectItem key={y} value={y.toString()}>{y}</SelectItem>)}
                                    </SelectContent>
                                  </Select>
                                </div>
                              )}

                              {epicResponse.declineReason === 'other' && (
                                <div className="space-y-2">
                                  <Label>說明 (Explanation)</Label>
                                  <Textarea 
                                    value={epicResponse.declineExplanation || ''}
                                    onChange={(e) => updateEpicResponse(epicId, { declineExplanation: e.target.value })}
                                  />
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </ScrollArea>
          </div>

<DialogFooter>
  <Button variant="outline" onClick={() => setShowResponseDialog(false)}>取消 (Cancel)</Button>
  <Button onClick={handleSubmitResponse}>提交回覆 (Submit Response)</Button>
</DialogFooter>
</DialogContent>
</Dialog>
    </div>
  )
}
