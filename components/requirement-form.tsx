"use client"

import React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, Upload, Plus, Trash2, ChevronDown, ChevronRight } from "lucide-react"
import { 
  type User, 
  type Requirement,
  type Initiative, 
  type Epic, 
  type UserStory,
  type RequirementType,
  type BugFixDetails,
  mockSystems,
  itPmUsers, 
  generateBugFixCode,
  generateFaultNo,
  createEmptyInitiative, 
  createEmptyEpic, 
  createEmptyUserStory 
} from "@/lib/sdlc-store"
import { useRequirements } from "@/components/requirements-context"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"

interface RequirementFormProps {
  currentUser: User
  initialType?: string
  initialData?: Requirement
  onCancel: () => void
  onSuccess: () => void
}

export function RequirementForm({ currentUser, initialType, initialData, onCancel, onSuccess }: RequirementFormProps) {
  const { addRequirement, updateRequirement, deleteRequirement, requirements, createProject, updateProject } = useRequirements()
  const [title, setTitle] = useState(initialData?.title || "")
  const [description, setDescription] = useState(initialData?.description || "")
  const [assignedPmId, setAssignedPmId] = useState<string>(initialData?.assignedPm?.id || "")
  const [documentName, setDocumentName] = useState<string>(initialData?.documentName || "")
  const [initiatives, setInitiatives] = useState<Initiative[]>(initialData?.initiatives || [])
  const [expandedInitiatives, setExpandedInitiatives] = useState<Set<string>>(new Set())
  const [expandedEpics, setExpandedEpics] = useState<Set<string>>(new Set())
  const [showBugFixReport, setShowBugFixReport] = useState(false)
  const [showReferral, setShowReferral] = useState(false)
  const [referralSystem, setReferralSystem] = useState<string>("")

  // Bug Fix Form State
  const [bugFixDetails, setBugFixDetails] = useState<BugFixDetails>(initialData?.bugFixDetails || {
    reporterName: currentUser.name,
    reporterStaffId: '12345678',
    reportTeam: currentUser.department,
    reportDate: new Date().toISOString().split('T')[0],
    contactNumber: '',
    requestSubmissionDatetime: (() => {
      const now = new Date();
      return `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getDate()).padStart(2, '0')} ${now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })}`;
    })(),
    raisedByBusinessUnit: false,
    discoveryTime: '',
    handlingTime: '',
    systemCodes: [],
    briefDescription: '',
    detailedDescription: '',
    severity: 'C',
    impactCustomer: false,
    impactFinance: false,
    impactReputation: false,
    impactBusinessOps: 'no',
    impactRmbClearing: 'no',
    impactOtherSystems: 'no',
    affectedBranches: []
  })

  // Helper for bug fix form updates
  const updateBugFix = (updates: Partial<BugFixDetails>) => {
    setBugFixDetails(prev => ({ ...prev, ...updates }))
  }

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

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setDocumentName(file.name)
    }
  }

  const addInitiative = () => {
    const newInit = createEmptyInitiative()
    setInitiatives(prev => [...prev, newInit])
    setExpandedInitiatives(prev => new Set([...prev, newInit.id]))
  }

  const updateInitiative = (id: string, updates: Partial<Initiative>) => {
    setInitiatives(prev => prev.map(init => 
      init.id === id ? { ...init, ...updates } : init
    ))
  }

  const removeInitiative = (id: string) => {
    setInitiatives(prev => prev.filter(init => init.id !== id))
  }

  const addEpic = (initiativeId: string) => {
    const newEpic = createEmptyEpic()
    setInitiatives(prev => prev.map(init => 
      init.id === initiativeId 
        ? { ...init, epics: [...init.epics, newEpic] }
        : init
    ))
    setExpandedEpics(prev => new Set([...prev, newEpic.id]))
  }

  const updateEpic = (initiativeId: string, epicId: string, updates: Partial<Epic>) => {
    setInitiatives(prev => prev.map(init => 
      init.id === initiativeId 
        ? { ...init, epics: init.epics.map(epic => 
            epic.id === epicId ? { ...epic, ...updates } : epic
          )}
        : init
    ))
  }

  const removeEpic = (initiativeId: string, epicId: string) => {
    setInitiatives(prev => prev.map(init => 
      init.id === initiativeId 
        ? { ...init, epics: init.epics.filter(epic => epic.id !== epicId) }
        : init
    ))
  }

  const addUserStory = (initiativeId: string, epicId: string) => {
    setInitiatives(prev => prev.map(init => 
      init.id === initiativeId 
        ? { ...init, epics: init.epics.map(epic => 
            epic.id === epicId 
              ? { ...epic, userStories: [...epic.userStories, createEmptyUserStory()] }
              : epic
          )}
        : init
    ))
  }

  const updateUserStory = (initiativeId: string, epicId: string, storyId: string, updates: Partial<UserStory>) => {
    setInitiatives(prev => prev.map(init => 
      init.id === initiativeId 
        ? { ...init, epics: init.epics.map(epic => 
            epic.id === epicId 
              ? { ...epic, userStories: epic.userStories.map(story => 
                  story.id === storyId ? { ...story, ...updates } : story
                )}
              : epic
          )}
        : init
    ))
  }

  const removeUserStory = (initiativeId: string, epicId: string, storyId: string) => {
    setInitiatives(prev => prev.map(init => 
      init.id === initiativeId 
        ? { ...init, epics: init.epics.map(epic => 
            epic.id === epicId 
              ? { ...epic, userStories: epic.userStories.filter(story => story.id !== storyId) }
              : epic
          )}
        : init
    ))
  }

  const handleSaveDraft = () => {
    if (initialData) {
        const isSystemOwner = currentUser.role === 'system_owner'
        updateRequirement(initialData.id, {
            title: initialType === 'bug_fix' ? initialData.title : title, // Keep old title if bug fix to preserve code if present
            description: initialType === 'bug_fix' ? bugFixDetails.detailedDescription : description,
            type: initialType as RequirementType,
            assignedPm: initialType === 'bug_fix' ? null : (assignedPmId ? itPmUsers.find(u => u.id === assignedPmId) || null : null),
            status: isSystemOwner ? 'pending_system_owner' : 'draft',
            documentName: documentName || undefined,
            initiatives,
            bugFixDetails: initialType === 'bug_fix' ? bugFixDetails : undefined
        })
    } else {
        if (initialType === 'bug_fix') {
          addRequirement({
            title: bugFixDetails.briefDescription || "Untitled Bug Fix",
            description: bugFixDetails.detailedDescription,
            submittedBy: currentUser,
            type: 'bug_fix',
            assignedPm: null,
            status: 'draft',
            documentName: documentName || undefined,
            initiatives: [],
            bugFixDetails
          })
        } else {
          addRequirement({
            title: title || "Untitled Requirement",
            description,
            submittedBy: currentUser,
            type: initialType as RequirementType,
            assignedPm: assignedPmId ? itPmUsers.find(u => u.id === assignedPmId) || null : null,
            status: 'draft',
            documentName: documentName || undefined,
            initiatives
          })
        }
    }
    onSuccess()
  }

  const handleDelete = () => {
    if (initialData) {
        deleteRequirement(initialData.id)
        onSuccess()
    }
  }

  const handleSubmit = () => {
    // Validation
    if (initialType === 'bug_fix') {
      if (!bugFixDetails.briefDescription.trim()) return
      if (bugFixDetails.systemCodes.length === 0) {
        alert("Please select at least one System Code (請選擇至少一個作業編號)")
        return
      }

      // Check if we are editing an existing one with code
      let reqId = initialData?.id
      let finalTitle = ""

      if (initialData) {
          // If we have initial data, we reuse the title if it starts with code
          // Or we reconstruct if brief description changed, but keep the code
          const codeMatch = initialData.title.match(/^\[(\d+)\]/)
          if (codeMatch) {
              const code = codeMatch[1]
              finalTitle = `[${code}] ${bugFixDetails.systemCodes.join(' ')}`
          } else {
              // First submission from draft
              const currentYear = new Date().getFullYear()
              // Only count those that already have a code
              const bugFixCount = requirements.filter(r => r.type === 'bug_fix' && r.createdAt.getFullYear() === currentYear && r.title.match(/^\[(\d+)\]/)).length + 1
              const code = generateBugFixCode(bugFixCount, currentYear)
              finalTitle = `[${code}] ${bugFixDetails.systemCodes.join(' ')}`
              
              // No project creation requested (just show in My Requirements)
          }

          // If previously handled (returned by handler), send back to handler (assigned)
          // Otherwise send to manager (submitted)
          // Wait, if it's pending_system_owner, and the current user is the system owner, it should go to pending_division_head.
          // If the current user is the business user, it should go to pending_system_owner.
          const isSystemOwner = currentUser.role === 'system_owner'
          let nextStatus = isSystemOwner ? 'pending_division_head' : 'pending_system_owner'
          
          let finalBugFixDetails = { ...bugFixDetails }
          if (isSystemOwner && showReferral && referralSystem) {
              nextStatus = 'pending_system_owner'
              finalBugFixDetails.referredFrom = bugFixDetails.systemCodes[0]
              finalBugFixDetails.systemCodes = [referralSystem]
              finalBugFixDetails.requestCategory = undefined
              const codeMatch = initialData.title.match(/^\[(\d+)\]/)
              if (codeMatch) {
                  finalTitle = `[${codeMatch[1]}] ${referralSystem}`
              }
          }

          updateRequirement(initialData.id, {
            title: finalTitle,
            description: bugFixDetails.detailedDescription,
            status: nextStatus as any,
            documentName: documentName || undefined,
            bugFixDetails: finalBugFixDetails,
            // Clear rejection info on resubmit
            declineReason: undefined,
            returnedAt: undefined
          })
      } else {
          // New submission
          const currentYear = new Date().getFullYear()
          const bugFixCount = requirements.filter(r => r.type === 'bug_fix' && r.createdAt.getFullYear() === currentYear && r.title.match(/^\[(\d+)\]/)).length + 1
          const code = generateBugFixCode(bugFixCount, currentYear)
          finalTitle = `[${code}] ${bugFixDetails.systemCodes.join(' ')}`

          reqId = addRequirement({
            title: finalTitle,
            description: bugFixDetails.detailedDescription,
            submittedBy: currentUser,
            type: 'bug_fix',
            assignedPm: itPmUsers[0], // Default IT PM
            status: 'pending_system_owner',
            documentName: documentName || undefined,
            initiatives: [],
            bugFixDetails
          })
          
           // No project creation requested
      }
      
      onSuccess()
      return
    }

    if (!title.trim() || !assignedPmId) return

    if (initialData) {
        updateRequirement(initialData.id, {
            title,
            description,
            assignedPm: itPmUsers.find(u => u.id === assignedPmId) || null,
            status: 'submitted',
            documentName: documentName || undefined,
            initiatives
        })
    } else {
        const assignedPm = itPmUsers.find(u => u.id === assignedPmId) || null
        addRequirement({
          title,
          description,
          submittedBy: currentUser,
          type: initialType as RequirementType,
          assignedPm,
          status: 'submitted',
          documentName: documentName || undefined,
          initiatives,
          bugFixDetails: undefined
        })
    }

    onSuccess()
  }

  // Render Bug Fix Form
  if (initialType === 'bug_fix') {
    const currentYear = new Date().getFullYear()
    const bugFixCount = requirements.filter(r => r.type === 'bug_fix' && r.createdAt.getFullYear() === currentYear && r.title.match(/^\[(\d+)\]/)).length + 1
    const requestCode = initialData?.title.match(/^\[(\d+)\]/) ? initialData.title.match(/^\[(\d+)\]/)![1] : generateBugFixCode(bugFixCount, currentYear)

    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={onCancel}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h2 className="text-2xl font-semibold text-foreground">Create Requirement - IT系統問題處理請求 (IT System Issue Handling Request)</h2>
            <p className="text-muted-foreground">Submit an IT system issue handling request (提交IT系統問題處理請求)</p>
          </div>
        </div>

        {initialData?.declineReason && (
            <div className="bg-destructive/10 border border-destructive/20 rounded-md p-4 text-sm text-destructive font-medium">
                <p>This report was returned (此報告已被退回):</p>
                <p className="mt-1">{initialData.declineReason}</p>
                {initialData.returnedAt && <p className="mt-1 text-xs opacity-80">at {initialData.returnedAt.toLocaleString()}</p>}
            </div>
        )}

        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Basic info (基本資料)</CardTitle>
              <div className="text-lg font-bold text-primary">
                請求編號 (Request No.): {requestCode}
              </div>
            </div>
          </CardHeader>
          <CardContent className="grid gap-6">
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label>填報人員 (Reporter)</Label>
                    <Input value={`${bugFixDetails.reporterName} (${bugFixDetails.reporterStaffId})`} disabled />
                </div>
                <div className="space-y-2">
                    <Label>報告組別 (Team)</Label>
                    <Input value={bugFixDetails.reportTeam} disabled />
                </div>
                <div className="space-y-2">
                    <Label>填報日期 (Date)</Label>
                    <Input value={bugFixDetails.reportDate} disabled />
                </div>
                <div className="space-y-2">
                    <Label>聯絡電話 (Contact Number)</Label>
                    <Input 
                        value={bugFixDetails.contactNumber || ''} 
                        onChange={(e) => updateBugFix({ contactNumber: e.target.value })}
                        placeholder="Enter contact number"
                    />
                </div>
                <div className="space-y-2">
                    <Label>請求提交時間 (Request Submission Datetime)</Label>
                    <Input value={bugFixDetails.requestSubmissionDatetime || ''} disabled />
                </div>
                <div className="flex items-end pb-2">
                    <div className="flex items-center space-x-2">
                        <Checkbox 
                            id="business-raised" 
                            checked={bugFixDetails.raisedByBusinessUnit}
                            onCheckedChange={(checked) => updateBugFix({ raisedByBusinessUnit: checked as boolean })}
                        />
                        <Label htmlFor="business-raised">事故由業務單位提出？ (Raised by Business Unit?)</Label>
                    </div>
                </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>IT事件資料 (IT Incident Data)</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-6">
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label>發現日期及時間 (Discovery Time)</Label>
                    <Input 
                        placeholder="YYYY-MM-DD HH:MM in 24hr format"
                        defaultValue={bugFixDetails.discoveryTime} 
                        onChange={(e) => updateBugFix({ discoveryTime: e.target.value })}
                        key={`dt-${initialData?.id || 'new'}`} 
                    />
                </div>
                <div className="space-y-2">
                    <Label>處理日期及時間 (Handling Time)</Label>
                    <Input 
                        placeholder="YYYY-MM-DD HH:MM in 24hr format"
                        defaultValue={bugFixDetails.handlingTime} 
                        onChange={(e) => updateBugFix({ handlingTime: e.target.value })}
                        key={`ht-${initialData?.id || 'new'}`}
                    />
                </div>
            </div>

            <div className="space-y-2">
                <Label>作業編號 (System Code)</Label>
                <div className="flex flex-wrap gap-2">
                   {/* Simplified multi-select using checkboxes for now */}
                   {mockSystems.map(sys => (
                       <div key={sys.code} className="flex items-center space-x-2 border p-2 rounded">
                           <Checkbox 
                                id={`sys-${sys.code}`}
                                checked={bugFixDetails.systemCodes.includes(sys.code)}
                                onCheckedChange={(checked) => {
                                    if (checked) updateBugFix({ systemCodes: [...bugFixDetails.systemCodes, sys.code] })
                                    else updateBugFix({ systemCodes: bugFixDetails.systemCodes.filter(c => c !== sys.code) })
                                }}
                           />
                           <Label htmlFor={`sys-${sys.code}`} className="cursor-pointer">{sys.code}</Label>
                       </div>
                   ))}
                </div>
            </div>

            <div className="space-y-2">
                <Label>故障簡述 (Brief Description)</Label>
                <Input 
                    value={bugFixDetails.briefDescription} 
                    onChange={(e) => updateBugFix({ briefDescription: e.target.value })}
                />
            </div>
            
            <div className="space-y-2">
                <Label>事件詳述 (Detailed Description)</Label>
                <Textarea 
                    rows={4}
                    value={bugFixDetails.detailedDescription} 
                    onChange={(e) => updateBugFix({ detailedDescription: e.target.value })}
                />
            </div>
            
             <div className="space-y-2">
                <Label>嚴重程度 (Severity)</Label>
                <RadioGroup 
                    value={bugFixDetails.severity} 
                    onValueChange={(val: any) => updateBugFix({ severity: val })}
                    className="flex gap-4"
                >
                    {['A', 'B', 'C', 'D', 'E'].map(level => (
                        <div key={level} className="flex items-center space-x-2">
                            <RadioGroupItem value={level} id={`sev-${level}`} />
                            <Label htmlFor={`sev-${level}`}>{level}</Label>
                        </div>
                    ))}
                </RadioGroup>
            </div>
          </CardContent>
        </Card>

        {currentUser.role === 'system_owner' && (
          <Card>
            <CardHeader>
              <CardTitle>IT部回覆 (IT Department Reply)</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-6">
              <div className="space-y-2">
                <Label>請求分類 (Request Category)</Label>
                <Select 
                  value={bugFixDetails.requestCategory || ""} 
                  onValueChange={(val: any) => updateBugFix({ requestCategory: val })}
                >
                  <SelectTrigger><SelectValue placeholder="Select Category" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="it_fault">IT故障 (IT Fault)</SelectItem>
                    <SelectItem value="non_it_fault">非IT故障 (Non-IT Fault)</SelectItem>
                    <SelectItem value="duplicate">重複請求 (Duplicate Request)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {bugFixDetails.requestCategory === 'duplicate' && (
                <div className="space-y-2">
                  <Label>重複請求編號 (Duplicate Request No.)</Label>
                  <Input 
                    value={bugFixDetails.duplicateRequestNo || ''} 
                    onChange={(e) => updateBugFix({ duplicateRequestNo: e.target.value })}
                    placeholder="Enter corresponding request number"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>作業編號 (System Code)</Label>
                  <Input value={bugFixDetails.systemCodes.join(', ')} disabled />
                </div>
                <div className="space-y-2">
                  <Label>系統負責組別 (System Owner Team)</Label>
                  <Input value={mockSystems.find(s => bugFixDetails.systemCodes.includes(s.code))?.businessOwnerUnit || 'SW&E'} disabled />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>處理人員 (Handler)</Label>
                  <Input 
                    value={bugFixDetails.handlerName || currentUser.name} 
                    onChange={(e) => updateBugFix({ handlerName: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>複檢人員 (Reviewer)</Label>
                  <Input 
                    value={bugFixDetails.reviewerName || ''} 
                    disabled
                    placeholder="To be filled by QM upon approval"
                  />
                </div>
              </div>

              {!showBugFixReport && !showReferral && (
                <div className="flex gap-4 mt-4">
                  {(bugFixDetails.requestCategory === 'it_fault' || bugFixDetails.requestCategory === 'non_it_fault') && (
                    <Button onClick={() => {
                      setShowBugFixReport(true)
                      if (!bugFixDetails.faultNo) {
                        const currentYear = new Date().getFullYear()
                        const faultCount = requirements.filter(r => r.type === 'bug_fix' && r.bugFixDetails?.faultNo && r.createdAt.getFullYear() === currentYear).length + 1
                        const faultNo = generateFaultNo(faultCount, currentYear)
                        const now = new Date()
                        const faultCreationDatetime = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
                        updateBugFix({ faultNo, faultCreationDatetime })
                      }
                    }} className="flex-1">
                      Create Bug Fix Report (建立故障報告)
                    </Button>
                  )}
                  <Button variant="outline" onClick={() => setShowReferral(true)} className="flex-1">
                    轉介組別 (Refer to another system)
                  </Button>
                </div>
              )}

              {showReferral && (
                <div className="space-y-4 mt-4 p-4 border rounded-lg bg-muted/30">
                  <div className="space-y-2">
                    <Label>轉介至系統 (Refer to System)</Label>
                    <Select value={referralSystem} onValueChange={setReferralSystem}>
                      <SelectTrigger><SelectValue placeholder="Select system..." /></SelectTrigger>
                      <SelectContent>
                        {mockSystems.filter(s => !bugFixDetails.systemCodes.includes(s.code)).map(s => (
                          <SelectItem key={s.code} value={s.code}>{s.code} - {s.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button variant="ghost" onClick={() => setShowReferral(false)}>Cancel Referral (取消轉介)</Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {currentUser.role === 'system_owner' && showBugFixReport && (
        <Card>
            <CardHeader>
                <CardTitle>Impact Analysis (影響情況)</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-6">
                <div className="grid grid-cols-2 gap-4 bg-muted/50 p-4 rounded-lg mb-4">
                    <div>
                        <span className="text-sm text-muted-foreground block">故障編號 (Fault No.)</span>
                        <span className="font-medium">{bugFixDetails.faultNo || '-'}</span>
                    </div>
                    <div>
                        <span className="text-sm text-muted-foreground block">故障建立日期/時間 (Fault Creation Datetime)</span>
                        <span className="font-medium">{bugFixDetails.faultCreationDatetime || '-'}</span>
                    </div>
                </div>
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>故障原因 (Root Cause)</Label>
                        <Input 
                            value={bugFixDetails.rootCause || ''} 
                            onChange={(e) => updateBugFix({ rootCause: e.target.value })}
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>即時處理 (Immediate Action)</Label>
                            <Input 
                                value={bugFixDetails.immediateAction || ''} 
                                onChange={(e) => updateBugFix({ immediateAction: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>完成日期/時間 (Completion Datetime)</Label>
                            <Input 
                                placeholder="YYYY-MM-DD HH:MM"
                                value={bugFixDetails.immediateActionDatetime || ''} 
                                onChange={(e) => updateBugFix({ immediateActionDatetime: e.target.value })}
                            />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>長遠方案 (Long-term Solution)</Label>
                            <Input 
                                value={bugFixDetails.longTermSolution || ''} 
                                onChange={(e) => updateBugFix({ longTermSolution: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>完成日期/時間 (Completion Datetime)</Label>
                            <Input 
                                placeholder="YYYY-MM-DD HH:MM"
                                value={bugFixDetails.longTermSolutionDatetime || ''} 
                                onChange={(e) => updateBugFix({ longTermSolutionDatetime: e.target.value })}
                            />
                        </div>
                    </div>
                </div>
                
                <div className="space-y-4 pt-4 border-t">
                    <Label className="text-base font-semibold">Impact on (影響對象)</Label>
                     
                    {/* Customer */}
                    <div className="space-y-2 border-l-2 pl-4">
                        <div className="flex items-center space-x-2">
                            <Checkbox 
                                id="impact-customer"
                                checked={bugFixDetails.impactCustomer}
                                onCheckedChange={(c) => updateBugFix({ impactCustomer: c as boolean })}
                            />
                            <Label htmlFor="impact-customer">客戶（包括銀行同業）(Customer)</Label>
                        </div>
                        {bugFixDetails.impactCustomer && (
                             <Input 
                                placeholder="說明 (Description)" 
                                value={bugFixDetails.impactCustomerDesc || ''}
                                onChange={(e) => updateBugFix({ impactCustomerDesc: e.target.value })}
                             />
                        )}
                    </div>

                    {/* Finance */}
                    <div className="space-y-2 border-l-2 pl-4">
                        <div className="flex items-center space-x-2">
                            <Checkbox 
                                id="impact-finance"
                                checked={bugFixDetails.impactFinance}
                                onCheckedChange={(c) => updateBugFix({ impactFinance: c as boolean })}
                            />
                            <Label htmlFor="impact-finance">財務 (Finance)</Label>
                        </div>
                        {bugFixDetails.impactFinance && (
                             <Input 
                                placeholder="說明 (Description)" 
                                value={bugFixDetails.impactFinanceDesc || ''}
                                onChange={(e) => updateBugFix({ impactFinanceDesc: e.target.value })}
                             />
                        )}
                    </div>
                    
                    {/* Reputation */}
                    <div className="space-y-2 border-l-2 pl-4">
                        <div className="flex items-center space-x-2">
                            <Checkbox 
                                id="impact-reputation"
                                checked={bugFixDetails.impactReputation}
                                onCheckedChange={(c) => updateBugFix({ impactReputation: c as boolean })}
                            />
                            <Label htmlFor="impact-reputation">銀行形象及商譽 (Reputation)</Label>
                        </div>
                        {bugFixDetails.impactReputation && (
                             <Input 
                                placeholder="說明 (Description)" 
                                value={bugFixDetails.impactReputationDesc || ''}
                                onChange={(e) => updateBugFix({ impactReputationDesc: e.target.value })}
                             />
                        )}
                    </div>
                </div>
                
                 <div className="space-y-4 pt-4 border-t">
                     {/* Business Ops */}
                     <div className="space-y-2">
                        <Label>影響業務單位日常運作？ (Impact Business Ops?)</Label>
                        <RadioGroup 
                            value={bugFixDetails.impactBusinessOps} 
                            onValueChange={(v: any) => updateBugFix({ impactBusinessOps: v })}
                            className="flex gap-4"
                        >
                             <div className="flex items-center space-x-2"><RadioGroupItem value="yes" id="ops-yes" /><Label htmlFor="ops-yes">Yes</Label></div>
                             <div className="flex items-center space-x-2"><RadioGroupItem value="no" id="ops-no" /><Label htmlFor="ops-no">No</Label></div>
                             <div className="flex items-center space-x-2"><RadioGroupItem value="unknown" id="ops-unk" /><Label htmlFor="ops-unk">Cannot Tell</Label></div>
                        </RadioGroup>
                        {bugFixDetails.impactBusinessOps === 'yes' && (
                             <Input 
                                placeholder="說明 (Description)" 
                                value={bugFixDetails.impactBusinessOpsDesc || ''}
                                onChange={(e) => updateBugFix({ impactBusinessOpsDesc: e.target.value })}
                             />
                        )}
                     </div>

                     {/* RMB Clearing */}
                     <div className="space-y-2">
                        <Label>影響人民幣清算業務？ (Impact RMB Clearing?)</Label>
                        <RadioGroup 
                            value={bugFixDetails.impactRmbClearing} 
                            onValueChange={(v: any) => updateBugFix({ impactRmbClearing: v })}
                            className="flex gap-4"
                        >
                             <div className="flex items-center space-x-2"><RadioGroupItem value="yes" id="rmb-yes" /><Label htmlFor="rmb-yes">Yes</Label></div>
                             <div className="flex items-center space-x-2"><RadioGroupItem value="no" id="rmb-no" /><Label htmlFor="rmb-no">No</Label></div>
                             <div className="flex items-center space-x-2"><RadioGroupItem value="unknown" id="rmb-unk" /><Label htmlFor="rmb-unk">Cannot Tell</Label></div>
                        </RadioGroup>
                        {bugFixDetails.impactRmbClearing === 'yes' && (
                             <Input 
                                placeholder="說明 (Description)" 
                                value={bugFixDetails.impactRmbClearingDesc || ''}
                                onChange={(e) => updateBugFix({ impactRmbClearingDesc: e.target.value })}
                             />
                        )}
                     </div>

                      {/* Other Systems */}
                     <div className="space-y-2">
                        <Label>影響其他系統？ (Impact Other Systems?)</Label>
                        <RadioGroup 
                            value={bugFixDetails.impactOtherSystems} 
                            onValueChange={(v: any) => updateBugFix({ impactOtherSystems: v })}
                            className="flex gap-4"
                        >
                             <div className="flex items-center space-x-2"><RadioGroupItem value="yes" id="other-yes" /><Label htmlFor="other-yes">Yes</Label></div>
                             <div className="flex items-center space-x-2"><RadioGroupItem value="no" id="other-no" /><Label htmlFor="other-no">No</Label></div>
                             <div className="flex items-center space-x-2"><RadioGroupItem value="unknown" id="other-unk" /><Label htmlFor="other-unk">Cannot Tell</Label></div>
                        </RadioGroup>
                        {bugFixDetails.impactOtherSystems === 'yes' && (
                             <Input 
                                placeholder="說明 (Description)" 
                                value={bugFixDetails.impactOtherSystemsDesc || ''}
                                onChange={(e) => updateBugFix({ impactOtherSystemsDesc: e.target.value })}
                             />
                        )}
                     </div>
                 </div>

                 <div className="space-y-2 pt-4 border-t">
                    <Label>系統未能提供服務時段 (Service Downtime)</Label>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <span className="text-xs text-muted-foreground">停止日期及時間 (Stop Time)</span>
                            <Input 
                                placeholder="YYYY-MM-DD HH:MM"
                                defaultValue={bugFixDetails.downtimeStart || ''} 
                                onChange={(e) => updateBugFix({ downtimeStart: e.target.value })}
                                key={`ds-${initialData?.id || 'new'}`}
                            />
                        </div>
                        <div className="space-y-1">
                            <span className="text-xs text-muted-foreground">恢復日期及時間 (Resume Time)</span>
                            <Input 
                                placeholder="YYYY-MM-DD HH:MM"
                                defaultValue={bugFixDetails.downtimeEnd || ''} 
                                onChange={(e) => updateBugFix({ downtimeEnd: e.target.value })}
                                key={`de-${initialData?.id || 'new'}`}
                            />
                        </div>
                    </div>
                </div>

                <div className="space-y-2">
                     <Label>受影響分行 (Affected Branches)</Label>
                     <Select 
                        value={bugFixDetails.affectedBranches[0] || ""} 
                        onValueChange={(val) => updateBugFix({ affectedBranches: [...bugFixDetails.affectedBranches, val] })}
                     > 
                        <SelectTrigger><SelectValue placeholder="Select Branch" /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="A01">A01 - Central</SelectItem>
                            <SelectItem value="A02">A02 - Wanchai</SelectItem>
                            <SelectItem value="B03">B03 - Kowlenn</SelectItem>
                        </SelectContent>
                     </Select>
                     <div className="flex flex-wrap gap-2 mt-2">
                         {bugFixDetails.affectedBranches.map((b, idx) => (
                             <div key={idx} className="bg-secondary text-secondary-foreground px-2 py-1 rounded text-sm flex items-center gap-1">
                                 {b}
                                 <Trash2 className="h-3 w-3 cursor-pointer" onClick={() => updateBugFix({ affectedBranches: bugFixDetails.affectedBranches.filter(br => br !== b) })} />
                             </div>
                         ))}
                     </div>
                </div>

                <div className="space-y-2">
                    <Label>其他影響情況 (Other Impacts)</Label>
                    <Textarea 
                        value={bugFixDetails.otherImpacts || ''} 
                        onChange={(e) => updateBugFix({ otherImpacts: e.target.value })}
                    />
                </div>
                
                 <div className="space-y-2">
                    <Label>應變處理 (Contingency Handling)</Label>
                    <Textarea 
                         rows={4}
                        value={bugFixDetails.contingencyHandling || ''} 
                        onChange={(e) => updateBugFix({ contingencyHandling: e.target.value })}
                    />
                </div>
            </CardContent>
        </Card>
        )}

        <Card>
            <CardHeader><CardTitle>Attachments (附件)</CardTitle></CardHeader>
            <CardContent>
              <div className="rounded-lg border-2 border-dashed border-border p-8 text-center">
                <Upload className="mx-auto h-10 w-10 text-muted-foreground" />
                <p className="mt-2 text-sm text-muted-foreground">
                  Drag and drop your file here, or click to browse (將檔案拖放到此處，或點擊瀏覽)
                </p>
                <input
                  type="file"
                  className="hidden"
                  id="file-upload-bug"
                  onChange={handleFileUpload}
                />
                 {documentName && (
                  <div className="mt-4 flex items-center justify-center gap-2 text-sm text-blue-600">
                    <span>{documentName}</span>
                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setDocumentName("")}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                )}
                <Button variant="outline" className="mt-4" onClick={() => document.getElementById('file-upload-bug')?.click()}>
                  Browse Files (瀏覽檔案)
                </Button>
              </div>
            </CardContent>
        </Card>

        <div className="flex justify-end gap-2">
          {initialData && (initialData.status === 'draft' || initialData.status === 'returned') && (
              <Button variant="destructive" onClick={handleDelete} className="mr-auto">Delete (刪除)</Button>
          )}
          <Button variant="ghost" onClick={handleSaveDraft} type="button">
             {currentUser.role === 'system_owner' ? 'Save Progress (儲存進度)' : (initialData ? 'Update Draft (更新草稿)' : 'Save Draft (儲存草稿)')}
          </Button>
          <Button variant="outline" onClick={onCancel} type="button">Cancel (取消)</Button>
          <Button 
            onClick={handleSubmit} 
            type="button" 
            disabled={
              !bugFixDetails.briefDescription.trim() || 
              bugFixDetails.systemCodes.length === 0 ||
              (currentUser.role === 'system_owner' && !showReferral && !bugFixDetails.requestCategory) ||
              (currentUser.role === 'system_owner' && !showReferral && bugFixDetails.requestCategory === 'duplicate' && !bugFixDetails.duplicateRequestNo) ||
              (currentUser.role === 'system_owner' && !showReferral && (bugFixDetails.requestCategory === 'it_fault' || bugFixDetails.requestCategory === 'non_it_fault') && !showBugFixReport) ||
              (currentUser.role === 'system_owner' && showReferral && !referralSystem)
            }
          >
              {currentUser.role === 'system_owner' ? (showReferral ? 'Submit Referral (提交轉介)' : 'Submit Impact Analysis (提交影響情況)') : (initialData?.status === 'returned' ? 'Resubmit Report (重新提交)' : 'Submit Bug Report (提交故障報告)')}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onCancel}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h2 className="text-2xl font-semibold text-foreground">Create Requirement (建立需求)</h2>
          <p className="text-muted-foreground">Submit a new project requirement (提交新的項目需求)</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Basic Information (基本資訊)</CardTitle>
          <CardDescription>Provide the basic details of your requirement (提供需求的基本詳細資訊)</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title (標題)</Label>
            <Input 
              id="title" 
              placeholder="Enter requirement title (輸入需求標題)" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description (描述)</Label>
            <Textarea 
              id="description" 
              placeholder="Describe your requirement in detail (詳細描述您的需求)" 
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="pm">Assign IT PM (指派 IT 主責)</Label>
            <Select value={assignedPmId} onValueChange={setAssignedPmId}>
              <SelectTrigger>
                <SelectValue placeholder="Select an IT PM (選擇 IT 主責)" />
              </SelectTrigger>
              <SelectContent>
                {itPmUsers.map(pm => (
                  <SelectItem key={pm.id} value={pm.id}>
                    {pm.name} ({pm.nameCn}) - {pm.department}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Requirement Details (需求明細)</CardTitle>
          <CardDescription>Upload a document or define agile artifacts (上傳文件或定義敏捷工件)</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="upload" className="space-y-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="upload">Upload Document (上傳文件)</TabsTrigger>
              <TabsTrigger value="agile">Agile Artifacts (敏捷工件)</TabsTrigger>
            </TabsList>

            <TabsContent value="upload" className="space-y-4">
              <div className="rounded-lg border-2 border-dashed border-border p-8 text-center">
                <Upload className="mx-auto h-10 w-10 text-muted-foreground" />
                <p className="mt-2 text-sm text-muted-foreground">
                  Drag and drop your file here, or click to browse (將檔案拖放到此處，或點擊瀏覽)
                </p>
                <input
                  type="file"
                  className="hidden"
                  id="file-upload"
                  onChange={handleFileUpload}
                  accept=".pdf,.doc,.docx,.xls,.xlsx"
                />
                <Button variant="outline" className="mt-4 bg-transparent" asChild>
                  <label htmlFor="file-upload" className="cursor-pointer">
                    Choose File (選擇檔案)
                  </label>
                </Button>
                {documentName && (
                  <p className="mt-4 text-sm font-medium text-foreground">
                    Selected (已選擇): {documentName}
                  </p>
                )}
              </div>
            </TabsContent>

            <TabsContent value="agile" className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Define your requirements using Initiatives, Epics, and User Stories (使用戰略主題、史詩和用戶故事定義您的需求)
                </p>
                <Button variant="outline" size="sm" onClick={addInitiative} className="gap-1 bg-transparent">
                  <Plus className="h-4 w-4" />
                  Add Initiative (新增戰略主題)
                </Button>
              </div>

              {initiatives.length === 0 ? (
                <div className="rounded-lg border border-dashed border-border p-8 text-center">
                  <p className="text-sm text-muted-foreground">
                    No initiatives yet. Click "Add Initiative" to start defining your requirements. (尚未有戰略主題。點擊「新增戰略主題」以開始定義您的需求。)
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {initiatives.map((initiative, initIndex) => (
                    <Collapsible 
                      key={initiative.id} 
                      open={expandedInitiatives.has(initiative.id)}
                      onOpenChange={() => toggleInitiative(initiative.id)}
                    >
                      <Card>
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <CollapsibleTrigger className="flex items-center gap-2 text-left">
                              {expandedInitiatives.has(initiative.id) 
                                ? <ChevronDown className="h-4 w-4" />
                                : <ChevronRight className="h-4 w-4" />
                              }
                              <span className="text-sm font-medium text-primary">Initiative {initIndex + 1} (戰略主題 {initIndex + 1})</span>
                              {initiative.title && (
                                <span className="text-sm text-foreground">: {initiative.title}</span>
                              )}
                            </CollapsibleTrigger>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 text-muted-foreground hover:text-destructive"
                              onClick={() => removeInitiative(initiative.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </CardHeader>
                        <CollapsibleContent>
                          <CardContent className="space-y-4 pt-0">
                            <div className="space-y-2">
                              <Label>Title (標題)</Label>
                              <Input 
                                placeholder="Initiative title (戰略主題標題)"
                                value={initiative.title}
                                onChange={(e) => updateInitiative(initiative.id, { title: e.target.value })}
                              />
                            </div>
                            <div className="space-y-2">
                              <Label>Description (描述)</Label>
                              <Textarea 
                                placeholder="Describe this initiative (描述此戰略主題)"
                                rows={2}
                                value={initiative.description}
                                onChange={(e) => updateInitiative(initiative.id, { description: e.target.value })}
                              />
                            </div>

                            <div className="ml-4 border-l-2 border-border pl-4">
                              <div className="mb-3 flex items-center justify-between">
                                <span className="text-sm font-medium text-muted-foreground">Epics (史詩)</span>
                                <Button 
                                  variant="outline" 
                                  size="sm" 
                                  onClick={() => addEpic(initiative.id)}
                                  className="h-7 gap-1 text-xs"
                                >
                                  <Plus className="h-3 w-3" />
                                  Add Epic (新增史詩)
                                </Button>
                              </div>

                              {initiative.epics.length === 0 ? (
                                <p className="text-sm text-muted-foreground">No epics yet (尚未有史詩)</p>
                              ) : (
                                <div className="space-y-3">
                                  {initiative.epics.map((epic, epicIndex) => (
                                    <Collapsible 
                                      key={epic.id}
                                      open={expandedEpics.has(epic.id)}
                                      onOpenChange={() => toggleEpic(epic.id)}
                                    >
                                      <Card className="bg-muted/30">
                                        <CardHeader className="pb-2 pt-3">
                                          <div className="flex items-center justify-between">
                                            <CollapsibleTrigger className="flex items-center gap-2 text-left">
                                              {expandedEpics.has(epic.id) 
                                                ? <ChevronDown className="h-3 w-3" />
                                                : <ChevronRight className="h-3 w-3" />
                                              }
                                              <span className="text-xs font-medium text-accent">Epic {epicIndex + 1} (史詩 {epicIndex + 1})</span>
                                              {epic.title && (
                                                <span className="text-xs text-foreground">: {epic.title}</span>
                                              )}
                                            </CollapsibleTrigger>
                                            <Button 
                                              variant="ghost" 
                                              size="icon" 
                                              className="h-6 w-6 text-muted-foreground hover:text-destructive"
                                              onClick={() => removeEpic(initiative.id, epic.id)}
                                            >
                                              <Trash2 className="h-3 w-3" />
                                            </Button>
                                          </div>
                                        </CardHeader>
                                        <CollapsibleContent>
                                          <CardContent className="space-y-3 pb-3 pt-0">
                                            <Input 
                                              placeholder="Epic title (史詩標題)"
                                              className="h-8 text-sm"
                                              value={epic.title}
                                              onChange={(e) => updateEpic(initiative.id, epic.id, { title: e.target.value })}
                                            />
                                            <Textarea 
                                              placeholder="Epic description (史詩描述)"
                                              rows={2}
                                              className="text-sm"
                                              value={epic.description}
                                              onChange={(e) => updateEpic(initiative.id, epic.id, { description: e.target.value })}
                                            />

                                            <div className="ml-4 border-l border-border pl-3">
                                              <div className="mb-2 flex items-center justify-between">
                                                <span className="text-xs font-medium text-muted-foreground">User Stories (用戶故事)</span>
                                                <Button 
                                                  variant="ghost" 
                                                  size="sm" 
                                                  onClick={() => addUserStory(initiative.id, epic.id)}
                                                  className="h-6 gap-1 text-xs"
                                                >
                                                  <Plus className="h-3 w-3" />
                                                  Add Story (新增故事)
                                                </Button>
                                              </div>

                                              {epic.userStories.length === 0 ? (
                                                <p className="text-xs text-muted-foreground">No user stories yet (尚未有用戶故事)</p>
                                              ) : (
                                                <div className="space-y-2">
                                                  {epic.userStories.map((story, storyIndex) => (
                                                    <Card key={story.id} className="bg-card">
                                                      <CardContent className="space-y-2 p-3">
                                                        <div className="flex items-center justify-between">
                                                          <span className="text-xs font-medium text-muted-foreground">
                                                            User Story {storyIndex + 1} (用戶故事 {storyIndex + 1})
                                                          </span>
                                                          <div className="flex items-center gap-2">
                                                            <Select 
                                                              value={story.priority}
                                                              onValueChange={(val) => updateUserStory(
                                                                initiative.id, epic.id, story.id, 
                                                                { priority: val as 'high' | 'medium' | 'low' }
                                                              )}
                                                            >
                                                              <SelectTrigger className="h-6 w-20 text-xs">
                                                                <SelectValue />
                                                              </SelectTrigger>
                                                              <SelectContent>
                                                                <SelectItem value="high">High (高)</SelectItem>
                                                                <SelectItem value="medium">Medium (中)</SelectItem>
                                                                <SelectItem value="low">Low (低)</SelectItem>
                                                              </SelectContent>
                                                            </Select>
                                                            <Button 
                                                              variant="ghost" 
                                                              size="icon" 
                                                              className="h-6 w-6 text-muted-foreground hover:text-destructive"
                                                              onClick={() => removeUserStory(initiative.id, epic.id, story.id)}
                                                            >
                                                              <Trash2 className="h-3 w-3" />
                                                            </Button>
                                                          </div>
                                                        </div>
                                                        <Input 
                                                          placeholder="As a [user], I want [feature] so that [benefit] (作為 [用戶]，我想要 [功能]，以便 [好處])"
                                                          className="h-7 text-xs"
                                                          value={story.title}
                                                          onChange={(e) => updateUserStory(
                                                            initiative.id, epic.id, story.id, 
                                                            { title: e.target.value }
                                                          )}
                                                        />
                                                        <Textarea 
                                                          placeholder="Description (描述)"
                                                          rows={2}
                                                          className="text-xs"
                                                          value={story.description}
                                                          onChange={(e) => updateUserStory(
                                                            initiative.id, epic.id, story.id, 
                                                            { description: e.target.value }
                                                          )}
                                                        />
                                                        <Textarea 
                                                          placeholder="Acceptance criteria (one per line) (驗收標準 - 每行一項)"
                                                          rows={2}
                                                          className="text-xs"
                                                          value={story.acceptanceCriteria}
                                                          onChange={(e) => updateUserStory(
                                                            initiative.id, epic.id, story.id, 
                                                            { acceptanceCriteria: e.target.value }
                                                          )}
                                                        />
                                                      </CardContent>
                                                    </Card>
                                                  ))}
                                                </div>
                                              )}
                                            </div>
                                          </CardContent>
                                        </CollapsibleContent>
                                      </Card>
                                    </Collapsible>
                                  ))}
                                </div>
                              )}
                            </div>
                          </CardContent>
                        </CollapsibleContent>
                      </Card>
                    </Collapsible>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        {initialData && (initialData.status === 'draft' || initialData.status === 'returned') && (
            <Button variant="destructive" onClick={handleDelete} className="mr-auto">Delete (刪除)</Button>
        )}
        <Button variant="ghost" onClick={handleSaveDraft} type="button">
             {initialData ? 'Update Draft (更新草稿)' : 'Save Draft (儲存草稿)'}
        </Button>
        <Button variant="outline" onClick={onCancel} type="button">Cancel (取消)</Button>
        <Button onClick={handleSubmit} disabled={!title.trim() || !assignedPmId} type="button">
          Submit Requirement (提交需求)
        </Button>
      </div>
    </div>
  )
}
