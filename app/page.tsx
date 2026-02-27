"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Bell } from "lucide-react"
import { mockUsers, type User } from "@/lib/sdlc-store"
import { BusinessUserView } from "@/components/business-user-view"
import { ItPmView } from "@/components/it-pm-view"
import { ProjectView } from "@/components/project-view"
import { QmDeadlineView } from "@/components/qm-deadline-view"
import { ProjectDesignView } from "@/components/project-design-view"
import { SystemOwnerView } from "@/components/system-owner-view"
import { QmDashboardView } from "@/components/qm-dashboard-view"
import { ApprovalView } from "@/components/approval-view"
import { FaultHandlerView } from "@/components/fault-handler-view"
import { FaultManagerView } from "@/components/fault-manager-view"
import { FaultHandlingTeamView } from "@/components/fault-handling-team-view"
import { RequirementsProvider, useRequirements } from "@/components/requirements-context"

function MainContent() {
  const [currentUser, setCurrentUser] = useState<User>(mockUsers[0])
  const { notifications } = useRequirements()
  
  const unreadCount = notifications.filter(n => !n.read && n.recipients.some(r => r.id === currentUser.id)).length
  
  const roleLabel: Record<string, string> = {
    'business_user': 'Business User (業務單位)',
    'it_pm': 'IT PM (IT主責)',
    'system_owner': 'System Owner (配合系統)',
    'qm': 'QM (品質管理)',
    'division_head': 'Division Head (處主管)',
    'dgm': 'DGM (副總)',
    'fault_handler': 'Fault Handler (故障處理人員)',
    'fault_manager': 'Fault Manager (處理故障主管)',
    'fault_handling_team': 'Fault Handling Team (故障統籌組別)'
  }

  // Determine which tabs to show based on role
  const showRequirements = ['business_user', 'it_pm'].includes(currentUser.role)
  const showPmDashboard = currentUser.role === 'it_pm'
  const showProjects = ['business_user', 'it_pm', 'qm'].includes(currentUser.role)
  const showDesign = currentUser.role === 'it_pm'
  const showSystemOwner = currentUser.role === 'system_owner'
  const showQmDeadlines = currentUser.role === 'qm'
  const showQmDashboard = currentUser.role === 'qm'
  const showApprovals = ['division_head', 'dgm', 'qm'].includes(currentUser.role)
  const showFaultHandler = currentUser.role === 'fault_handler'
  const showFaultManager = currentUser.role === 'fault_manager'
  const showFaultTeam = currentUser.role === 'fault_handling_team'

  const tabs = [
    { id: 'requirements', visible: showRequirements },
    { id: 'pm-dashboard', visible: showPmDashboard },
    { id: 'projects', visible: showProjects },
    { id: 'design', visible: showDesign },
    { id: 'system-owner', visible: showSystemOwner },
    { id: 'qm-deadlines', visible: showQmDeadlines },
    { id: 'qm-dashboard', visible: showQmDashboard },
    { id: 'approvals', visible: showApprovals },
    { id: 'fault-reports', visible: showFaultHandler },
    { id: 'fault-manager', visible: showFaultManager },
    { id: 'fault-team', visible: showFaultTeam },
  ]
  const firstVisibleTab = tabs.find(t => t.visible)?.id || 'requirements'

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold text-foreground">SDLC Management System (SDLC 管理系統)</h1>
              <p className="text-sm text-muted-foreground">System Development Life Cycle (系統開發生命週期)</p>
            </div>
            <div className="flex items-center gap-4">
              {unreadCount > 0 && (
                <div className="flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1">
                  <Bell className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium text-primary">{unreadCount}</span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Current User (當前用戶):</span>
                <Select value={currentUser.id} onValueChange={(id) => {
                  const user = mockUsers.find(u => u.id === id)
                  if (user) setCurrentUser(user)
                }}>
                  <SelectTrigger className="w-[280px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {mockUsers.map(user => (
                      <SelectItem key={user.id} value={user.id}>
                        <span className="flex items-center gap-2">
                          <span>{user.name}</span>
                          <span className="text-muted-foreground">({user.nameCn})</span>
                          <Badge variant="outline" className="ml-1 text-xs">
                            {user.role.replace('_', ' ')}
                          </Badge>
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-2">
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">Role (角色):</span>
          <Badge variant="secondary">{roleLabel[currentUser.role]}</Badge>
          {currentUser.systemCode && (
            <>
              <span className="text-muted-foreground ml-2">System (系統):</span>
              <Badge variant="outline">{currentUser.systemCode}</Badge>
            </>
          )}
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-4 py-6">
        <Tabs key={currentUser.id} defaultValue={firstVisibleTab} className="space-y-6">
          <TabsList className="flex flex-wrap gap-1">
            {showRequirements && (
              <TabsTrigger value="requirements">Requirements (需求)</TabsTrigger>
            )}
            {showPmDashboard && (
              <TabsTrigger value="pm-dashboard">Assignment List (指派需求確認列表)</TabsTrigger>
            )}
            {showProjects && (
              <TabsTrigger value="projects">Projects (項目)</TabsTrigger>
            )}
            {showDesign && (
              <TabsTrigger value="design">Solution Design (方案設計)</TabsTrigger>
            )}
            {showSystemOwner && (
              <TabsTrigger value="system-owner">My Assignments (我的任務)</TabsTrigger>
            )}
            {showQmDeadlines && (
              <TabsTrigger value="qm-deadlines">Deadlines (截止日期)</TabsTrigger>
            )}
            {showQmDashboard && (
              <TabsTrigger value="qm-dashboard">QM Dashboard (QM 儀表板)</TabsTrigger>
            )}
            {showApprovals && (
              <TabsTrigger value="approvals">Approvals (審批)</TabsTrigger>
            )}
            {showFaultHandler && (
              <TabsTrigger value="fault-reports">Fault Reports (故障報告)</TabsTrigger>
            )}
            {showFaultManager && (
              <TabsTrigger value="fault-manager">Fault Manager (處理故障主管)</TabsTrigger>
            )}
            {showFaultTeam && (
              <TabsTrigger value="fault-team">Fault Handling Team (故障統籌組別)</TabsTrigger>
            )}
          </TabsList>

          {showRequirements && (
            <TabsContent value="requirements">
              <BusinessUserView currentUser={currentUser} />
            </TabsContent>
          )}

          {showPmDashboard && (
            <TabsContent value="pm-dashboard">
              <ItPmView currentUser={currentUser} />
            </TabsContent>
          )}

          {showProjects && (
            <TabsContent value="projects">
              <ProjectView currentUser={currentUser} />
            </TabsContent>
          )}

          {showDesign && (
            <TabsContent value="design">
              <ProjectDesignView currentUser={currentUser} />
            </TabsContent>
          )}

          {showSystemOwner && (
            <TabsContent value="system-owner">
              <SystemOwnerView currentUser={currentUser} />
            </TabsContent>
          )}

          {showQmDeadlines && (
            <TabsContent value="qm-deadlines">
              <QmDeadlineView currentUser={currentUser} />
            </TabsContent>
          )}

          {showQmDashboard && (
            <TabsContent value="qm-dashboard">
              <QmDashboardView currentUser={currentUser} />
            </TabsContent>
          )}

          {showApprovals && (
            <TabsContent value="approvals">
              <ApprovalView currentUser={currentUser} />
            </TabsContent>
          )}

          {showFaultHandler && (
            <TabsContent value="fault-reports">
              <FaultHandlerView currentUser={currentUser} />
            </TabsContent>
          )}

          {showFaultManager && (
            <TabsContent value="fault-manager">
              <FaultManagerView currentUser={currentUser} />
            </TabsContent>
          )}

          {showFaultTeam && (
            <TabsContent value="fault-team">
              <FaultHandlingTeamView currentUser={currentUser} />
            </TabsContent>
          )}
        </Tabs>
      </main>
    </div>
  )
}

export default function Home() {
  return (
    <RequirementsProvider>
      <MainContent />
    </RequirementsProvider>
  )
}
