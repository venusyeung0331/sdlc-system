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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Checkbox } from "@/components/ui/checkbox"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { 
  ArrowLeft, 
  Plus, 
  Send, 
  Settings, 
  Calendar, 
  Users,
  Layers,
  AlertCircle,
  CheckCircle,
  XCircle,
  Clock,
  Trash2,
  Pencil,
  RefreshCw,
  Eye,
  MessageSquare,
  ShieldCheck
} from "lucide-react"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { 
  type User, 
  type Project,
  type SystemAssignment,
  type SystemInfo,
  mockSystems,
  getMonthName,
  getMonthNameCn,
  isStandardMonth,
  generateId
} from "@/lib/sdlc-store"
import { useRequirements } from "@/components/requirements-context"

interface ProjectDesignViewProps {
  currentUser: User
  project?: Project
  onBack?: () => void
}

export function ProjectDesignView({ currentUser, project, onBack }: ProjectDesignViewProps) {
  const { projects, updateProject, addSystemAssignment, updateSystemAssignment, sendAssignmentsToOwners, getDeadlineForEdition, submitToQm } = useRequirements()
  const [selectedProject, setSelectedProject] = useState<Project | null>(project || null)
  const [showAssignmentDialog, setShowAssignmentDialog] = useState(false)
  const [showSubmitDialog, setShowSubmitDialog] = useState(false)
  const [submissionResult, setSubmissionResult] = useState<{ success: boolean; lateSubmissions: string[]; nonStandardMonths: string[] } | null>(null)
  
  // Assignment form state
  const [selectedRequirement, setSelectedRequirement] = useState<string>("")
  const [selectedSystem, setSelectedSystem] = useState<string>("")
  const [selectedMonth, setSelectedMonth] = useState<number>(5)
  const [selectedYear, setSelectedYear] = useState<number>(2026)
  const [jobDescription, setJobDescription] = useState<string>("")

  const isPm = currentUser.role === 'it_pm'
  
  // Get projects ready for design (requirements finalized)
  const designableProjects = projects.filter(p => 
    p.pm.id === currentUser.id && 
    ['requirements_finalized', 'design', 'pending_system_response', 'pending_user_review', 'pending_approval', 'approved'].includes(p.status)
  )

  if (!isPm && !project) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">Solution Design (方案設計)</h2>
          <p className="text-muted-foreground">Assign systems and edition months to requirements (為需求分配系統和投產版本)</p>
        </div>
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <AlertCircle className="h-12 w-12 text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-medium text-foreground">Access Restricted (存取受限)</h3>
            <p className="mt-2 text-center text-sm text-muted-foreground">
              This page is only accessible to IT Project Managers.<br />
              Please switch to an IT PM user to access solution design.
              (此頁面僅供 IT 主責訪存。請切換至 IT 主責用戶以進行方案設計。)
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (selectedProject) {
    return (
      <ProjectDesignDetail 
        projectId={selectedProject.id}
        currentUser={currentUser}
        onBack={() => {
          if (onBack) {
            onBack()
          } else {
            setSelectedProject(null)
          }
        }}
      />
    )
  }

  const statusConfig: Record<string, { label: string; labelCn: string; color: string }> = {
    requirements_finalized: { label: 'Ready for Design', labelCn: '待設計', color: 'bg-primary/10 text-primary' },
    design: { label: 'In Design', labelCn: '設計中', color: 'bg-warning/10 text-warning-foreground' },
    pending_system_response: { label: 'Awaiting System Response', labelCn: '待系統回覆', color: 'bg-warning/10 text-warning-foreground' },
    pending_user_review: { label: 'User Review', labelCn: '用戶確認中', color: 'bg-primary/10 text-primary' },
    pending_approval: { label: 'Pending Approval', labelCn: '待審批', color: 'bg-destructive/10 text-destructive' },
    approved: { label: 'Approved', labelCn: '已批准', color: 'bg-green-100 text-green-800' }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-foreground">Solution Design (方案設計)</h2>
        <p className="text-muted-foreground">
          Welcome, {currentUser.name} ({currentUser.nameCn}) - Assign systems and edition months to finalized requirements
          (歡迎，{currentUser.name} ({currentUser.nameCn}) - 為已定案的需求分配系統和投產版本)
        </p>
      </div>

      {designableProjects.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Settings className="h-12 w-12 text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-medium text-foreground">No Projects Ready for Design (沒有待設計的項目)</h3>
            <p className="mt-2 text-center text-sm text-muted-foreground">
              Projects will appear here once requirements are finalized.<br />
              Complete the requirements review process in the Projects tab first.
              (項目將在需求定案後顯示於此。<br />請先在項目頁籤中完成需求審核流程。)
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {designableProjects.map(project => {
            const status = statusConfig[project.status] || { label: project.status, labelCn: project.status, color: 'bg-muted' }
            const assignmentCount = project.systemAssignments.length
            const respondedCount = project.systemAssignments.filter(a => a.status !== 'pending').length
            
            return (
              <Card 
                key={project.id}
                className="cursor-pointer transition-colors hover:bg-muted/50"
                onClick={() => setSelectedProject(project)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg">{project.name}</CardTitle>
                    <Badge className={status.color}>{status.label}</Badge>
                  </div>
                  <CardDescription className="line-clamp-2">
                    {project.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Layers className="h-4 w-4" />
                      <span>{project.requirements.length} Requirement(s)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Settings className="h-4 w-4" />
                      <span>{assignmentCount} System Assignment(s)</span>
                    </div>
                    {assignmentCount > 0 && (
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        <span>{respondedCount}/{assignmentCount} Responded</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      <span>Created: {project.createdAt.toLocaleDateString()}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}

// Pass only projectId to ensure we use the latest data from context
interface ProjectDesignDetailProps {
  projectId: string
  currentUser: User
  onBack: () => void
}

function ProjectDesignDetail({ projectId, currentUser, onBack }: ProjectDesignDetailProps) {
  const { projects, updateProject, addSystemAssignment, updateSystemAssignment, sendAssignmentsToOwners, getDeadlineForEdition, submitToQm, addNotification } = useRequirements()
  
  // Find project from context to ensure data is fresh
  const project = projects.find(p => p.id === projectId)

  const [showAssignmentDialog, setShowAssignmentDialog] = useState(false)
  const [showSubmitDialog, setShowSubmitDialog] = useState(false)
  const [showLateWarningDialog, setShowLateWarningDialog] = useState(false)
  const [lateWarningAssignments, setLateWarningAssignments] = useState<SystemAssignment[]>([])
  const [submissionResult, setSubmissionResult] = useState<{ success: boolean; lateSubmissions: string[]; nonStandardMonths: string[] } | null>(null)
  const [showSubmissionForm, setShowSubmissionForm] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [assignmentToDelete, setAssignmentToDelete] = useState<string | null>(null)
  const [projectFormData, setProjectFormData] = useState<{
    projectCode: string,
    team: string,
    ia: boolean,
    pentest: boolean,
    assignmentFlags: Record<string, {
       newSystem: boolean,
       technicalProd: boolean,
       conversion: boolean,
       specialOp: boolean,
       online: boolean,
       batch: boolean,
       customerFacing: boolean,
       report: boolean,
       aml: boolean,
       rpaHk: boolean,
       contingencyPlan: string
    }>
  }>({
    projectCode: '',
    team: 'SW&E',
    ia: false,
    pentest: false,
    assignmentFlags: {}
  })

  const [activeTab, setActiveTab] = useState("assignments")
  
  // Assignment form state
  const [epicSelections, setEpicSelections] = useState<Record<string, Record<string, { 
    selected: boolean, 
    jobDescription: string, 
    month: number, 
    year: number 
  }>>>({})

  const [editingAssignmentId, setEditingAssignmentId] = useState<string | null>(null)
  const [selectedRequirement, setSelectedRequirement] = useState<string>("")

  if (!project) {
     return <div>Project not found</div>
  }


  const months = Array.from({ length: 12 }, (_, i) => i + 1)
  const years = [2025, 2026, 2027, 2028]

  const updateEpicSelection = (epicId: string, systemCode: string, updates: Partial<{ selected: boolean, jobDescription: string, month: number, year: number }>) => {
    setEpicSelections(prev => {
        const epicData = prev[epicId] || {}
        const systemData = epicData[systemCode] || { selected: false, jobDescription: '', month: 5, year: 2026 }
        const newData = { ...systemData, ...updates }
        
        return {
            ...prev,
            [epicId]: {
                ...epicData,
                [systemCode]: newData
            }
        }
    })
  }

  const handleAddAssignment = () => {
    // Collect all valid selections
    const newAssignments: Array<{
       epicId: string,
       systemCode: string,
       config: { jobDescription: string, month: number, year: number }
    }> = []

    Object.entries(epicSelections).forEach(([epicId, systems]) => {
         Object.entries(systems).forEach(([sysCode, config]) => {
             if (config.selected) {
                 newAssignments.push({ epicId, systemCode: sysCode, config })
             }
         })
    })

    if (newAssignments.length === 0) return

    // Allow deleting old assignment if editing
    if (editingAssignmentId) {
        const updatedAssignments = project.systemAssignments.filter(a => a.id !== editingAssignmentId)
        
        const generated = generateAssignmentsFromSelections(newAssignments)
        const newAssignmentsWithIds = generated.map(a => ({
            ...a,
            id: generateId()
        }))

        const finalAssignments = [...updatedAssignments, ...newAssignmentsWithIds]
        
        updateProject(project.id, { systemAssignments: finalAssignments })
    } else {
        const generated = generateAssignmentsFromSelections(newAssignments)
        generated.forEach(a => addSystemAssignment(project.id, a))
    }
    
    // Update project status to design if it was finalized/approved
    if (project.status === 'requirements_finalized' || project.status === 'approved') {
      updateProject(project.id, { status: 'design' })
    }
    
    setShowAssignmentDialog(false)
    resetForm()
  }

  const generateAssignmentsFromSelections = (selections: Array<{
       epicId: string,
       systemCode: string,
       config: { jobDescription: string, month: number, year: number }
  }>) => {
      const result: Array<Omit<SystemAssignment, 'id'>> = []
      
      // Group by System + Month + Year to minimize assignments
      const groups: Record<string, typeof selections> = {}
      
      selections.forEach(item => {
          const key = `${item.systemCode}-${item.config.month}-${item.config.year}`
          if (!groups[key]) groups[key] = []
          groups[key].push(item)
      })
      
      Object.entries(groups).forEach(([key, items]) => {
          const first = items[0]
          const system = mockSystems.find(s => s.code === first.systemCode)
          if (!system) return
          
          // Re-group by RequirementId
          const reqGroups: Record<string, typeof items> = {}
          items.forEach(item => {
              const req = project.requirements.find(r => r.initiatives.some(i => i.epics.some(e => e.id === item.epicId)))
              if (req) {
                  const reqKey = req.id
                  if (!reqGroups[reqKey]) reqGroups[reqKey] = []
                  reqGroups[reqKey].push(item)
              }
          })
          
          Object.entries(reqGroups).forEach(([reqId, reqItems]) => {
               const epicIds = reqItems.map(i => i.epicId)
               const epicDescriptions: Record<string, string> = {}
               reqItems.forEach(i => {
                   epicDescriptions[i.epicId] = i.config.jobDescription
               })
               
               // Composite Job Description
               const compositeDesc = reqItems.map(i => {
                    // Find actual epic title
                    const req = project.requirements.find(r => r.id === reqId)
                    const epic = req?.initiatives.flatMap(inv => inv.epics).find(e => e.id === i.epicId)
                    return `[${epic?.title || 'Unknown Epic'}]: ${i.config.jobDescription}`
               }).join('\n\n')
               
               result.push({
                   requirementId: reqId,
                   epicIds,
                   epicDescriptions,
                   system,
                   systemOwner: system.owner,
                   editionMonth: first.config.month,
                   editionYear: first.config.year,
                   jobDescription: compositeDesc,
                   status: 'pending'
               })
          })
      })
      
      return result
  }

  const handleEditAssignment = (assignment: SystemAssignment) => {
    setEditingAssignmentId(assignment.id)
    setSelectedRequirement(assignment.requirementId) // Restore setting requirement
    
    // Deconstruct assignment back to selections
    const newSelections: typeof epicSelections = {}
    
    const epics = assignment.epicIds || []
    epics.forEach(epicId => {
         if (!newSelections[epicId]) newSelections[epicId] = {}
         newSelections[epicId][assignment.system.code] = {
             selected: true,
             jobDescription: assignment.epicDescriptions?.[epicId] || '',
             month: assignment.editionMonth,
             year: assignment.editionYear
         }
    })
    
    setEpicSelections(newSelections)
    setShowAssignmentDialog(true)
  }

  const handleRemoveAssignment = (assignmentId: string) => {
    const updatedAssignments = project.systemAssignments.filter(a => a.id !== assignmentId)
    updateProject(project.id, { systemAssignments: updatedAssignments })
  }

  const handleSendToOwners = () => {
    // Check for late assignments
    const lateAssigns = project.systemAssignments.filter(a => {
        const deadline = getDeadlineForEdition(a.editionMonth, a.editionYear)
        if (!deadline) return false
        
        // Use specializedDeptApprovalDeadline for IT projects, otherwise businessReqDeadline
        const deadlineDate = project.requirements[0].type === 'it_project' 
            ? deadline.specializedDeptApprovalDeadline 
            : deadline.businessReqDeadline
            
        return deadlineDate && new Date() > deadlineDate
    })

    if (lateAssigns.length > 0) {
        setLateWarningAssignments(lateAssigns)
        setShowLateWarningDialog(true)
    } else {
        processSendToOwners()
    }
  }

  const processSendToOwners = () => {
    sendAssignmentsToOwners(project.id)
  }

  const handleNotifyBusinessUser = () => {
    addNotification({
      type: 'assignment_sent',
      message: `Project "${project.name}" is ready for your review`,
      messageCn: `項目「${project.name}」已準備好供您審核`,
      recipients: project.requirements.map(r => r.submittedBy)
    })
    updateProject(project.id, { status: 'pending_user_review' })
  }

  const handleOpenSubmissionForm = () => {
    // Initialize form data from project
    const assignmentFlags: any = {}
    project.systemAssignments.forEach(a => {
        assignmentFlags[a.id] = {
            newSystem: a.newSystem || false,
            technicalProd: a.technicalProd || false,
            conversion: a.conversion || false,
            specialOp: a.specialOp || false,
            online: a.online || false,
            batch: a.batch || false,
            customerFacing: a.customerFacing || false,
            report: a.report || false,
            aml: a.aml || false,
            rpaHk: a.rpaHk || false,
            contingencyPlan: a.contingencyPlan || ''
        }
    })

    setProjectFormData({
        projectCode: project.projectCode || '',
        team: project.team || 'SW&E',
        ia: project.ia || false,
        pentest: project.pentest || false,
        assignmentFlags
    })
    setShowSubmissionForm(true)
  }

  const handleConfirmSubmit = () => {
    // Update assignments
    const updatedAssignments = project.systemAssignments.map(a => ({
        ...a,
        ...projectFormData.assignmentFlags[a.id]
    }))

    updateProject(project.id, {
        projectCode: projectFormData.projectCode,
        team: projectFormData.team,
        ia: projectFormData.ia,
        pentest: projectFormData.pentest,
        systemAssignments: updatedAssignments
    })

    // Now submit
    const result = submitToQm(project.id)
    setSubmissionResult(result)
    setShowSubmissionForm(false)
    setShowSubmitDialog(true)
  }

  const resetForm = () => {
    setEditingAssignmentId(null)
    setEpicSelections({})
  }

  // Group assignments by requirement
  const assignmentsByRequirement = project.requirements.map(req => ({
    requirement: req,
    assignments: project.systemAssignments.filter(a => a.requirementId === req.id)
  }))

  // Group assignments by system
  const assignmentsBySystem = mockSystems.map(system => ({
    system,
    assignments: project.systemAssignments.filter(a => a.system.code === system.code)
  })).filter(g => g.assignments.length > 0)

  // Group assignments by month
  const assignmentsByMonth = project.systemAssignments.reduce((acc, a) => {
    const key = `${a.editionYear}-${a.editionMonth}`
    if (!acc[key]) acc[key] = { month: a.editionMonth, year: a.editionYear, assignments: [] }
    acc[key].assignments.push(a)
    return acc
  }, {} as Record<string, { month: number; year: number; assignments: SystemAssignment[] }>)

  const canSendToOwners = project.systemAssignments.length > 0 && project.status === 'design'
  const canNotifyUser = project.status === 'pending_system_response' && project.systemAssignments.every(a => a.status !== 'pending')
  const canSubmitToQm = project.status === 'pending_user_review' && !project.systemAssignments.some(a => a.status === 'declined')

  const statusConfig: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
    pending: { label: 'Pending', icon: <Clock className="h-4 w-4" />, color: 'text-muted-foreground' },
    accepted: { label: 'Accepted', icon: <CheckCircle className="h-4 w-4" />, color: 'text-accent' },
    declined: { label: 'Declined', icon: <XCircle className="h-4 w-4" />, color: 'text-destructive' }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-semibold text-foreground">{project.name}</h2>
            <Badge variant="outline">{project.status.replace(/_/g, ' ')}</Badge>
          </div>
          <p className="text-muted-foreground">Solution Design - Assign systems and editions (方案設計 - 分配系統和投產版本)</p>
        </div>
        <div className="flex gap-2">
          {canSendToOwners && (
            <Button onClick={handleSendToOwners} className="gap-2">
              <Send className="h-4 w-4" />
              Send to System Owners (發送給配合系統)
            </Button>
          )}
          {canNotifyUser && (
            <Button onClick={handleNotifyBusinessUser} className="gap-2">
              <MessageSquare className="h-4 w-4" />
              Notify Business User (通知業務單位)
            </Button>
          )}
          {canSubmitToQm && (
            <Button onClick={handleOpenSubmissionForm} className="gap-2">
              <Send className="h-4 w-4" />
              {(project.approvalRequests || []).length > 0 || project.systemAssignments.some(a => {
                  if (!isStandardMonth(a.editionMonth)) return true
                  const deadline = getDeadlineForEdition(a.editionMonth, a.editionYear)
                  // Use appropriate deadline
                  const deadlineDate = project.requirements[0].type === 'it_project' 
                    ? deadline?.specializedDeptApprovalDeadline 
                    : deadline?.businessReqDeadline
                  
                  return deadlineDate && new Date() > deadlineDate
              }) ? 
                'Submit for Approval (提交審批)' : '提交版度登記'}
            </Button>
          )}
        </div>
      </div>

      {project.status === 'pending_system_response' && (
        <Card className="border-warning bg-warning/5">
          <CardContent className="py-4">
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-warning-foreground" />
              <div>
                <p className="font-medium text-foreground">Awaiting System Owner Responses (等待配合系統回覆)</p>
                <p className="text-sm text-muted-foreground">
                  {project.systemAssignments.filter(a => a.status !== 'pending').length} of {project.systemAssignments.length} system owners have responded.
                  ({project.systemAssignments.length} 個配合系統中的 {project.systemAssignments.filter(a => a.status !== 'pending').length} 個已回覆)
                </p>
              </div>
              <Button variant="outline" size="sm" className="ml-auto gap-1 bg-transparent">
                <RefreshCw className="h-4 w-4" />
                Remind Owners (提醒配合系統)
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="assignments">System Assignments (系統任務)</TabsTrigger>
          <TabsTrigger value="by-month">By Edition Month (按投產月份)</TabsTrigger>
          <TabsTrigger value="by-system">By System (按系統)</TabsTrigger>
          <TabsTrigger value="responses">Owner Responses (系統回覆)</TabsTrigger>
          <TabsTrigger value="approvals">Approvals (審批)</TabsTrigger>
        </TabsList>

        <TabsContent value="assignments" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold text-foreground">System Assignments (系統任務分配)</h3>
            {project.status !== 'rejected' && (
              <Button onClick={() => {
                resetForm()
                setShowAssignmentDialog(true)
              }} className="gap-2">
                <Plus className="h-4 w-4" />
                Add Assignment (新增任務)
              </Button>
            )}
          </div>

          {assignmentsByRequirement.map(({ requirement, assignments }) => (
            <Card key={requirement.id}>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">{requirement.title}</CardTitle>
                <CardDescription>{requirement.description}</CardDescription>
              </CardHeader>
              <CardContent>
                {assignments.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-border p-4 text-center">
                    <p className="text-sm text-muted-foreground">No systems assigned to this requirement yet.</p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>System (系統)</TableHead>
                        <TableHead>Owner (系統負責人)</TableHead>
                        <TableHead>Edition (版本月份)</TableHead>
                        <TableHead>Job Description (工作內容)</TableHead>
                        <TableHead>Status</TableHead>
                        {project.status !== 'pending_system_response' && <TableHead className="w-10"></TableHead>}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {assignments.map(assignment => {
                        const status = statusConfig[assignment.status]
                        const deadline = getDeadlineForEdition(assignment.editionMonth, assignment.editionYear)
                        
                        const isSpecializedProject = project.requirements.some(r => r.type === 'it_project')
                        const deadlineDate = isSpecializedProject 
                          ? deadline?.specializedDeptApprovalDeadline 
                          : deadline?.businessReqDeadline

                        const isLate = deadlineDate && new Date() > deadlineDate
                        
                        return (
                          <TableRow key={assignment.id}>
                            <TableCell>
                              <div>
                                <span className="font-medium">{assignment.system.code}</span>
                                <span className="ml-2 text-muted-foreground text-sm">({assignment.system.nameCn})</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              {assignment.systemOwner.name} ({assignment.systemOwner.nameCn})
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <span>
                                  {getMonthName(assignment.editionMonth)} {assignment.editionYear}
                                </span>
                                {isStandardMonth(assignment.editionMonth) ? (
                                  <Badge variant="secondary" className="text-xs">Standard</Badge>
                                ) : (
                                  <Badge variant="outline" className="text-xs border-warning text-warning-foreground">Non-standard</Badge>
                                )}
                                {isLate && (
                                  <Badge variant="destructive" className="text-xs">Late</Badge>
                                )}
                              </div>
                            </TableCell>
                            <TableCell className="max-w-[200px]">
                              <p className="truncate text-sm">{assignment.jobDescription}</p>
                            </TableCell>
                            <TableCell>
                              <div className={`flex items-center gap-1 ${status.color}`}>
                                {status.icon}
                                <span className="text-sm">{status.label}</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1">
                                {project.status !== 'approved' && project.status !== 'rejected' && (
                                  <>
                                    <Button 
                                      variant="ghost" 
                                      size="icon"
                                      className="h-8 w-8 text-muted-foreground hover:text-primary"
                                      onClick={() => handleEditAssignment(assignment)}
                                    >
                                      <Pencil className="h-4 w-4" />
                                    </Button>
                                    <Button 
                                      variant="ghost" 
                                      size="icon"
                                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                                      onClick={() => {
                                        setAssignmentToDelete(assignment.id)
                                        setShowDeleteDialog(true)
                                      }}
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="by-month" className="space-y-4">
          <h3 className="text-lg font-semibold text-foreground">Assignments by Edition Month (按版本月份)</h3>
          
          {Object.keys(assignmentsByMonth).length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="py-8 text-center">
                <Calendar className="mx-auto h-8 w-8 text-muted-foreground/50" />
                <p className="mt-2 text-sm text-muted-foreground">No assignments yet.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {Object.entries(assignmentsByMonth)
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([key, { month, year, assignments }]) => {
                  const deadline = getDeadlineForEdition(month, year)
                  const deadlineDate = project.requirements[0].type === 'it_project' 
                      ? deadline?.specializedDeptApprovalDeadline 
                      : deadline?.businessReqDeadline || deadline?.deadline

                  const isLate = deadlineDate && new Date() > deadlineDate
                  
                  return (
                    <Card key={key} className={isStandardMonth(month) ? 'border-accent/50' : ''}>
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-base">
                            {getMonthName(month)} {year} ({getMonthNameCn(month)})
                          </CardTitle>
                          <div className="flex gap-2">
                            {isStandardMonth(month) ? (
                              <Badge variant="secondary">Standard</Badge>
                            ) : (
                              <Badge variant="outline" className="border-warning text-warning-foreground">Non-standard</Badge>
                            )}
                            {isLate && <Badge variant="destructive">Late</Badge>}
                          </div>
                        </div>
                        {deadlineDate && (
                          <CardDescription>
                            Deadline: {deadlineDate.toLocaleDateString()}
                          </CardDescription>
                        )}
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          {assignments.map(a => {
                            const req = project.requirements.find(r => r.id === a.requirementId)
                            const isDeleted = a.status === 'deleted'
                            return (
                              <div key={a.id} className={`flex items-center justify-between rounded-lg p-2 ${isDeleted ? 'bg-destructive/10 opacity-70 border border-destructive/20' : 'bg-muted/50'}`}>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2">
                                    <p className={`text-sm font-medium truncate ${isDeleted ? 'line-through decoration-destructive text-muted-foreground' : ''}`}>{req?.title}</p>
                                    {isDeleted && <Badge variant="destructive" className="h-4 text-[10px] px-1">Deleted</Badge>}
                                  </div>
                                  <p className="text-xs text-muted-foreground">{a.system.code} - {a.systemOwner.name}</p>
                                </div>
                                {a.insiderMandays !== undefined && !isDeleted && (
                                  <div className="text-right text-xs text-muted-foreground">
                                    <div>{a.insiderMandays} insider days</div>
                                    <div>{a.outsiderMandays} outsider days</div>
                                  </div>
                                )}
                                {isDeleted && (
                                   <div className="text-right text-xs text-destructive font-medium">
                                      -
                                   </div>
                                )}
                              </div>
                            )
                          })}
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="by-system" className="space-y-4">
          <h3 className="text-lg font-semibold text-foreground">Assignments by System (按系統)</h3>
          
          {assignmentsBySystem.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="py-8 text-center">
                <Settings className="mx-auto h-8 w-8 text-muted-foreground/50" />
                <p className="mt-2 text-sm text-muted-foreground">No systems assigned yet.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {assignmentsBySystem.map(({ system, assignments }) => (
                <Card key={system.code}>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">
                      {system.code} - {system.name}
                    </CardTitle>
                    <CardDescription>
                      {system.nameCn} | Owner: {system.owner.name} ({system.owner.nameCn})
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {assignments.map(a => {
                        const req = project.requirements.find(r => r.id === a.requirementId)
                        const status = statusConfig[a.status]
                        return (
                          <div key={a.id} className="flex items-center justify-between rounded-lg bg-muted/50 p-2">
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate">{req?.title}</p>
                              <p className="text-xs text-muted-foreground">
                                {getMonthName(a.editionMonth)} {a.editionYear}
                              </p>
                            </div>
                            <div className={`flex items-center gap-1 ${status.color}`}>
                              {status.icon}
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

        <TabsContent value="responses" className="space-y-4">
          <h3 className="text-lg font-semibold text-foreground">System Owner Responses (系統負責人回覆)</h3>
          
          {project.systemAssignments.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="py-8 text-center">
                <Users className="mx-auto h-8 w-8 text-muted-foreground/50" />
                <p className="mt-2 text-sm text-muted-foreground">No assignments to show responses for.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {project.systemAssignments.map(assignment => {
                const req = project.requirements.find(r => r.id === assignment.requirementId)
                const status = statusConfig[assignment.status]
                
                return (
                  <Card key={assignment.id} className={assignment.status === 'declined' ? 'border-destructive/50' : ''}>
                    <CardContent className="py-4">
                      <div className="flex items-start justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold">{assignment.system.code}</span>
                            <span className="text-muted-foreground">-</span>
                            <span>{assignment.systemOwner.name} ({assignment.systemOwner.nameCn})</span>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {req?.title} | {getMonthName(assignment.editionMonth)} {assignment.editionYear}
                          </p>
                        </div>
                        <Badge className={
                          assignment.status === 'accepted' ? 'bg-accent/10 text-accent' :
                          assignment.status === 'declined' ? 'bg-destructive/10 text-destructive' :
                          'bg-muted text-muted-foreground'
                        }>
                          {status.label}
                        </Badge>
                      </div>
                      
                      {assignment.status === 'accepted' && (
                        <div className="mt-4 grid grid-cols-2 gap-4 rounded-lg bg-accent/5 p-3">
                          <div>
                            <p className="text-xs text-muted-foreground">Insider Mandays (內部人日)</p>
                            <p className="font-semibold">{assignment.insiderMandays ?? '-'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Outsider Mandays (外部人日)</p>
                            <p className="font-semibold">{assignment.outsiderMandays ?? '-'}</p>
                          </div>
                        </div>
                      )}
                      
                      {assignment.status === 'declined' && (
                        <div className="mt-4 rounded-lg bg-destructive/5 p-3">
                          <p className="text-xs text-muted-foreground mb-1">Decline Reason (拒絕原因)</p>
                          {assignment.declineReason === 'edition_mismatch' ? (
                            <div>
                              <p className="font-medium text-destructive">投產版度未能配合</p>
                              <p className="text-sm text-muted-foreground mt-1">
                                Alternative: {getMonthName(assignment.alternativeMonth!)} {assignment.alternativeYear}
                              </p>
                            </div>
                          ) : (
                            <div>
                              <p className="font-medium text-destructive">其他</p>
                              <p className="text-sm text-muted-foreground mt-1">{assignment.declineExplanation}</p>
                            </div>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="approvals" className="space-y-4">
          <h3 className="text-lg font-semibold text-foreground">Project Approvals (審批狀態)</h3>
          
          {(project.approvalRequests || []).length === 0 ? (
             <Card className="border-dashed">
              <CardContent className="py-8 text-center">
                <ShieldCheck className="mx-auto h-8 w-8 text-muted-foreground/50" />
                <p className="mt-2 text-sm text-muted-foreground">此項目無須特別審批。 (No special approvals required for this project.)</p>
              </CardContent>
            </Card>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>類型 (Type)</TableHead>
                    <TableHead>審批角色 (Approver Role)</TableHead>
                    <TableHead>審批人 (Approver Name)</TableHead>
                    <TableHead>狀態 (Status)</TableHead>
                    <TableHead>日期 (Date)</TableHead>
                    <TableHead>備註 (Comments)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {project.approvalRequests.map((request) => (
                    <TableRow key={request.id}>
                      <TableCell className="font-medium">
                        {request.type === 'late_submission' ? '逾期提交 (Late Submission)' : 
                         request.type === 'late_and_non_standard' ? '逾期提交及集中版 (Late & Concentrated)' :
                         request.type === 'dgm_late' ? '逾期提交 (副總) (Late Submission - DGM)' :
                         request.type === 'qm_non_standard' ? 'QM 審核 (QM Review)' :
                         '集中版 (Concentrated Edition)'}
                      </TableCell>
                       <TableCell>
                        {request.approver.role === 'division_head' ? '處主管 (Division Head)' : 
                         request.approver.role === 'qm' ? 'QM (品質管理)' : 
                         '副總 (DGM)'}
                      </TableCell>
                      <TableCell>{request.approver.name}</TableCell>
                      <TableCell>
                        <Badge className={
                          request.status === 'approved' ? 'bg-green-100 text-green-800 hover:bg-green-100' : 
                          request.status === 'rejected' ? 'bg-destructive/10 text-destructive hover:bg-destructive/10' : 
                          'bg-secondary text-secondary-foreground hover:bg-secondary'
                        }>
                          {request.status === 'approved' ? '已批准 (Approved)' : 
                           request.status === 'rejected' ? '已拒絕 (Rejected)' : 
                           '待審批 (Pending)'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {request.respondedAt ? new Date(request.respondedAt).toLocaleDateString() : '-'}
                      </TableCell>
                      <TableCell>{request.reason || '-'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Add Assignment Dialog */}
      <Dialog open={showAssignmentDialog} onOpenChange={setShowAssignmentDialog}>
        <DialogContent className="max-w-xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add System Assignment (新增系統任務)</DialogTitle>
            <div className="text-sm text-muted-foreground">
              Assign a system to work on a requirement for a specific edition month.
            </div>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>Project (項目)</Label>
              <Select value={selectedRequirement} onValueChange={setSelectedRequirement}>
                <SelectTrigger>
                  <SelectValue placeholder="Select project (requirement)..." />
                </SelectTrigger>
                <SelectContent>
                  {project.requirements.map(req => (
                    <SelectItem key={req.id} value={req.id}>
                      {req.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            {selectedRequirement && (
            <div className="space-y-2">
                <Label>Scope & Assignments (範圍及任務)</Label>
                <div className="text-xs text-muted-foreground mb-2">
                   Click on an Epic to expand and assign systems. (點擊史詩展開並分配系統。)
                </div>
                
                <Accordion type="multiple" className="w-full border rounded-md">
                   {project.requirements
                       .find(r => r.id === selectedRequirement)
                       ?.initiatives.flatMap(inv => inv.epics.map(epic => ({...epic, invTitle: inv.title})))
                       .map(epic => (
                       <AccordionItem value={epic.id} key={epic.id} className="px-2">
                           <AccordionTrigger className="hover:no-underline">
                               <span className="flex flex-col items-start text-left w-full">
                                   <span className="font-medium text-sm">{epic.title}</span>
                                   <span className="text-[10px] text-muted-foreground font-normal">
                                      {epic.invTitle}
                                   </span>
                                   {Object.keys(epicSelections[epic.id] || {}).some(k => epicSelections[epic.id][k].selected) && (
                                       <Badge variant="secondary" className="mt-1 h-5 text-[10px]">
                                           {Object.keys(epicSelections[epic.id] || {}).filter(k => epicSelections[epic.id][k].selected).length} Systems Assigned
                                       </Badge>
                                   )}
                               </span>
                           </AccordionTrigger>
                           <AccordionContent className="pt-2">
                               <ScrollArea className="h-64 rounded-md border p-2">
                                  <div className="space-y-3">
                                      {mockSystems.map(system => {
                                          const selection = epicSelections[epic.id]?.[system.code] || { selected: false, jobDescription: '', month: 5, year: 2026 }
                                          
                                          return (
                                              <div key={`${epic.id}-${system.code}`} className={`space-y-2 pb-2 border-b last:border-0 last:pb-0 ${selection.selected ? 'bg-muted/30 p-2 rounded' : ''}`}>
                                                  <div className="flex items-center space-x-2">
                                                      <Checkbox 
                                                          id={`${epic.id}-${system.code}`}
                                                          checked={selection.selected}
                                                          onCheckedChange={(c) => updateEpicSelection(epic.id, system.code, { selected: c as boolean })}
                                                      />
                                                      <label 
                                                          htmlFor={`${epic.id}-${system.code}`} 
                                                          className="text-sm font-medium leading-none cursor-pointer flex-1"
                                                      >
                                                          {system.code} - {system.nameCn}
                                                          <span className="ml-2 text-xs text-muted-foreground font-normal">Owner: {system.owner.name}</span>
                                                      </label>
                                                  </div>
                                                  
                                                  {selection.selected && (
                                                      <div className="pl-6 space-y-3 pt-1 animate-in slide-in-from-top-2 fade-in">
                                                          <div className="space-y-1">
                                                              <Label className="text-xs">Job Description (工作內容)</Label>
                                                              <Textarea 
                                                                  className="h-16 text-xs"
                                                                  placeholder="Specific task for this system..."
                                                                  value={selection.jobDescription}
                                                                  onChange={(e) => updateEpicSelection(epic.id, system.code, { jobDescription: e.target.value })}
                                                              />
                                                          </div>
                                                          <div className="grid grid-cols-2 gap-2">
                                                              <div className="space-y-1">
                                                                  <Label className="text-xs">Month</Label>
                                                                  <Select 
                                                                      value={selection.month.toString()} 
                                                                      onValueChange={(v) => updateEpicSelection(epic.id, system.code, { month: parseInt(v) })}
                                                                  >
                                                                      <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                                                                      <SelectContent>
                                                                          {months.map(m => (
                                                                              <SelectItem key={m} value={m.toString()} className="text-xs">
                                                                                  {getMonthName(m)}
                                                                              </SelectItem>
                                                                          ))}
                                                                      </SelectContent>
                                                                  </Select>
                                                              </div>
                                                              <div className="space-y-1">
                                                                  <Label className="text-xs">Year</Label>
                                                                  <Select 
                                                                      value={selection.year.toString()} 
                                                                      onValueChange={(v) => updateEpicSelection(epic.id, system.code, { year: parseInt(v) })}
                                                                  >
                                                                      <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                                                                      <SelectContent>
                                                                          {years.map(y => (
                                                                              <SelectItem key={y} value={y.toString()} className="text-xs">{y}</SelectItem>
                                                                          ))}
                                                                      </SelectContent>
                                                                  </Select>
                                                              </div>
                                                          </div>
                                                      </div>
                                                  )}
                                              </div>
                                          )
                                      })}
                                  </div>
                               </ScrollArea>
                           </AccordionContent>
                       </AccordionItem>
                   ))}
                </Accordion>
            </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAssignmentDialog(false)}>取消 (Cancel)</Button>
            <Button 
              onClick={handleAddAssignment}
              disabled={
                  // Disable if no systems are selected across all epics
                  Object.values(epicSelections).every(systems => 
                      Object.values(systems).every(config => !config.selected)
                  )
              }
            >
              新增任務 (Add Assignment)
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    
      {/* Submission Form Dialog */}
      <Dialog open={showSubmissionForm} onOpenChange={setShowSubmissionForm}>
        <DialogContent className="sm:max-w-[95vw] w-full max-h-[95vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>版度登記</DialogTitle>
             <div className="text-sm text-muted-foreground">
                Please provide project details before submission. (請在提交前提供項目詳情。)
             </div>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
             {/* Project Info */}
             <div className="space-y-2">
                <Label>Project Code (項目編號)</Label>
                <Input 
                    value={projectFormData.projectCode}
                    onChange={(e) => setProjectFormData({...projectFormData, projectCode: e.target.value})}
                    placeholder="Enter project code..."
                />
             </div>

             <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label>Project Name (項目名稱)</Label>
                    <div className="p-2 border rounded bg-muted/20 font-medium">{project.name}</div>
                </div>
                <div className="space-y-2">
                    <Label>Responsible Team (主責開發處)</Label>
                    <Input 
                        value={projectFormData.team}
                        onChange={(e) => setProjectFormData({...projectFormData, team: e.target.value})}
                    />
                </div>
             </div>
             
             <div className="space-y-2">
                 <Label>Description (描述)</Label>
                 <div className="p-2 border rounded bg-muted/20 text-sm">{project.description}</div>
             </div>
             
             <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label>Editions (投產版度)</Label>
                     <div className="p-2 border rounded bg-muted/20 text-sm">
                        {Array.from(new Set(project.systemAssignments.map(a => `${getMonthName(a.editionMonth)} ${a.editionYear}`))).join(', ')}
                     </div>
                </div>
                <div className="flex gap-6 items-center pt-6">
                    <div className="flex items-center space-x-2">
                        <Checkbox 
                            id="ia" 
                            checked={projectFormData.ia}
                            onCheckedChange={(c) => setProjectFormData({...projectFormData, ia: c as boolean})}
                        />
                        <label htmlFor="ia" className="text-sm font-medium cursor-pointer">獨立評估 (IA)</label>
                    </div>
                    <div className="flex items-center space-x-2">
                        <Checkbox 
                            id="pentest" 
                            checked={projectFormData.pentest}
                            onCheckedChange={(c) => setProjectFormData({...projectFormData, pentest: c as boolean})}
                        />
                        <label htmlFor="pentest" className="text-sm font-medium cursor-pointer">滲透測試 (Pentest)</label>
                    </div>
                </div>
             </div>

             <Separator />
             
             <div>
                <Label className="mb-2 block">System Details & Risk Assessment (系統詳情及風險評估)</Label>
                <div className="border rounded-md">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[150px]">System (系統)</TableHead>
                                <TableHead className="w-[120px]">Edition (版本)</TableHead>
                                <TableHead className="w-[100px]">Mandays (人日)</TableHead>
                                <TableHead className="w-[200px]">Approval (審批)</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {project.systemAssignments.map(assignment => {
                                const systemHead = assignment.system.divisionHead;
                                return (
                                    <React.Fragment key={assignment.id}>
                                        <TableRow className="bg-muted/5">
                                            <TableCell className="font-medium align-top">
                                                {assignment.system.code}
                                            </TableCell>
                                            <TableCell className="align-top">
                                                 {getMonthName(assignment.editionMonth)} {assignment.editionYear}
                                            </TableCell>
                                            <TableCell className="align-top">
                                                 {(assignment.insiderMandays || 0) + (assignment.outsiderMandays || 0)}
                                            </TableCell>
                                            <TableCell className="align-top text-xs">
                                                Head: {systemHead.name}
                                            </TableCell>
                                        </TableRow>
                                        <TableRow>
                                            <TableCell colSpan={4} className="p-2 pb-4">
                                                <div className="flex flex-wrap gap-x-6 gap-y-2 pl-4">
                                                    {[
                                                        { key: 'newSystem', label: '新系統 (New)' },
                                                        { key: 'technicalProd', label: '技術性投產 (Tech)' },
                                                        { key: 'conversion', label: '轉換 (Conv)' },
                                                        { key: 'specialOp', label: '特殊作業 (Special)' },
                                                        { key: 'online', label: '聯機 (Online)' },
                                                        { key: 'batch', label: '批處理 (Batch)' },
                                                        { key: 'customerFacing', label: '對客 (Client)' },
                                                        { key: 'report', label: '報表 (Report)' },
                                                        { key: 'aml', label: '反洗錢 (AML)' },
                                                        { key: 'rpaHk', label: 'RPA-HK' },
                                                    ].map((item: any) => (
                                                        <div key={item.key} className="flex items-center space-x-2">
                                                            <Checkbox 
                                                                id={`${assignment.id}-${item.key}`}
                                                                checked={projectFormData.assignmentFlags[assignment.id]?.[item.key as keyof typeof projectFormData.assignmentFlags[string]] as boolean}
                                                                onCheckedChange={(checked) => {
                                                                    const newFlags = { ...projectFormData.assignmentFlags }
                                                                    if (!newFlags[assignment.id]) newFlags[assignment.id] = {} as any
                                                                    // @ts-ignore
                                                                    newFlags[assignment.id][item.key] = checked
                                                                    setProjectFormData({...projectFormData, assignmentFlags: newFlags})
                                                                }}
                                                            />
                                                            <label htmlFor={`${assignment.id}-${item.key}`} className="text-xs cursor-pointer">
                                                                {item.label}
                                                            </label>
                                                        </div>
                                                    ))}
                                                </div>
                                                <div className="mt-4 pl-4 space-y-2">
                                                    <Label htmlFor={`contingency-${assignment.id}`}>應急預案 (Contingency Plan)</Label>
                                                    <Textarea 
                                                        id={`contingency-${assignment.id}`}
                                                        placeholder="Enter contingency plan details... (輸入應急預案詳情...)"
                                                        value={projectFormData.assignmentFlags[assignment.id]?.contingencyPlan || ''}
                                                        onChange={(e) => {
                                                            const newFlags = { ...projectFormData.assignmentFlags }
                                                            if (!newFlags[assignment.id]) newFlags[assignment.id] = {} as any
                                                            // @ts-ignore
                                                            newFlags[assignment.id].contingencyPlan = e.target.value
                                                            setProjectFormData({...projectFormData, assignmentFlags: newFlags})
                                                        }}
                                                        className="min-h-[60px]"
                                                    />
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    </React.Fragment>
                                )
                            })}
                        </TableBody>
                    </Table>
                </div>
             </div>

          </div>

          <DialogFooter>
             <Button variant="outline" onClick={() => setShowSubmissionForm(false)}>Cancel (取消)</Button>
             <Button onClick={handleConfirmSubmit}>Confirm & Submit (確認並提交)</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Late Warning Dialog */}
      <Dialog open={showLateWarningDialog} onOpenChange={setShowLateWarningDialog}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle className="text-destructive flex items-center gap-2">
                    <AlertCircle className="h-5 w-5" />
                    偵測到逾期提交 (Late Submissions Detected)
                </DialogTitle>
                <div className="text-sm text-muted-foreground">
                    以下任務已過截止日期。這將需要特別審批 (處主管及副總)。
                    (The following assignments are past their edition deadline. This will require special approvals.)
                </div>
            </DialogHeader>
            <div className="py-2">
                <ul className="list-disc pl-5 text-sm space-y-1">
                    {lateWarningAssignments.map(a => (
                        <li key={a.id}>
                            <span className="font-semibold">{a.system.code}</span> - {getMonthName(a.editionMonth)} {a.editionYear}
                        </li>
                    ))}
                </ul>
                <p className="text-sm text-muted-foreground mt-4">
                    您仍要繼續發送這些任務給配合系統嗎？ (Do you still want to proceed?)
                </p>
            </div>
            <DialogFooter>
                <Button variant="outline" onClick={() => setShowLateWarningDialog(false)}>取消 (Cancel)</Button>
                <Button variant="destructive" onClick={() => {
                    setShowLateWarningDialog(false)
                    processSendToOwners()
                }}>仍要繼續 (Proceed Anyway)</Button>
            </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Submit Result Dialog */}
      <Dialog open={showSubmitDialog} onOpenChange={setShowSubmitDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {submissionResult?.success ? '提交成功 (Submission Successful)' : '需採取行動 (Action Required)'}
            </DialogTitle>
          </DialogHeader>
          {submissionResult && (
            <div className="py-4">
              {submissionResult.success ? (
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-8 w-8 text-accent" />
                  <div>
                    <p className="font-medium">項目已提交至質量管理審核。</p>
                    <p className="text-sm text-muted-foreground">所有需求皆為大版投產月份且未逾期。</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {submissionResult.lateSubmissions.length > 0 && (
                    <div className="rounded-lg bg-destructive/10 p-3">
                      <p className="font-medium text-destructive mb-2">逾期提交 (Late Submissions)</p>
                      <ul className="text-sm space-y-1">
                        {submissionResult.lateSubmissions.map((item, i) => (
                          <li key={i} className="text-muted-foreground">- {item}</li>
                        ))}
                      </ul>
                      <p className="text-xs text-muted-foreground mt-2">
                        需處主管及副總審批。(Requires Division Head and DGM approval.)
                      </p>
                    </div>
                  )}
                  {submissionResult.nonStandardMonths.length > 0 && (
                    <div className="rounded-lg bg-warning/10 p-3">
                      <p className="font-medium text-warning-foreground mb-2">集中版月份 (Concentrated Edition Months)</p>
                      <ul className="text-sm space-y-1">
                        {submissionResult.nonStandardMonths.map((item, i) => (
                          <li key={i} className="text-muted-foreground">- {item}</li>
                        ))}
                      </ul>
                      <p className="text-xs text-muted-foreground mt-2">
                        需處主管審批。(Requires Division Head approval.)
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button onClick={() => setShowSubmitDialog(false)}>
              {submissionResult?.success ? '完成 (Done)' : '了解 (Understood)'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Deletion (確認刪除)</DialogTitle>
             <div className="text-sm text-muted-foreground">
                Are you sure you want to remove this system assignment?
                (您確定要刪除此系統任務嗎？)
             </div>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>Cancel (取消)</Button>
            <Button variant="destructive" onClick={() => {
              if (assignmentToDelete) {
                handleRemoveAssignment(assignmentToDelete)
                setAssignmentToDelete(null)
              }
              setShowDeleteDialog(false)
            }}>Delete (刪除)</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
