"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { 
  BarChart3, 
  Calendar, 
  FolderOpen, 
  Settings,
  Layers,
  AlertCircle,
  CheckCircle,
  Clock,
  TrendingUp,
  Eye,
  XCircle,
  ChevronDown,
  ChevronRight,
  FileText,
  Users
} from "lucide-react"
import { 
  type User,
  type Project,
  getMonthName,
  getMonthNameCn,
  isStandardMonth,
  mockSystems
} from "@/lib/sdlc-store"
import { useRequirements } from "@/components/requirements-context"
import { ProjectDesignView } from "@/components/project-design-view"

const typeMap: Record<string, string> = {
  'it_project': 'IT專項',
  'business_project': '業務項目',
  'bug_fix': '故障修改',
  'non_logical': '非邏輯性修改'
}

interface QmDashboardViewProps {
  currentUser: User
}

export function QmDashboardView({ currentUser }: QmDashboardViewProps) {
  const { projects, requirements, editionDeadlines, respondToApproval } = useRequirements()
  const [selectedYear, setSelectedYear] = useState<number>(2026)
  const [viewingProject, setViewingProject] = useState<Project | null>(null)
  
  // Dialog state
  const [showResponseDialog, setShowResponseDialog] = useState(false)
  const [selectedApproval, setSelectedApproval] = useState<{ projectId: string; approval: any } | null>(null)
  const [responseType, setResponseType] = useState<'approved' | 'rejected'>('approved')
  const [rejectReason, setRejectReason] = useState("")

  const isQm = currentUser.role === 'qm'
  
  const handleOpenResponse = (projectId: string, approval: any, type: 'approved' | 'rejected') => {
    setSelectedApproval({ projectId, approval })
    setResponseType(type)
    setRejectReason("")
    setShowResponseDialog(true)
  }

  const handleSubmitResponse = () => {
    if (!selectedApproval) return
    
    respondToApproval(
      selectedApproval.projectId, 
      selectedApproval.approval.id, 
      responseType,
      responseType === 'rejected' ? rejectReason : undefined
    )
    
    setShowResponseDialog(false)
    setSelectedApproval(null)
  }
  
  if (viewingProject) {
    return (
      <ProjectDesignView 
        project={viewingProject} 
        currentUser={currentUser} 
        onBack={() => setViewingProject(null)} 
      />
    )
  }
  
  if (!isQm) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">QM Dashboard (品質管理儀表板)</h2>
          <p className="text-muted-foreground">項目與版本總覽 (Overview of projects and editions)</p>
        </div>
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <AlertCircle className="h-12 w-12 text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-medium text-foreground">存取受限 (Access Restricted)</h3>
            <p className="mt-2 text-center text-sm text-muted-foreground">
              此儀表板僅供品質管理 (QM) 用戶存取。<br />
              請切換至 QM 用戶以檢視此頁面。
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Projects with assignments
  const projectsWithAssignments = projects.filter(p => p.systemAssignments.length > 0)
  const approvedProjects = projects.filter(p => p.status === 'approved')
  const pendingQmReview = projects.filter(p => p.status === 'pending_qm_review')
  
  // Group by edition month
  const projectsByMonth: Record<string, typeof projects> = {}
  projectsWithAssignments.forEach(project => {
    project.systemAssignments.forEach(assignment => {
      if (assignment.editionYear === selectedYear) {
        const key = `${assignment.editionMonth}`
        if (!projectsByMonth[key]) projectsByMonth[key] = []
        if (!projectsByMonth[key].find(p => p.id === project.id)) {
          projectsByMonth[key].push(project)
        }
      }
    })
  })

  // System workload
  const systemWorkload: Record<string, { 
    totalMandays: number; 
    totalInsider: number;
    totalOutsider: number;
    byMonth: Record<number, { mandays: number; insider: number; outsider: number; requirements: number; projectIds: Set<string> }>; 
    totalRequirements: number; 
    totalProjectIds: Set<string> 
  }> = {}
  projectsWithAssignments.forEach(project => {
    project.systemAssignments.forEach(assignment => {
      if (assignment.editionYear === selectedYear) {
        // Safe access to system code
        const code = assignment.system?.code
        if (!code) return

        if (!systemWorkload[code]) {
          systemWorkload[code] = { 
            totalMandays: 0, 
            totalInsider: 0,
            totalOutsider: 0,
            byMonth: {}, 
            totalRequirements: 0, 
            totalProjectIds: new Set() 
          }
        }
        
        // Initialize month data
        const month = assignment.editionMonth
        if (!systemWorkload[code].byMonth[month]) {
          systemWorkload[code].byMonth[month] = { 
            mandays: 0, 
            insider: 0,
            outsider: 0,
            requirements: 0, 
            projectIds: new Set() 
          }
        }
        
        // Add to stats
        systemWorkload[code].totalProjectIds.add(project.id)
        
        systemWorkload[code].byMonth[month].projectIds.add(project.id)
        systemWorkload[code].byMonth[month].requirements++
        systemWorkload[code].totalRequirements++
        
        if (assignment.status === 'accepted') {
          const insider = assignment.insiderMandays || 0
          const outsider = assignment.outsiderMandays || 0
          const mandays = insider + outsider
          
          systemWorkload[code].totalMandays += mandays
          systemWorkload[code].totalInsider += insider
          systemWorkload[code].totalOutsider += outsider
          
          systemWorkload[code].byMonth[month].mandays += mandays
          systemWorkload[code].byMonth[month].insider += insider
          systemWorkload[code].byMonth[month].outsider += outsider
        }
      }
    })
  })

  // Stats
  const totalProjects = projectsWithAssignments.length
  const totalApproved = approvedProjects.length
  const totalPendingReview = pendingQmReview.length
  const totalMandays = Object.values(systemWorkload).reduce((sum, s) => sum + s.totalMandays, 0)

  const years = [2025, 2026, 2027, 2028]
  const months = Array.from({ length: 12 }, (_, i) => i + 1)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">QM Dashboard (品質管理儀表板)</h2>
          <p className="text-muted-foreground">項目與版本總覽 (Overview of projects and editions)</p>
        </div>
        <Select value={selectedYear.toString()} onValueChange={(v) => setSelectedYear(parseInt(v))}>
          <SelectTrigger className="w-[120px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {years.map(year => (
              <SelectItem key={year} value={year.toString()}>
                {year}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm text-muted-foreground">
              <FolderOpen className="h-4 w-4" />
              項目總數 (Total Projects)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{totalProjects}</p>
            <p className="text-xs text-muted-foreground">包含系統分派 (with system assignments)</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm text-muted-foreground">
              <CheckCircle className="h-4 w-4 text-accent" />
              已批准 (Approved)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-accent">{totalApproved}</p>
            <p className="text-xs text-muted-foreground">個已批准項目 (projects approved)</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4 text-warning-foreground" />
              待審查 (Pending Review)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-warning-foreground">{totalPendingReview}</p>
            <p className="text-xs text-muted-foreground">等待 QM 審查 (awaiting QM review)</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm text-muted-foreground">
              <TrendingUp className="h-4 w-4" />
              總人天 (Total Mandays)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{totalMandays}</p>
            <p className="text-xs text-muted-foreground">{selectedYear} 年度 (for {selectedYear})</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="by-month" className="space-y-4">
        <TabsList>
          <TabsTrigger value="pending-approval">待審批 (Pending Approval)</TabsTrigger>
          <TabsTrigger value="by-month">按版本月份 (By Edition Month)</TabsTrigger>
          <TabsTrigger value="by-system">按系統 (By System)</TabsTrigger>
          <TabsTrigger value="system-connectivity">系統連接關係 (System Connectivity)</TabsTrigger>
          <TabsTrigger value="approved-bug-fixes">已批准故障 (Approved Bug Fixes)</TabsTrigger>
          <TabsTrigger value="all-projects">所有項目 (All Projects)</TabsTrigger>
        </TabsList>

        <TabsContent value="pending-approval" className="space-y-4">
            <h3 className="text-lg font-semibold text-foreground">待審批 (Pending Approval)</h3>
            {projects.filter(p => p.status === 'pending_approval').length === 0 ? (
                <Card className="border-dashed">
                    <CardContent className="py-8 text-center">
                        <CheckCircle className="mx-auto h-8 w-8 text-muted-foreground/50" />
                        <p className="mt-2 text-sm text-muted-foreground">目前沒有待審批的項目 (No projects currently pending approval)。</p>
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-4">
                    {projects.filter(p => p.status === 'pending_approval').map(project => (
                        <Card key={project.id}>
                            <CardHeader className="pb-3">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <CardTitle className="text-base">{project.name}</CardTitle> 
                                        <CardDescription>PM (項目經理): {project.pm.name}</CardDescription>
                                    </div>
                                    <Badge>待審批 (Pending Approval)</Badge>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead className="w-[180px]">類型 (Type)</TableHead>
                                            <TableHead>審批者 (Approver)</TableHead>
                                            <TableHead>角色 (Role)</TableHead>
                                            <TableHead>狀態 (Status)</TableHead>
                                            <TableHead>日期 (Date)</TableHead>
                                            <TableHead className="w-[120px]">操作 (Actions)</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {project.approvalRequests.map(req => (
                                            <TableRow key={req.id}>
                                                <TableCell className="font-medium">
                                                    {req.type === 'late_submission' ? '遲交 (Late Submission)' : 
                                                     req.type === 'late_and_non_standard' ? '遲交且非標準版 (Late & Non-Standard)' :
                                                     req.type === 'dgm_late' ? '遲交 (副總) (Late Submission - DGM)' : 
                                                     req.type === 'qm_non_standard' ? 'QM 審核 (QM Review)' :
                                                     '非標準月份 (Non-Standard Month)'}
                                                </TableCell>
                                                <TableCell>{req.approver.name}</TableCell>
                                                <TableCell>{
                                                    req.approver.role === 'division_head' ? '處主管 (Division Head)' : 
                                                    req.approver.role === 'qm' ? 'QM (品質管理)' :
                                                    '副總 (DGM)'
                                                }</TableCell>
                                                <TableCell>
                                                    <Badge className={
                                                      req.status === 'approved' ? 'bg-green-100 text-green-800 hover:bg-green-100' : 
                                                      req.status === 'rejected' ? 'bg-destructive/10 text-destructive hover:bg-destructive/10' : 
                                                      'bg-secondary text-secondary-foreground hover:bg-secondary'
                                                    }>
                                                      {req.status === 'approved' ? '已批准 (Approved)' : 
                                                       req.status === 'rejected' ? '已退回 (Rejected)' : 
                                                       req.status === 'pending' ? '待審批 (Pending)' : req.status}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>{req.respondedAt ? new Date(req.respondedAt).toLocaleDateString() : '-'}</TableCell>
                                                <TableCell>
                                                  {req.status === 'pending' && req.approver.id === currentUser.id && (
                                                    <div className="flex gap-2">
                                                      <Button 
                                                        size="sm" 
                                                        variant="ghost" 
                                                        className="h-8 w-8 p-0 text-green-600 hover:text-green-700 hover:bg-green-100"
                                                        onClick={() => handleOpenResponse(project.id, req, 'approved')}
                                                      >
                                                        <CheckCircle className="h-4 w-4" />
                                                      </Button>
                                                      <Button 
                                                        size="sm" 
                                                        variant="ghost" 
                                                        className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                                                        onClick={() => handleOpenResponse(project.id, req, 'rejected')}
                                                      >
                                                        <XCircle className="h-4 w-4" />
                                                      </Button>
                                                    </div>
                                                  )}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </TabsContent>

        <TabsContent value="by-month" className="space-y-4">
          <h3 className="text-lg font-semibold text-foreground">各版本月份項目 (Projects by Edition Month) ({selectedYear})</h3>
          
          <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-4">
            {months.map(month => {
              const monthProjects = projectsByMonth[month.toString()] || []
              const deadline = editionDeadlines.find(d => d.editionMonth === month && d.editionYear === selectedYear)
              const productionDate = deadline?.productionDate
              const isPast = productionDate ? productionDate < new Date() : false
              
              return (
                <Card key={month} className={isStandardMonth(month) ? 'border-accent/50' : ''}>
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm">
                        {getMonthName(month)} ({getMonthNameCn(month)})
                      </CardTitle>
                      {isStandardMonth(month) && (
                        <Badge variant="secondary" className="text-xs">大版投產 (Std)</Badge>
                      )}
                    </div>
                    {productionDate && (
                      <CardDescription className={`text-xs ${isPast ? 'text-muted-foreground' : ''}`}>
                        投產日期 (Production): {productionDate.toLocaleDateString()}
                      </CardDescription>
                    )}
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">項目數 (Projects)</span>
                        <span className="font-semibold">{monthProjects.length}</span>
                      </div>
                      {monthProjects.length > 0 && (
                        <div className="space-y-1">
                          {monthProjects.slice(0, 3).map(p => {
                            const isLate = (p.approvalRequests || []).some(
                                r => (r.type === 'late_submission' || r.type === 'dgm_late' || r.type === 'late_and_non_standard') && r.status === 'approved' // Only show if approved as late? Or just flag it? The requirement implies "approved projects ... was late".
                            )
                            
                            // Check if assignments for this month are deleted
                            const monthAssignments = p.systemAssignments.filter(a => a.editionMonth === month && a.editionYear === selectedYear)
                            const isDeletedForMonth = monthAssignments.length > 0 && monthAssignments.every(a => a.status === 'deleted')

                            return (
                                <div 
                                key={p.id} 
                                className={`text-xs truncate cursor-pointer hover:underline flex items-center gap-1 ${isDeletedForMonth ? 'text-muted-foreground/60 line-through decoration-destructive' : 'text-muted-foreground hover:text-primary'}`}
                                onClick={() => setViewingProject(p)}
                                title={isDeletedForMonth ? "Assignments deleted" : ""}
                                >
                                - {p.name}
                                {isLate && !isDeletedForMonth && <span className="text-[10px] text-destructive font-semibold">(遲交 Late)</span>}
                                {isDeletedForMonth && <span className="text-[9px] text-destructive no-underline ml-1">(Deleted)</span>}
                                </div>
                            )
                          })}
                          {monthProjects.length > 3 && (
                            <div className="text-xs text-muted-foreground">
                              +還有 {monthProjects.length - 3} 個 (+{monthProjects.length - 3} more)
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
        </TabsContent>

        <TabsContent value="by-system" className="space-y-4">
          <h3 className="text-lg font-semibold text-foreground">系統工作量 ({selectedYear}) (System Workload)</h3>
          
          {Object.keys(systemWorkload).length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="py-8 text-center">
                <Settings className="mx-auto h-8 w-8 text-muted-foreground/50" />
                <p className="mt-2 text-sm text-muted-foreground">{selectedYear} 年度無系統分派 (No system assignments for {selectedYear})。</p>
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {Object.entries(systemWorkload)
                  .sort(([, a], [, b]) => b.totalMandays - a.totalMandays)
                  .map(([code, data]) => {
                    const system = mockSystems.find(s => s.code === code)
                    return (
                      <Card key={code}>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-base">{code}</CardTitle>
                          <CardDescription>{system?.nameCn}</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-3">
                            <div className="flex flex-col gap-1 pb-2 border-b">
                              <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">總人天 (Total Mandays)</span>
                                <span className="text-xl font-bold">{data.totalMandays}</span>
                              </div>
                              <div className="flex items-center justify-between text-xs text-muted-foreground">
                                <span>Insider: {data.totalInsider}</span>
                                <span>Outsider: {data.totalOutsider}</span>
                              </div>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-sm text-muted-foreground">項目 / 需求 (Projects / Reqs)</span>
                              <span className="font-semibold">{data.totalProjectIds.size} / {data.totalRequirements}</span>
                            </div>
                            <div className="pt-2 border-t">
                              <p className="text-xs text-muted-foreground mb-2">項目 / 需求 (按月份) (Projects / Reqs - By Month)</p>
                              <div className="flex flex-wrap gap-2">
                                {Object.entries(data.byMonth)
                                  .sort(([a], [b]) => parseInt(a) - parseInt(b))
                                  .map(([month, stats]) => (
                                    <Badge key={month} variant="outline" className="text-xs">
                                      {getMonthNameCn(parseInt(month))}: {stats.projectIds.size}P / {stats.requirements}R
                                    </Badge>
                                  ))}
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )
                  })}
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>系統工作量摘要 (System Workload Summary)</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>系統 (System)</TableHead>
                        <TableHead>名稱 (Name)</TableHead>
                        <TableHead className="text-right">需求數 (Requirements)</TableHead>
                        <TableHead className="text-right">總人天 (Total Mandays)</TableHead>
                        {months.filter(m => isStandardMonth(m)).map(month => (
                          <TableHead key={month} className="text-right">
                            {getMonthNameCn(month)}
                          </TableHead>
                        ))}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {Object.entries(systemWorkload)
                        .sort(([, a], [, b]) => b.totalMandays - a.totalMandays)
                        .map(([code, data]) => {
                          const system = mockSystems.find(s => s.code === code)
                          return (
                            <TableRow key={code}>
                              <TableCell className="font-medium">{code}</TableCell>
                              <TableCell>{system?.nameCn}</TableCell>
                              <TableCell className="text-right">{data.totalRequirements}</TableCell>
                              <TableCell className="text-right font-semibold">{data.totalMandays}</TableCell>
                              {months.filter(m => isStandardMonth(m)).map(month => (
                                <TableCell key={month} className="text-right">
                                  {data.byMonth[month] ? data.byMonth[month].mandays : '-'}
                                </TableCell>
                              ))}
                            </TableRow>
                          )
                        })}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        <TabsContent value="system-connectivity" className="space-y-4">
            <h3 className="text-lg font-semibold text-foreground">系統連接關係 (System Connectivity)</h3>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {/* CRM-CL */}
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle>CRM-CL</CardTitle>
                        <CardDescription>客戶關係管理系統 (Customer Relationship Management)</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                         <div className="grid grid-cols-2 gap-2 text-sm">
                             <div>
                                 <span className="text-muted-foreground block text-xs">系統運行場 (Site)</span>
                                 <span className="font-medium">CL</span>
                             </div>
                             <div>
                                 <span className="text-muted-foreground block text-xs">操作平台 (Platform)</span>
                                 <span className="font-medium">Private Cloud</span>
                             </div>
                             <div className="col-span-2">
                                 <span className="text-muted-foreground block text-xs">System Owner & Team</span>
                                 <span className="font-medium">{mockSystems.find(s => s.code === 'CRM')?.owner.name || 'Unknown'} ({mockSystems.find(s => s.code === 'CRM')?.businessOwnerUnit || 'IT'})</span>
                             </div>
                         </div>

                         <div className="space-y-2 pt-2 border-t">
                             <div className="font-semibold text-sm flex items-center gap-2">
                                 <span className="h-2 w-2 rounded-full bg-blue-500"></span>
                                 被調用系統 (Called Systems / Downstream)
                             </div>
                             <div className="bg-muted/30 p-2 rounded text-sm space-y-1">
                                 <div className="flex justify-between">
                                     <span>ERP-HK</span>
                                     <Badge variant="outline" className="text-[10px] h-5">ISB</Badge>
                                 </div>
                                 <div className="text-xs text-muted-foreground pl-1">
                                     數據 (Data): xxx
                                 </div>
                             </div>
                         </div>
                         
                         <div className="space-y-2 pt-2 border-t">
                             <div className="font-semibold text-sm flex items-center gap-2">
                                 <span className="h-2 w-2 rounded-full bg-orange-500"></span>
                                 調用系統 (Calling Systems / Upstream)
                             </div>
                             <div className="text-sm text-muted-foreground italic pl-2">None (無)</div>
                         </div>
                    </CardContent>
                </Card>

                 {/* ERP-HK */}
                 <Card>
                    <CardHeader className="pb-2">
                        <CardTitle>ERP-HK</CardTitle>
                        <CardDescription>企業資源規劃系統 (Enterprise Resource Planning)</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                         <div className="grid grid-cols-2 gap-2 text-sm">
                             <div>
                                 <span className="text-muted-foreground block text-xs">系統運行場 (Site)</span>
                                 <span className="font-medium">HK</span>
                             </div>
                             <div>
                                 <span className="text-muted-foreground block text-xs">操作平台 (Platform)</span>
                                 <span className="font-medium">Linux</span>
                             </div>
                             <div className="col-span-2">
                                 <span className="text-muted-foreground block text-xs">System Owner & Team</span>
                                 <span className="font-medium">{mockSystems.find(s => s.code === 'ERP')?.owner.name || 'Unknown'} ({mockSystems.find(s => s.code === 'ERP')?.businessOwnerUnit || 'IT'})</span>
                             </div>
                         </div>

                         <div className="space-y-2 pt-2 border-t">
                             <div className="font-semibold text-sm flex items-center gap-2">
                                 <span className="h-2 w-2 rounded-full bg-blue-500"></span>
                                 被調用系統 (Called Systems / Downstream)
                             </div>
                             <div className="text-sm text-muted-foreground italic pl-2">None (無)</div>
                         </div>
                         
                         <div className="space-y-2 pt-2 border-t">
                             <div className="font-semibold text-sm flex items-center gap-2">
                                 <span className="h-2 w-2 rounded-full bg-orange-500"></span>
                                 調用系統 (Calling Systems / Upstream)
                             </div>
                             <div className="bg-muted/30 p-2 rounded text-sm space-y-1">
                                 <div className="flex justify-between">
                                     <span>CRM-CL</span>
                                     <Badge variant="outline" className="text-[10px] h-5">SFTP</Badge>
                                 </div>
                                 <div className="text-xs text-muted-foreground pl-1">
                                     數據 (Data): xxx
                                 </div>
                             </div>
                         </div>
                    </CardContent>
                </Card>

                 {/* TRM-HK (Assuming TRM is the TRS defined in mocks based on the context request mentioning TRM but we have TRS in mock store, going with TRS but labelling as instructed TRM-HK if strictly needed, or just TRS-HK. The user asked for TRM-HK specifically, I will use TRM-HK label but map to TRS owner if available or generic) */}
                 <Card>
                    <CardHeader className="pb-2">
                        <CardTitle>TRM-HK</CardTitle>
                        <CardDescription>資金管理系統 (Treasury System)</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                         <div className="grid grid-cols-2 gap-2 text-sm">
                             <div>
                                 <span className="text-muted-foreground block text-xs">系統運行場 (Site)</span>
                                 <span className="font-medium">HK</span>
                             </div>
                             <div>
                                 <span className="text-muted-foreground block text-xs">操作平台 (Platform)</span>
                                 <span className="font-medium">Linux</span>
                             </div>
                             <div className="col-span-2">
                                 <span className="text-muted-foreground block text-xs">System Owner & Team</span>
                                 <span className="font-medium">{mockSystems.find(s => s.code === 'TRS')?.owner.name || 'Unknown'} ({mockSystems.find(s => s.code === 'TRS')?.businessOwnerUnit || 'IT'})</span>
                             </div>
                         </div>

                         <div className="space-y-2 pt-2 border-t">
                             <div className="font-semibold text-sm flex items-center gap-2">
                                 <span className="h-2 w-2 rounded-full bg-blue-500"></span>
                                 被調用系統 (Called Systems / Downstream)
                             </div>
                             <div className="text-sm text-muted-foreground italic pl-2">None (無)</div>
                         </div>
                         
                         <div className="space-y-2 pt-2 border-t">
                             <div className="font-semibold text-sm flex items-center gap-2">
                                 <span className="h-2 w-2 rounded-full bg-orange-500"></span>
                                 調用系統 (Calling Systems / Upstream)
                             </div>
                             <div className="text-sm text-muted-foreground italic pl-2">None (無)</div>
                         </div>
                    </CardContent>
                </Card>
            </div>
        </TabsContent>

        <TabsContent value="approved-bug-fixes" className="space-y-4">
          <h3 className="text-lg font-semibold text-foreground">已批准故障請求 (Approved Bug Fixes)</h3>
          {requirements.filter(r => r.type === 'bug_fix' && (r.status === 'approved' || r.status === 'final_approved')).length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="py-8 text-center">
                <CheckCircle className="mx-auto h-8 w-8 text-muted-foreground/50" />
                <p className="mt-2 text-sm text-muted-foreground">目前沒有已批准的故障請求 (No approved bug fix requests)。</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {requirements.filter(r => r.type === 'bug_fix' && (r.status === 'approved' || r.status === 'final_approved')).map(req => (
                <Card key={req.id}>
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-base">{req.title}</CardTitle>
                        <CardDescription>
                          提交人: {req.submittedBy.name} | 日期: {req.createdAt.toLocaleDateString()}
                        </CardDescription>
                      </div>
                      <Badge variant="outline" className="bg-green-50 text-green-700 hover:bg-green-50 border-green-200">
                        已批准 (Approved)
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                      <div>
                        <span className="text-muted-foreground block">故障編號 (Fault No.)</span>
                        <span className="font-medium">{req.bugFixDetails?.faultNo || '-'}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block">系統 (System)</span>
                        <span className="font-medium">{req.bugFixDetails?.systemCodes.join(', ') || '-'}</span>
                      </div>
                      <div className="col-span-2">
                        <span className="text-muted-foreground block">簡述 (Brief Description)</span>
                        <span>{req.bugFixDetails?.briefDescription || '-'}</span>
                      </div>
                    </div>

                    {req.bugFixDetails?.responsibleDepartments && (
                      <div className="mt-4 pt-4 border-t bg-muted/30 p-4 rounded-md">
                        <h4 className="font-semibold mb-2 text-sm">Responsibility (承責)</h4>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <span className="text-xs text-muted-foreground block mb-1">Responsible Departments (承責部門)</span>
                            <div className="flex gap-1 flex-wrap">
                              {req.bugFixDetails.responsibleDepartments.map(d => (
                                <Badge key={d} variant="outline" className="text-xs bg-background">{d}</Badge>
                              ))}
                            </div>
                          </div>
                          <div>
                            <span className="text-xs text-muted-foreground block mb-1">Responsible Operations (承責作業)</span>
                            <div className="flex gap-1 flex-wrap">
                              {req.bugFixDetails.responsibleOperations?.map(o => (
                                <Badge key={o} variant="outline" className="text-xs bg-background">{o}</Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="all-projects" className="space-y-4">
          <h3 className="text-lg font-semibold text-foreground">所有項目 (All Projects)</h3>
          
          {projects.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="py-8 text-center">
                <FolderOpen className="mx-auto h-8 w-8 text-muted-foreground/50" />
                <p className="mt-2 text-sm text-muted-foreground">尚無項目 (No projects yet)。</p>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="pt-6">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>版本號 (Edition #)</TableHead>
                      <TableHead>項目名稱 (Project Name)</TableHead>
                      <TableHead>類型 (Type)</TableHead>
                      <TableHead>項目經理 (PM)</TableHead>
                      <TableHead>涉及系統 (Systems)</TableHead>
                      <TableHead>需求數 (Requirements)</TableHead>
                      <TableHead>狀態 (Status)</TableHead>
                      <TableHead className="text-right">Insider (內部)</TableHead>
                      <TableHead className="text-right">Outsider (外部)</TableHead>
                      <TableHead className="text-right">Total (總計)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {projects.map(project => {
                      const involvedSystems = [...new Set(project.systemAssignments.map(a => a.system?.code).filter(Boolean))]
                      const totalMandays = project.systemAssignments
                        .filter(a => a.status === 'accepted')
                        .reduce((sum, a) => sum + (a.insiderMandays || 0) + (a.outsiderMandays || 0), 0)
                      
                      const totalInsider = project.systemAssignments
                        .filter(a => a.status === 'accepted')
                        .reduce((sum, a) => sum + (a.insiderMandays || 0), 0)
                      
                      const totalOutsider = project.systemAssignments
                        .filter(a => a.status === 'accepted')
                        .reduce((sum, a) => sum + (a.outsiderMandays || 0), 0)

                      const isLateSubmission = (project.approvalRequests || []).some(
                        r => r.type === 'late_submission' || r.type === 'dgm_late' || r.type === 'late_and_non_standard'
                      )

                      return (
                        <TableRow key={project.id}>
                          <TableCell className="font-mono text-xs">
                             {project.editionRefs && project.editionRefs.length > 0 ? (
                                <div className="flex flex-col gap-1">
                                    {project.editionRefs.map(ref => (
                                        <span key={ref} className="whitespace-nowrap">{ref}</span>
                                    ))}
                                </div>
                             ) : (
                                project.editionNumber || '-'
                             )}
                          </TableCell>
                          <TableCell className="font-medium">
                            {project.name}
                            {project.status === 'approved' && isLateSubmission && (
                                <span className="ml-2 inline-flex items-center rounded-full border border-destructive px-2 py-0.5 text-xs font-semibold text-destructive transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2">
                                  遲交 (Late)
                                </span>
                            )}
                          </TableCell>
                          <TableCell>
                             {(() => {
                                 const type = project.requirements[0]?.type
                                 if (!type) return '-'
                                 const labels: Record<string, string> = {
                                     'it_project': 'IT專項',
                                     'non_it_project': '非IT專項',
                                     'bug_fix': '故障修改',
                                     'non_logical': '非邏輯性修改'
                                 }
                                 return <Badge variant="outline">{labels[type] || type}</Badge>
                             })()}
                          </TableCell>
                          <TableCell>{project.pm.name}</TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-1">
                              {involvedSystems.map(code => (
                                <Badge key={code} variant="outline" className="text-xs">
                                  {code}
                                </Badge>
                              ))}
                            </div>
                          </TableCell>
                          <TableCell>{project.requirements.length}</TableCell>
                          <TableCell>
                            <div className="flex flex-col gap-1 items-start">
                                <Badge variant={
                                project.status === 'approved' ? 'default' :
                                project.status === 'rejected' ? 'destructive' :
                                project.status === 'pending_qm_review' ? 'secondary' : 'outline'
                                }>
                                {project.status === 'approved' ? '已批准 (Approved)' :
                                 project.status === 'rejected' ? '已退回 (Rejected)' :
                                 project.status === 'pending_qm_review' ? '待 QM 審查 (Pending QM Review)' :
                                 project.status === 'draft' ? '草稿 (Draft)' :
                                 project.status === 'submitted' ? '已提交 (Submitted)' :
                                 project.status === 'pending_approval' ? '待批准 (Pending)' :
                                 project.status.replace(/_/g, ' ')}
                                </Badge>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            {totalInsider || '-'}
                          </TableCell>
                          <TableCell className="text-right">
                            {totalOutsider || '-'}
                          </TableCell>
                          <TableCell className="text-right font-semibold">
                            {totalMandays || '-'}
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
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
              {selectedApproval && selectedApproval.approval.type === 'qm_non_standard' ? 
                'QM Review for Concentrated Edition (非大版投產 QM 審核)' : 
                'Approval Request (審批請求)'}
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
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
            
            {responseType === 'approved' && (
              <p className="text-sm text-muted-foreground">
                Are you sure you want to approve this request?
                (您確定要批准此請求嗎？)
              </p>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowResponseDialog(false)}>
              取消 (Cancel)
            </Button>
            <Button 
              onClick={() => {
                handleSubmitResponse()
              }}
              className={responseType === 'rejected' ? 'bg-destructive text-destructive-foreground hover:bg-destructive/90' : ''}
            >
              <CheckCircle className="h-4 w-4 mr-1" />
              {responseType === 'approved' ? '批准 (Approve)' : '拒絕 (Reject)'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

