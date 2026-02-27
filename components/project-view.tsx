"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { 
  ArrowLeft, 
  FolderOpen, 
  Users, 
  Calendar, 
  Edit3, 
  Save, 
  CheckCircle, 
  Plus, 
  Trash2,
  ChevronDown,
  ChevronRight,
  Layers,
  Target,
  BookOpen,
  Settings,
  Filter,
  Eye,
  Send,
  Tag
} from "lucide-react"
import { 
  type User, 
  type Project, 
  type Initiative,
  type Epic,
  type UserStory,
  type SystemAssignment,
  createEmptyInitiative,
  createEmptyEpic,
  createEmptyUserStory,
  getMonthName,
  getMonthNameCn,
  isStandardMonth,
  mockSystems
} from "@/lib/sdlc-store"
import { useRequirements } from "@/components/requirements-context"

interface ProjectViewProps {
  currentUser: User
}

const statusConfig: Record<string, { label: string; labelCn: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  draft: { label: "Draft", labelCn: "草稿", variant: "secondary" },
  requirements_review: { label: "Requirements Review", labelCn: "需求審核中", variant: "default" },
  requirements_finalized: { label: "Requirements Finalized", labelCn: "需求已確認", variant: "default" },
  design: { label: "In Design", labelCn: "設計中", variant: "default" },
  pending_system_response: { label: "Awaiting System Response", labelCn: "待系統回覆", variant: "default" },
  pending_user_review: { label: "User Review", labelCn: "用戶確認中", variant: "default" },
  pending_approval: { label: "Pending Approval", labelCn: "待審批", variant: "default" },
  pending_qm_review: { label: "QM Review", labelCn: "QM審核中", variant: "default" },
  approved: { label: "Approved", labelCn: "已批准", variant: "default" },
  in_development: { label: "In Development", labelCn: "開發中", variant: "default" },
  rejected: { label: "Rejected", labelCn: "已拒絕", variant: "destructive" },
}

export function ProjectView({ currentUser }: ProjectViewProps) {
  const { projects, updateProject, finalizeRequirements } = useRequirements()
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)

  // Filter projects based on user role
  const visibleProjects = projects.filter(p => {
    if (currentUser.role === 'it_pm') return p.pm.id === currentUser.id
    if (currentUser.role === 'business_user') return p.requirements.some(r => r.submittedBy.id === currentUser.id)
    if (currentUser.role === 'qm') return ['pending_qm_review', 'approved', 'rejected'].includes(p.status)
    return false
  })

  if (selectedProject) {
    return (
      <ProjectDetail 
        project={selectedProject}
        currentUser={currentUser}
        onBack={() => setSelectedProject(null)}
        onUpdate={(updates) => {
          updateProject(selectedProject.id, updates)
          setSelectedProject({ ...selectedProject, ...updates })
        }}
      />
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-foreground">Projects (項目)</h2>
        <p className="text-muted-foreground">View and collaborate on active projects (查看和協作進行中的項目)</p>
      </div>

      {visibleProjects.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FolderOpen className="h-12 w-12 text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-medium text-foreground">No projects yet (暫無項目)</h3>
            <p className="mt-2 text-center text-sm text-muted-foreground">
              {currentUser.role === 'qm' 
                ? 'Projects will appear here once submitted for QM review. (項目將在提交給 QM 審核後顯示於此。)'
                : 'Projects will appear here once IT PMs accept requirements and create them. (項目將在 IT 主責接受需求並建立項目後顯示於此。)'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {visibleProjects.map(project => {
            const status = statusConfig[project.status] || { label: project.status, labelCn: project.status, variant: 'secondary' as const }
            const type = project.requirements[0]?.type
            const typeLabels: Record<string, string> = {
                'it_project': 'IT專項',
                'non_it_project': '非IT專項',
                'bug_fix': '故障修改',
                'non_logical': '非邏輯性修改'
            }
            
            return (
              <Card 
                key={project.id}
                className="cursor-pointer transition-colors hover:bg-muted/50"
                onClick={() => setSelectedProject(project)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                        <CardTitle className="text-lg">{project.name}</CardTitle>
                        {type && <Badge variant="outline" className="text-xs font-normal">{typeLabels[type] || type}</Badge>}
                    </div>
                    <Badge variant={status.variant}>{status.labelCn}</Badge>
                  </div>
                  <CardDescription className="line-clamp-2 mt-2">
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
                      <Calendar className="h-4 w-4" />
                      <span>Created (建立): {project.createdAt.toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Layers className="h-4 w-4" />
                      <span>{project.requirements.length} Requirement(s) (需求)</span>
                    </div>
                    {project.systemAssignments.length > 0 && (
                      <div className="flex items-center gap-2">
                        <Settings className="h-4 w-4" />
                        <span>{project.systemAssignments.length} System Assignment(s) (系統分派)</span>
                      </div>
                    )}
                    {( (project.editionRefs?.length ?? 0) > 0 || project.editionNumber) && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {(project.editionRefs && project.editionRefs.length > 0 ? project.editionRefs : [project.editionNumber]).filter(Boolean).map(ref => (
                          <Badge key={ref} variant="outline" className="font-mono text-xs">{ref}</Badge>
                        ))}
                      </div>
                    )}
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

interface ProjectDetailProps {
  project: Project
  currentUser: User
  onBack: () => void
  onUpdate: (updates: Partial<Project>) => void
}

function ProjectDetail({ project, currentUser, onBack, onUpdate }: ProjectDetailProps) {
  const { finalizeRequirements, submitToQm, approveProject, rejectProject, addNotification, deleteAssignmentsForMonth } = useRequirements()
  const [isEditing, setIsEditing] = useState(false)
  const [editedName, setEditedName] = useState(project.name)
  const [editedDescription, setEditedDescription] = useState(project.description)
  const [editedRequirements, setEditedRequirements] = useState(project.requirements)
  const [expandedInitiatives, setExpandedInitiatives] = useState<Set<string>>(new Set())
  const [expandedEpics, setExpandedEpics] = useState<Set<string>>(new Set())
  const [activeTab, setActiveTab] = useState("overview")
  const [filterSystem, setFilterSystem] = useState<string>("all")
  const [deleteMonthConfirm, setDeleteMonthConfirm] = useState<{month: number, year: number} | null>(null)

  const status = statusConfig[project.status] || { label: project.status, labelCn: project.status, variant: 'secondary' as const }
  
  const canEdit = (currentUser.role === 'it_pm' || 
    project.requirements.some(r => r.submittedBy.id === currentUser.id)) &&
    project.status === 'requirements_review'
    
  const canFinalize = canEdit && project.status === 'requirements_review'
  const canReviewAsUser = currentUser.role === 'business_user' && project.status === 'pending_user_review'
  const isQmReview = currentUser.role === 'qm' && project.status === 'pending_qm_review'

  const toggleInitiative = (id: string) => {
    setExpandedInitiatives(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleEpic = (id: string) => {
    setExpandedEpics(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const handleSave = () => {
    onUpdate({
      name: editedName,
      description: editedDescription,
      requirements: editedRequirements
    })
    setIsEditing(false)
  }

  const handleFinalizeRequirements = () => {
    finalizeRequirements(project.id)
    onUpdate({ status: 'requirements_finalized' })
  }
  
  const handleUserConfirm = () => {
    addNotification({
      type: 'project_submitted',
      message: `Business user confirmed project "${project.name}" for submission`,
      messageCn: `業務用戶已確認項目「${project.name}」可提交`,
      recipients: [project.pm]
    })
  }

  const handleQmApprove = () => {
    approveProject(project.id)
    onUpdate({ status: 'approved' })
  }

  const handleQmReject = () => {
    rejectProject(project.id, 'QM review failed')
    onUpdate({ status: 'rejected' })
  }

  // Initiative management
  const addInitiative = (reqIndex: number) => {
    const newInit = createEmptyInitiative()
    const updated = [...editedRequirements]
    updated[reqIndex] = {
      ...updated[reqIndex],
      initiatives: [...updated[reqIndex].initiatives, newInit]
    }
    setEditedRequirements(updated)
    setExpandedInitiatives(prev => new Set([...prev, newInit.id]))
  }

  const updateInitiative = (reqIndex: number, initId: string, updates: Partial<Initiative>) => {
    const updated = [...editedRequirements]
    updated[reqIndex] = {
      ...updated[reqIndex],
      initiatives: updated[reqIndex].initiatives.map(init =>
        init.id === initId ? { ...init, ...updates } : init
      )
    }
    setEditedRequirements(updated)
  }

  const removeInitiative = (reqIndex: number, initId: string) => {
    const updated = [...editedRequirements]
    updated[reqIndex] = {
      ...updated[reqIndex],
      initiatives: updated[reqIndex].initiatives.filter(init => init.id !== initId)
    }
    setEditedRequirements(updated)
  }

  // Epic management
  const addEpic = (reqIndex: number, initId: string) => {
    const newEpic = createEmptyEpic()
    const updated = [...editedRequirements]
    updated[reqIndex] = {
      ...updated[reqIndex],
      initiatives: updated[reqIndex].initiatives.map(init =>
        init.id === initId ? { ...init, epics: [...init.epics, newEpic] } : init
      )
    }
    setEditedRequirements(updated)
    setExpandedEpics(prev => new Set([...prev, newEpic.id]))
  }

  const updateEpic = (reqIndex: number, initId: string, epicId: string, updates: Partial<Epic>) => {
    const updated = [...editedRequirements]
    updated[reqIndex] = {
      ...updated[reqIndex],
      initiatives: updated[reqIndex].initiatives.map(init =>
        init.id === initId 
          ? { ...init, epics: init.epics.map(epic => epic.id === epicId ? { ...epic, ...updates } : epic) }
          : init
      )
    }
    setEditedRequirements(updated)
  }

  const removeEpic = (reqIndex: number, initId: string, epicId: string) => {
    const updated = [...editedRequirements]
    updated[reqIndex] = {
      ...updated[reqIndex],
      initiatives: updated[reqIndex].initiatives.map(init =>
        init.id === initId 
          ? { ...init, epics: init.epics.filter(epic => epic.id !== epicId) }
          : init
      )
    }
    setEditedRequirements(updated)
  }

  const handleDeleteMonth = () => {
    if (deleteMonthConfirm) {
        deleteAssignmentsForMonth(project.id, deleteMonthConfirm.month, deleteMonthConfirm.year)
        setDeleteMonthConfirm(null)
    }
  }

  // User Story management
  const addUserStory = (reqIndex: number, initId: string, epicId: string) => {
    const updated = [...editedRequirements]
    updated[reqIndex] = {
      ...updated[reqIndex],
      initiatives: updated[reqIndex].initiatives.map(init =>
        init.id === initId 
          ? { 
              ...init, 
              epics: init.epics.map(epic => 
                epic.id === epicId 
                  ? { ...epic, userStories: [...epic.userStories, createEmptyUserStory()] }
                  : epic
              )
            }
          : init
      )
    }
    setEditedRequirements(updated)
  }

  const updateUserStory = (reqIndex: number, initId: string, epicId: string, storyId: string, updates: Partial<UserStory>) => {
    const updated = [...editedRequirements]
    updated[reqIndex] = {
      ...updated[reqIndex],
      initiatives: updated[reqIndex].initiatives.map(init =>
        init.id === initId 
          ? { 
              ...init, 
              epics: init.epics.map(epic => 
                epic.id === epicId 
                  ? { ...epic, userStories: epic.userStories.map(story => story.id === storyId ? { ...story, ...updates } : story) }
                  : epic
              )
            }
          : init
      )
    }
    setEditedRequirements(updated)
  }

  const removeUserStory = (reqIndex: number, initId: string, epicId: string, storyId: string) => {
    const updated = [...editedRequirements]
    updated[reqIndex] = {
      ...updated[reqIndex],
      initiatives: updated[reqIndex].initiatives.map(init =>
        init.id === initId 
          ? { 
              ...init, 
              epics: init.epics.map(epic => 
                epic.id === epicId 
                  ? { ...epic, userStories: epic.userStories.filter(story => story.id !== storyId) }
                  : epic
              )
            }
          : init
      )
    }
    setEditedRequirements(updated)
  }

  // Group assignments by month
  const assignmentsByMonth = project.systemAssignments.reduce((acc, a) => {
    const key = `${a.editionYear}-${a.editionMonth.toString().padStart(2, '0')}`
    if (!acc[key]) acc[key] = { month: a.editionMonth, year: a.editionYear, assignments: [] }
    acc[key].assignments.push(a)
    return acc
  }, {} as Record<string, { month: number; year: number; assignments: SystemAssignment[] }>)

  // Get unique systems for filter
  const involvedSystems = [...new Set(project.systemAssignments.map(a => a.system.code))]

  // Filter assignments by system
  const filteredAssignments = filterSystem === 'all' 
    ? project.systemAssignments 
    : project.systemAssignments.filter(a => a.system.code === filterSystem)

  // Calculate totals
  const totalInsiderMandays = project.systemAssignments
    .filter(a => a.status === 'accepted')
    .reduce((sum, a) => sum + (a.insiderMandays || 0), 0)
  const totalOutsiderMandays = project.systemAssignments
    .filter(a => a.status === 'accepted')
    .reduce((sum, a) => sum + (a.outsiderMandays || 0), 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-semibold text-foreground">{project.name}</h2>
            <Badge variant={status.variant}>{status.label} ({status.labelCn})</Badge>
            {project.requirements[0]?.type && (
                <Badge variant="outline">
                    {{
                        'it_project': 'IT專項',
                        'non_it_project': '非IT專項',
                        'bug_fix': '故障修改',
                        'non_logical': '非邏輯性修改'
                    }[project.requirements[0].type] || project.requirements[0].type}
                </Badge>
            )}
            {project.editionNumber && (
              <Badge variant="outline">{project.editionNumber}</Badge>
            )}
          </div>
          <p className="text-muted-foreground">PM: {project.pm.name} ({project.pm.nameCn})</p>
        </div>
        <div className="flex gap-2">
          {canEdit && (
            <>
              {isEditing ? (
                <>
                  <Button variant="outline" onClick={() => setIsEditing(false)}>Cancel (取消)</Button>
                  <Button onClick={handleSave} className="gap-1">
                    <Save className="h-4 w-4" />
                    Save Changes (儲存變更)
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="outline" onClick={() => setIsEditing(true)} className="gap-1">
                    <Edit3 className="h-4 w-4" />
                    Edit (編輯)
                  </Button>
                  <Button onClick={handleFinalizeRequirements} className="gap-1">
                    <CheckCircle className="h-4 w-4" />
                    Finalize Requirements (確認需求)
                  </Button>
                </>
              )}
            </>
          )}
          {canReviewAsUser && (
            <Button onClick={handleUserConfirm} className="gap-1">
              <CheckCircle className="h-4 w-4" />
              Confirm & Allow Submission (確認並允許提交)
            </Button>
          )}
          {isQmReview && (
            <>
              <Button variant="outline" onClick={handleQmReject} className="gap-1 border-destructive text-destructive hover:bg-destructive/10 bg-transparent">
                Reject (拒絕)
              </Button>
              <Button onClick={handleQmApprove} className="gap-1">
                <CheckCircle className="h-4 w-4" />
                Approve (批准)
              </Button>
            </>
          )}
        </div>
      </div>

      {canEdit && project.status === 'requirements_review' && (
        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="py-4">
            <div className="flex items-center gap-3">
              <Edit3 className="h-5 w-5 text-primary" />
              <div>
                <p className="font-medium text-foreground">Collaborative Review Mode (協作審核模式)</p>
                <p className="text-sm text-muted-foreground">
                  Both the business user and IT PM can edit this page to finalize requirements together.
                  (業務用戶和 IT 主責均可編輯此頁面以共同確認需求。)
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {canReviewAsUser && (
        <Card className="border-accent/30 bg-accent/5">
          <CardContent className="py-4">
            <div className="flex items-center gap-3">
              <Eye className="h-5 w-5 text-accent" />
              <div>
                <p className="font-medium text-foreground">Review Mode (審核模式)</p>
                <p className="text-sm text-muted-foreground">
                  Please review the project details, system assignments, and mandays before confirming.
                  (請在確認前審核項目詳情、系統分派和人日。)
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview (概覽)</TabsTrigger>
          <TabsTrigger value="requirements">Requirements (需求)</TabsTrigger>
          {project.systemAssignments.length > 0 && (
            <>
              <TabsTrigger value="by-month">By Edition Month (按版本月份)</TabsTrigger>
              <TabsTrigger value="by-system">By System (按系統)</TabsTrigger>
              <TabsTrigger value="summary">Summary (摘要)</TabsTrigger>
            </>
          )}
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Project Details (項目詳情)</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {isEditing ? (
                    <>
                      <div className="space-y-2">
                        <Label>Project Name (項目名稱)</Label>
                        <Input 
                          value={editedName}
                          onChange={(e) => setEditedName(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Description (描述)</Label>
                        <Textarea 
                          value={editedDescription}
                          onChange={(e) => setEditedDescription(e.target.value)}
                          rows={4}
                        />
                      </div>
                    </>
                  ) : (
                    <>
                      <div>
                        <p className="text-sm text-muted-foreground">Project Name (項目名稱)</p>
                        <p className="font-medium text-foreground">{project.name}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Description (描述)</p>
                        <p className="text-foreground whitespace-pre-wrap">{project.description}</p>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Project Info (項目資訊)</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Project Manager (IT主責)</p>
                      <p className="font-medium text-foreground">
                        {project.pm.name} ({project.pm.nameCn})
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Created (建立日期)</p>
                      <p className="font-medium text-foreground">
                        {project.createdAt.toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Layers className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Requirements (需求數)</p>
                      <p className="font-medium text-foreground">{project.requirements.length}</p>
                    </div>
                  </div>
                  {project.systemAssignments.length > 0 && (
                    <div className="flex items-center gap-3">
                      <Settings className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-xs text-muted-foreground">System Assignments (系統分派數)</p>
                        <p className="font-medium text-foreground">{project.systemAssignments.length}</p>
                      </div>
                    </div>
                  )}
                  {( (project.editionRefs?.length ?? 0) > 0 || project.editionNumber) && (
                    <div className="flex items-start gap-3">
                      <Tag className="h-4 w-4 mt-0.5 text-muted-foreground" />
                      <div>
                        <p className="text-xs text-muted-foreground">Edition # (版本號)</p>
                        <div className="flex flex-wrap gap-1 mt-1">
                            {(project.editionRefs && project.editionRefs.length > 0 ? project.editionRefs : [project.editionNumber]).filter(Boolean).map(ref => (
                              <Badge key={ref} variant="outline" className="font-mono text-xs">{ref}</Badge>
                            ))}
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {project.systemAssignments.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Mandays Summary (人日統計)</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Insider (內部)</span>
                      <span className="font-semibold">{totalInsiderMandays} days</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Outsider (外部)</span>
                      <span className="font-semibold">{totalOutsiderMandays} days</span>
                    </div>
                    <div className="border-t pt-4 flex items-center justify-between">
                      <span className="font-medium">Total</span>
                      <span className="font-semibold text-primary">{totalInsiderMandays + totalOutsiderMandays} days</span>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="requirements" className="space-y-6">
          {editedRequirements.map((req, reqIndex) => (
            <Card key={req.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle>{req.title}</CardTitle>
                    <CardDescription>
                      Submitted by (提交者): {req.submittedBy.name} ({req.submittedBy.nameCn})
                    </CardDescription>
                  </div>
                  {isEditing && (
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => addInitiative(reqIndex)}
                      className="gap-1"
                    >
                      <Plus className="h-4 w-4" />
                      Add Initiative (新增戰略主題)
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-muted-foreground">{req.description}</p>

                {req.initiatives.length > 0 && (
                  <div className="space-y-4">
                    <h4 className="flex items-center gap-2 font-semibold text-foreground">
                      <Layers className="h-4 w-4" />
                      Initiatives (戰略主題)
                    </h4>
                    {req.initiatives.map((initiative, initIndex) => (
                      <Collapsible 
                        key={initiative.id}
                        open={expandedInitiatives.has(initiative.id)}
                        onOpenChange={() => toggleInitiative(initiative.id)}
                      >
                        <Card className="bg-muted/30">
                          <CardHeader className="pb-2">
                            <div className="flex items-center justify-between">
                              <CollapsibleTrigger className="flex items-center gap-2 text-left">
                                {expandedInitiatives.has(initiative.id) 
                                  ? <ChevronDown className="h-4 w-4" />
                                  : <ChevronRight className="h-4 w-4" />
                                }
                                <span className="font-medium text-primary">
                                  Initiative {initIndex + 1}: {initiative.title || "Untitled"}
                                </span>
                              </CollapsibleTrigger>
                              {isEditing && (
                                <Button 
                                  variant="ghost" 
                                  size="icon"
                                  className="h-8 w-8 text-muted-foreground hover:text-destructive"
                                  onClick={() => removeInitiative(reqIndex, initiative.id)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              )}
                            </div>
                          </CardHeader>
                          <CollapsibleContent>
                            <CardContent className="space-y-4 pt-0">
                              {isEditing ? (
                                <>
                                  <div className="space-y-2">
                                    <Label>Title (標題)</Label>
                                    <Input 
                                      value={initiative.title}
                                      onChange={(e) => updateInitiative(reqIndex, initiative.id, { title: e.target.value })}
                                    />
                                  </div>
                                  <div className="space-y-2">
                                    <Label>Description (描述)</Label>
                                    <Textarea 
                                      value={initiative.description}
                                      onChange={(e) => updateInitiative(reqIndex, initiative.id, { description: e.target.value })}
                                      rows={2}
                                    />
                                  </div>
                                  <Button 
                                    variant="outline" 
                                    size="sm"
                                    onClick={() => addEpic(reqIndex, initiative.id)}
                                    className="gap-1"
                                  >
                                    <Plus className="h-4 w-4" />
                                    Add Epic (新增史詩)
                                  </Button>
                                </>
                              ) : (
                                <>
                                  <p className="text-sm text-muted-foreground">{initiative.description}</p>
                                </>
                              )}

                              {/* Epics */}
                              {initiative.epics.length > 0 && (
                                <div className="space-y-3 pl-4 border-l-2 border-border">
                                  {initiative.epics.map((epic, epicIndex) => (
                                    <Collapsible
                                      key={epic.id}
                                      open={expandedEpics.has(epic.id)}
                                      onOpenChange={() => toggleEpic(epic.id)}
                                    >
                                      <div className="rounded-lg bg-background p-3">
                                        <div className="flex items-center justify-between">
                                          <CollapsibleTrigger className="flex items-center gap-2 text-left">
                                            {expandedEpics.has(epic.id) 
                                              ? <ChevronDown className="h-3 w-3" />
                                              : <ChevronRight className="h-3 w-3" />
                                            }
                                            <Target className="h-4 w-4 text-accent" />
                                            <span className="font-medium text-sm">
                                              Epic {epicIndex + 1}: {epic.title || "Untitled"}
                                            </span>
                                          </CollapsibleTrigger>
                                          {isEditing && (
                                            <Button 
                                              variant="ghost" 
                                              size="icon"
                                              className="h-6 w-6 text-muted-foreground hover:text-destructive"
                                              onClick={() => removeEpic(reqIndex, initiative.id, epic.id)}
                                            >
                                              <Trash2 className="h-3 w-3" />
                                            </Button>
                                          )}
                                        </div>
                                        <CollapsibleContent>
                                          <div className="mt-3 space-y-3">
                                            {isEditing ? (
                                              <>
                                                <div className="space-y-2">
                                                  <Label className="text-xs">Title (標題)</Label>
                                                  <Input 
                                                    value={epic.title}
                                                    onChange={(e) => updateEpic(reqIndex, initiative.id, epic.id, { title: e.target.value })}
                                                    className="h-8 text-sm"
                                                  />
                                                </div>
                                                <div className="space-y-2">
                                                  <Label className="text-xs">Description (描述)</Label>
                                                  <Textarea 
                                                    value={epic.description}
                                                    onChange={(e) => updateEpic(reqIndex, initiative.id, epic.id, { description: e.target.value })}
                                                    rows={2}
                                                    className="text-sm"
                                                  />
                                                </div>
                                                <Button 
                                                  variant="outline" 
                                                  size="sm"
                                                  onClick={() => addUserStory(reqIndex, initiative.id, epic.id)}
                                                  className="gap-1 h-7 text-xs"
                                                >
                                                  <Plus className="h-3 w-3" />
                                                  Add User Story (新增用戶故事)
                                                </Button>
                                              </>
                                            ) : (
                                              <p className="text-xs text-muted-foreground">{epic.description}</p>
                                            )}

                                            {/* User Stories */}
                                            {epic.userStories.length > 0 && (
                                              <div className="space-y-2 pl-3 border-l border-border">
                                                {epic.userStories.map((story, storyIndex) => (
                                                  <div key={story.id} className="rounded bg-muted/50 p-2">
                                                    <div className="flex items-center justify-between mb-1">
                                                      <div className="flex items-center gap-2">
                                                        <BookOpen className="h-3 w-3 text-muted-foreground" />
                                                        <span className="text-xs font-medium">
                                                          Story {storyIndex + 1} (用戶故事 {storyIndex + 1})
                                                        </span>
                                                        <Badge variant={
                                                          story.priority === 'high' ? 'destructive' :
                                                          story.priority === 'medium' ? 'default' : 'secondary'
                                                        } className="text-xs h-4 px-1">
                                                          {story.priority}
                                                        </Badge>
                                                      </div>
                                                      {isEditing && (
                                                        <Button 
                                                          variant="ghost" 
                                                          size="icon"
                                                          className="h-5 w-5 text-muted-foreground hover:text-destructive"
                                                          onClick={() => removeUserStory(reqIndex, initiative.id, epic.id, story.id)}
                                                        >
                                                          <Trash2 className="h-3 w-3" />
                                                        </Button>
                                                      )}
                                                    </div>
                                                    {isEditing ? (
                                                      <div className="space-y-2">
                                                        <Input 
                                                          value={story.title}
                                                          onChange={(e) => updateUserStory(reqIndex, initiative.id, epic.id, story.id, { title: e.target.value })}
                                                          placeholder="Story title (用戶故事標題)"
                                                          className="h-7 text-xs"
                                                        />
                                                        <Textarea 
                                                          value={story.description}
                                                          onChange={(e) => updateUserStory(reqIndex, initiative.id, epic.id, story.id, { description: e.target.value })}
                                                          placeholder="As a... I want... So that... (作為... 我想要... 以便...)"
                                                          rows={2}
                                                          className="text-xs"
                                                        />
                                                        <Select 
                                                          value={story.priority}
                                                          onValueChange={(v) => updateUserStory(reqIndex, initiative.id, epic.id, story.id, { priority: v as 'high' | 'medium' | 'low' })}
                                                        >
                                                          <SelectTrigger className="h-7 text-xs">
                                                            <SelectValue />
                                                          </SelectTrigger>
                                                          <SelectContent>
                                                            <SelectItem value="high">High (高)</SelectItem>
                                                            <SelectItem value="medium">Medium (中)</SelectItem>
                                                            <SelectItem value="low">Low (低)</SelectItem>
                                                          </SelectContent>
                                                        </Select>
                                                      </div>
                                                    ) : (
                                                      <>
                                                        <p className="text-xs font-medium">{story.title}</p>
                                                        <p className="text-xs text-muted-foreground mt-1">{story.description}</p>
                                                      </>
                                                    )}
                                                  </div>
                                                ))}
                                              </div>
                                            )}
                                          </div>
                                        </CollapsibleContent>
                                      </div>
                                    </Collapsible>
                                  ))}
                                </div>
                              )}
                            </CardContent>
                          </CollapsibleContent>
                        </Card>
                      </Collapsible>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        {project.systemAssignments.length > 0 && (
          <>
            <TabsContent value="by-month" className="space-y-4">
              <h3 className="text-lg font-semibold text-foreground">By Edition Month (按版本月份)</h3>
              
              <div className="grid gap-4 md:grid-cols-2">
                {Object.entries(assignmentsByMonth)
                  .sort(([a], [b]) => a.localeCompare(b))
                  .map(([key, { month, year, assignments }]) => {
                    const isAllDeleted = assignments.every(a => a.status === 'deleted')
                    const canDelete = currentUser.role === 'it_pm' && project.status === 'approved' && !isAllDeleted

                    return (
                    <Card key={key} className={`${isStandardMonth(month) ? 'border-accent/50' : ''} ${isAllDeleted ? 'opacity-60 border-destructive/20 bg-muted/20' : ''}`}>
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-base flex items-center gap-2">
                            {getMonthName(month)} {year} ({getMonthNameCn(month)})
                            {isAllDeleted && <Badge variant="destructive" className="text-[10px]">Deleted</Badge>}
                          </CardTitle>
                          <div className="flex items-center gap-2">
                              {isStandardMonth(month) ? (
                                <Badge variant="secondary">Standard (大版投產)</Badge>
                              ) : (
                                <Badge variant="outline" className="border-warning text-warning-foreground">Non-standard (集中版)</Badge>
                              )}
                              {canDelete && (
                                <Button 
                                    variant="ghost" 
                                    size="sm" 
                                    className="h-6 w-6 p-0 text-muted-foreground hover:text-destructive"
                                    onClick={() => setDeleteMonthConfirm({ month, year })}
                                >
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                              )}
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Epics (史詩)</TableHead>
                              <TableHead>System (系統)</TableHead>
                              <TableHead className="text-right">Insider (內部)</TableHead>
                              <TableHead className="text-right">Outsider (外部)</TableHead>
                              <TableHead className="text-right">Total (總計)</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {assignments.map(a => {
                              const req = project.requirements.find(r => r.id === a.requirementId)
                              const epicTitles = a.epicIds?.map(eid => {
                                  const epic = req?.initiatives.flatMap(i => i.epics).find(e => e.id === eid)
                                  return epic?.title
                              }).filter(Boolean).join(', ')

                              return (
                                <TableRow key={a.id} className={a.status === 'deleted' ? 'line-through text-muted-foreground' : ''}>
                                  <TableCell className="font-medium">
                                      {epicTitles || req?.title || 'No Epic'}
                                  </TableCell>
                                  <TableCell>{a.system.code}</TableCell>
                                  <TableCell className="text-right">
                                    {a.status === 'accepted' || (a.status as any) === 'deleted' ? (a.insiderMandays || 0) : '-'}
                                  </TableCell>
                                  <TableCell className="text-right">
                                    {a.status === 'accepted' || (a.status as any) === 'deleted' ? (a.outsiderMandays || 0) : '-'}
                                  </TableCell>
                                  <TableCell className="text-right font-semibold">
                                    {a.status === 'accepted' || (a.status as any) === 'deleted' 
                                      ? (a.insiderMandays || 0) + (a.outsiderMandays || 0)
                                      : '-'}
                                  </TableCell>
                                </TableRow>
                              )
                            })}
                          </TableBody>
                        </Table>
                      </CardContent>
                    </Card>
                    )
                  })}
              </div>
            </TabsContent>

            <TabsContent value="by-system" className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-foreground">By System (按系統)</h3>
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-muted-foreground" />
                  <Select value={filterSystem} onValueChange={setFilterSystem}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Filter by system (按系統篩選)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Systems (所有系統)</SelectItem>
                      {involvedSystems.map(code => {
                        const system = mockSystems.find(s => s.code === code)
                        return (
                          <SelectItem key={code} value={code}>
                            {code} - {system?.nameCn}
                          </SelectItem>
                        )
                      })}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="grid gap-4 md:grid-cols-2">
                {involvedSystems
                  .filter(code => filterSystem === 'all' || filterSystem === code)
                  .map(code => {
                    const system = mockSystems.find(s => s.code === code)
                    const sysAssignments = project.systemAssignments.filter(a => a.system.code === code)
                    const sysInsider = sysAssignments.filter(a => a.status === 'accepted').reduce((sum, a) => sum + (a.insiderMandays || 0), 0)
                    const sysOutsider = sysAssignments.filter(a => a.status === 'accepted').reduce((sum, a) => sum + (a.outsiderMandays || 0), 0)
                    
                    return (
                      <Card key={code}>
                        <CardHeader className="pb-3">
                          <CardTitle className="text-base">{code} - {system?.name}</CardTitle>
                          <CardDescription>{system?.nameCn} | Owner (負責人): {system?.owner.name}</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Project (項目)</TableHead>
                                <TableHead>Epics (史詩)</TableHead>
                                <TableHead>Job Description (工作內容)</TableHead>
                                <TableHead>Edition (版本)</TableHead>
                                <TableHead className="text-right">Insider (內部)</TableHead>
                                <TableHead className="text-right">Outsider (外部)</TableHead>
                                <TableHead className="text-right">Total (總計)</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {sysAssignments.map(a => {
                                const req = project.requirements.find(r => r.id === a.requirementId)
                                const epicTitles = a.epicIds?.map(eid => {
                                    const epic = req?.initiatives.flatMap(i => i.epics).find(e => e.id === eid)
                                    return epic?.title
                                }).filter(Boolean).join(', ')
                                
                                return (
                                  <TableRow key={a.id}>
                                    <TableCell className="font-medium">{project.name}</TableCell>
                                    <TableCell>{epicTitles || req?.title || '-'}</TableCell>
                                    <TableCell className="max-w-[200px] truncate" title={a.jobDescription}>
                                      {a.jobDescription || '-'}
                                    </TableCell>
                                    <TableCell>
                                      {getMonthNameCn(a.editionMonth)} {a.editionYear}
                                    </TableCell>
                                    <TableCell className="text-right">
                                      {a.status === 'accepted' ? (a.insiderMandays || 0) : '-'}
                                    </TableCell>
                                    <TableCell className="text-right">
                                      {a.status === 'accepted' ? (a.outsiderMandays || 0) : '-'}
                                    </TableCell>
                                    <TableCell className="text-right font-semibold">
                                      {a.status === 'accepted' 
                                        ? (a.insiderMandays || 0) + (a.outsiderMandays || 0)
                                        : '-'}
                                    </TableCell>
                                  </TableRow>
                                )
                              })}
                            </TableBody>
                          </Table>
                          <div className="mt-4 pt-4 border-t flex flex-col gap-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Insider (內部):</span>
                                <span>{sysInsider} days</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Outsider (外部):</span>
                                <span>{sysOutsider} days</span>
                            </div>
                            <div className="flex justify-between font-medium pt-2 border-t border-dashed">
                                <span>Total for {code} ({code} 總計)</span>
                                <span className="text-primary">{sysInsider + sysOutsider} days (人天)</span>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )
                  })}
              </div>
            </TabsContent>

            <TabsContent value="summary" className="space-y-4">
              <h3 className="text-lg font-semibold text-foreground">Project Summary (項目摘要)</h3>
              
              <div className="grid gap-4 md:grid-cols-3">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base text-muted-foreground">Total Requirements (需求總數)</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-3xl font-bold">{project.requirements.length}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base text-muted-foreground">Systems Involved (涉及系統)</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-3xl font-bold">{involvedSystems.length}</p>
                    <p className="text-sm text-muted-foreground">{involvedSystems.join(', ')}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base text-muted-foreground">Total Mandays (總人天)</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-3xl font-bold">{totalInsiderMandays + totalOutsiderMandays}</p>
                    <p className="text-sm text-muted-foreground">
                      {totalInsiderMandays} insider (內部) + {totalOutsiderMandays} outsider (外部)
                    </p>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>All Assignments (所有任務)</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Project (項目)</TableHead>
                        <TableHead>System (系統)</TableHead>
                        <TableHead>Epic (史詩)</TableHead>
                        <TableHead>Edition Month (版本月份)</TableHead>
                        <TableHead>Status (狀態)</TableHead>
                        <TableHead className="text-right">Insider (內部)</TableHead>
                        <TableHead className="text-right">Outsider (外部)</TableHead>
                        <TableHead className="text-right">Total (總計)</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {project.systemAssignments.flatMap(a => {
                        const req = project.requirements.find(r => r.id === a.requirementId)
                        const epics = a.epicIds || []
                        
                        if (epics.length === 0) {
                           // Fallback for legacy data (though strictly shouldn't exist anymore)
                           return [{ assignment: a, req, epicTitle: 'Entire Requirement', response: undefined }]
                        }

                        return epics.map(epicId => {
                           // Find epic title
                           const epic = req?.initiatives.flatMap(i => i.epics).find(e => e.id === epicId)
                           const response = a.epicResponses?.[epicId]
                           return { assignment: a, req, epicTitle: epic?.title || 'Unknown Epic', response }
                        })
                      }).map((item: any, i: number) => {
                        const { assignment: a, req, epicTitle, response } = item
                        let status = response ? response.status : a.status
                        if (a.status === 'deleted') {
                            status = 'deleted'
                        }
                        
                        const insider = response?.insiderMandays ?? 0
                        const outsider = response?.outsiderMandays ?? 0
                        const total = insider + outsider

                        return (
                          <TableRow key={`${a.id}-${i}`}>
                            <TableCell className="font-medium">{project.name}</TableCell>
                            <TableCell>{a.system.code}</TableCell>
                            <TableCell>{epicTitle}</TableCell>
                            <TableCell>
                              {getMonthName(a.editionMonth)} {a.editionYear}
                              {!isStandardMonth(a.editionMonth) && (
                                <Badge variant="outline" className="ml-2 text-xs border-warning text-warning-foreground">
                                  Non-std
                                </Badge>
                              )}
                            </TableCell>
                            <TableCell>
                              <Badge variant={
                                status === 'accepted' ? 'default' :
                                status === 'declined' ? 'destructive' : 
                                status === 'deleted' ? 'destructive' : 'secondary'
                              }>
                                {status}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">{status === 'accepted' ? insider : '-'}</TableCell>
                            <TableCell className="text-right">{status === 'accepted' ? outsider : '-'}</TableCell>
                            <TableCell className="text-right font-semibold">
                              {status === 'accepted' ? total : '-'}
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>
          </>
        )}
      </Tabs>

      {/* Delete Month Confirmation Dialog */}
      <Dialog open={!!deleteMonthConfirm} onOpenChange={(open) => !open && setDeleteMonthConfirm(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>抽版 (Withdraw Edition)</DialogTitle>
            <DialogDescription>
              Are you sure you want to withdraw this edition ({deleteMonthConfirm && getMonthName(deleteMonthConfirm.month)} {deleteMonthConfirm && deleteMonthConfirm.year})?
              <br/>
              確定要進行{deleteMonthConfirm && deleteMonthConfirm.year}年{deleteMonthConfirm && deleteMonthConfirm.month}月的抽版嗎？
              <br/>
              Records will be kept as "deleted" and relevant parties will be notified.
              (記錄將保留為「已刪除」，並將通知相關方。)
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteMonthConfirm(null)}>Cancel (取消)</Button>
            <Button variant="destructive" onClick={handleDeleteMonth}>Confirm Withdraw (確認抽版)</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
