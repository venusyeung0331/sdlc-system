"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Plus, FileText, Clock, CheckCircle, XCircle, FolderOpen, ArrowRight, AlertCircle } from "lucide-react"
import { type User, type Requirement } from "@/lib/sdlc-store"
import { useRequirements } from "@/components/requirements-context"
import { RequirementForm } from "@/components/requirement-form"
import { RequirementDetail } from "@/components/requirement-detail"

const typeMap: Record<string, string> = {
  'it_project': 'IT專項',
  'business_project': '業務項目',
  'bug_fix': '故障修改',
  'non_logical': '非邏輯性修改'
}

interface BusinessUserViewProps {
  currentUser: User
}

const statusConfig = {
  draft: { label: "已存草稿 (Draft)", variant: "secondary" as const, icon: FileText },
  pending_system_owner: { label: "待系統負責人處理 (Pending System Owner)", variant: "default" as const, icon: Clock },
  submitted: { label: "已提交 (Submitted)", variant: "default" as const, icon: Clock },
  accepted: { label: "已接受 (Accepted)", variant: "default" as const, icon: CheckCircle },
  declined: { label: "已拒絕 (Declined)", variant: "destructive" as const, icon: XCircle },
  in_project: { label: "項目中 (In Project)", variant: "default" as const, icon: FolderOpen },
  processing: { label: "處理中 (Processing)", variant: "default" as const, icon: Clock },
  returned: { label: "處理組別退回 (Returned)", variant: "destructive" as const, icon: AlertCircle },
  assigned: { label: "處理中 (Assigned)", variant: "default" as const, icon: Clock },
  pending_review: { label: "待覆核 (Pending Review)", variant: "default" as const, icon: Clock },
  final_approved: { label: "故障修復完成 (Fixed)", variant: "default" as const, icon: CheckCircle },
  team_returned: { label: "統籌組別退回 (Team Returned)", variant: "destructive" as const, icon: AlertCircle },
  approved: { label: "已歸檔 (Archived)", variant: "default" as const, icon: CheckCircle },
  cancelled: { label: "已取消 (Cancelled)", variant: "destructive" as const, icon: XCircle },
  pending_division_head: { label: "待處主管審批 (Pending Division Head)", variant: "default" as const, icon: Clock },
  pending_qm: { label: "待QM審核 (Pending QM)", variant: "default" as const, icon: Clock },
}

export function BusinessUserView({ currentUser }: BusinessUserViewProps) {
  const { requirements } = useRequirements()
  const [showForm, setShowForm] = useState(false)
  const [showTypeSelection, setShowTypeSelection] = useState(false)
  const [selectedRequirement, setSelectedRequirement] = useState<string | null>(null)
  const [editingRequirement, setEditingRequirement] = useState<Requirement | null>(null)
  const [selectedType, setSelectedType] = useState<string>("it_project")

  const myRequirements = requirements.filter(r => r.submittedBy.id === currentUser.id)
  const selectedReq = selectedRequirement ? requirements.find(r => r.id === selectedRequirement) : null

  const handleCreateClick = () => {
    setEditingRequirement(null)
    setShowTypeSelection(true)
  }

  const handleEdit = (req: Requirement) => {
    setEditingRequirement(req)
    setSelectedType(req.type || "it_project")
    setShowForm(true)
  }

  const handleTypeSelect = (type: string) => {
    setSelectedType(type)
    setShowTypeSelection(false)
    setShowForm(true)
  }

  if (selectedReq) {
     // If returned, show edit button? Or just in the list? 
     // Let's rely on list for now or add button here
    return (
      <RequirementDetail 
        requirement={selectedReq} 
        onBack={() => setSelectedRequirement(null)}
        currentUser={currentUser}
        onEdit={selectedReq.status === 'returned' || selectedReq.status === 'draft' ? () => {
            setSelectedRequirement(null)
            handleEdit(selectedReq)
        } : undefined}
      />
    )
  }

  if (showForm) {
    return (
      <RequirementForm 
        currentUser={currentUser} 
        initialType={selectedType}
        initialData={editingRequirement || undefined}
        onCancel={() => {
            setShowForm(false)
            setEditingRequirement(null)
        }}
        onSuccess={() => {
            setShowForm(false)
            setEditingRequirement(null)
        }}
      />
    )
  }


  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">我的需求 (My Requirements)</h2>
          <p className="text-muted-foreground">提交並追蹤您的項目需求 (Submit and track your project requirements)</p>
        </div>
        <Button onClick={handleCreateClick} className="gap-2">
          <Plus className="h-4 w-4" />
          新增需求 (Create Requirement)
        </Button>
      </div>

      <Dialog open={showTypeSelection} onOpenChange={setShowTypeSelection}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Select Requirement Type (選擇需求類型)</DialogTitle>
            <DialogDescription>
              Please select the type of requirement you want to create (請選擇您要建立的需求類型)
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <Button variant="outline" className="justify-between h-auto py-4 px-4" onClick={() => handleTypeSelect('it_project')}>
              <div className="flex flex-col items-start gap-1">
                <span className="font-semibold">IT專項 (IT Project)</span>
                <span className="text-xs text-muted-foreground">Standard IT project requirements (標準 IT 項目需求)</span>
              </div>
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button variant="outline" className="justify-between h-auto py-4 px-4" onClick={() => handleTypeSelect('non_it_project')}>
              <div className="flex flex-col items-start gap-1">
                <span className="font-semibold">非IT專項 (Non-IT Project)</span>
                <span className="text-xs text-muted-foreground">Business only projects (僅限業務項目)</span>
              </div>
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button variant="outline" className="justify-between h-auto py-4 px-4" onClick={() => handleTypeSelect('bug_fix')}>
              <div className="flex flex-col items-start gap-1">
                <span className="font-semibold">故障修改 (Fault Rectification)</span>
                <span className="text-xs text-muted-foreground">System bug fixes (系統故障修復)</span>
              </div>
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button variant="outline" className="justify-between h-auto py-4 px-4" onClick={() => handleTypeSelect('non_logical')}>
              <div className="flex flex-col items-start gap-1">
                <span className="font-semibold">非邏輯性修改 (Non-logical modification)</span>
                <span className="text-xs text-muted-foreground">Configuration or data changes (配置或數據更改)</span>
              </div>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {myRequirements.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FileText className="h-12 w-12 text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-medium text-foreground">尚無需求 (No requirements yet)</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              點擊上方按鈕以新增您的第一個需求 (Click the button above to create your first requirement)
            </p>
             <Button onClick={handleCreateClick} variant="outline" className="mt-4">
              Create Requirement
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {myRequirements.map(req => {
            const status = statusConfig[req.status]
            const StatusIcon = status.icon
            
            // Format title for Bug Fix if needed (though we updated calculation, viewing here ensures consistency)
            // But user asked for specific format in My Requirements: [Code] System Code 1...
            // We are saving it as that now in RequirementForm. So title should be correct.
            // But let's verify if we need dynamic override or if saved title is enough.
            // Saved title is: `[${code}] ${bugFixDetails.systemCodes.join(' ')}` per my change.
            // So just displaying {req.title} is correct.
            
            return (
              <Card 
                key={req.id} 
                className="cursor-pointer transition-colors hover:bg-muted/50"
                onClick={() => setSelectedRequirement(req.id)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <CardTitle className="text-lg">{req.title}</CardTitle>
                      <CardDescription className="line-clamp-2">{req.description}</CardDescription>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <Badge variant={status.variant} className="flex items-center gap-1">
                        <StatusIcon className="h-3 w-3" />
                        {status.label}
                      </Badge>
                      {req.type && (
                        <Badge variant="outline">
                          {typeMap[req.type] || 'IT專項'}
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-6 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <span>IT主責 (Assigned IT PM):</span>
                      <span className="font-medium text-foreground">
                        {req.assignedPm ? `${req.assignedPm.name} (${req.assignedPm.nameCn})` : "未分派 (Not assigned)"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span>建立於 (Created):</span>
                      <span className="font-medium text-foreground">
                        {req.createdAt.toLocaleDateString()}
                      </span>
                    </div>
                    {req.initiatives.length > 0 && (
                      <div className="flex items-center gap-2">
                        <span>戰略主題 (Initiatives):</span>
                        <span className="font-medium text-foreground">{req.initiatives.length}</span>
                      </div>
                    )}
                  </div>
                  {req.status === 'declined' && req.declineReason && (
                    <div className="mt-3 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                      <span className="font-medium">拒絕原因 (Decline Reason):</span> {req.declineReason}
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
