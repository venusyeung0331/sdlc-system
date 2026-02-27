"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, FileText, User, Calendar, Layers, Target, BookOpen } from "lucide-react"
import { type Requirement, type User as UserType } from "@/lib/sdlc-store"

const typeMap: Record<string, string> = {
  'it_project': 'IT專項',
  'business_project': '業務項目',
  'bug_fix': '故障修改',
  'non_logical': '非邏輯性修改'
}

interface RequirementDetailProps {
  requirement: Requirement
  onBack: () => void
  currentUser: UserType
  onEdit?: () => void
}

const statusConfig: Record<string, { label: string, variant: "secondary" | "default" | "destructive" }> = {
  draft: { label: "草稿 (Draft)", variant: "secondary" },
  submitted: { label: "已提交 (Submitted)", variant: "default" },
  accepted: { label: "已接受 (Accepted)", variant: "default" },
  declined: { label: "已拒絕 (Declined)", variant: "destructive" },
  returned: { label: "處理組別退回 (Returned)", variant: "destructive" },
  processing: { label: "處理中 (Processing)", variant: "default" },
  in_project: { label: "項目中 (In Project)", variant: "default" },
  assigned: { label: "已指派 (Assigned)", variant: "default" },
  pending_review: { label: "待覆核 (Pending Review)", variant: "default" },
  final_approved: { label: "故障修復完成 (Fixed)", variant: "default" },
  team_returned: { label: "統籌組別退回 (Team Returned)", variant: "destructive" },
  approved: { label: "已歸檔 (Archived)", variant: "default" },
  cancelled: { label: "已取消 (Cancelled)", variant: "destructive" },
  pending_division_head: { label: "待處主管審批 (Pending Division Head)", variant: "default" },
  pending_qm: { label: "待QM審核 (Pending QM)", variant: "default" },
}

const priorityConfig = {
  high: { label: "高 (High)", className: "bg-destructive/10 text-destructive" },
  medium: { label: "中 (Medium)", className: "bg-warning text-warning-foreground" },
  low: { label: "低 (Low)", className: "bg-muted text-muted-foreground" },
}

export function RequirementDetail({ requirement, onBack, onEdit }: RequirementDetailProps) {
  const status = statusConfig[requirement.status] || { label: requirement.status, variant: "secondary" as const }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-semibold text-foreground">{requirement.title}</h2>
            <Badge variant={status.variant}>{status.label}</Badge>
            {requirement.type && (
                <Badge variant="outline">
                    {typeMap[requirement.type] || 'IT專項'}
                </Badge>
            )}
          </div>
          <p className="text-muted-foreground">需求詳情 (Requirement Details)</p>
        </div>
        {onEdit && (
            <Button onClick={onEdit}>Edit & Resubmit (編輯並重新提交)</Button>
        )}
      </div>

 {(requirement.status === 'declined' || requirement.status === 'returned' || requirement.status === 'team_returned' || requirement.status === 'cancelled') && requirement.declineReason && (
        <Card className="border-destructive/50 bg-destructive/5 mb-6">
          <CardContent className="pt-6">
            <h3 className="mb-2 font-semibold text-destructive">
                {requirement.status === 'returned' ? 'Returned by Handler (由處理人員退回)' : 
                 requirement.status === 'team_returned' ? 'Returned by Team (由統籌組別退回)' :
                 requirement.status === 'cancelled' ? 'Cancelled by Team (由統籌組別取消)' :
                 'Decline Reason (拒絕原因)'}
            </h3>
            <p className="text-sm">{requirement.declineReason}</p>
             {requirement.returnedAt && (
                <p className="mt-2 text-xs text-muted-foreground">
                    Time: {requirement.returnedAt.toLocaleString()}
                </p>
            )}
          </CardContent>
        </Card>
      )}

      {requirement.status === 'declined' && !requirement.status.includes('returned') && requirement.declineReason && (
        <div className="hidden"></div> // Hide duplicate if already shown above
      )}

      {/* Legacy declined reasoning block removal if matched */}


      {requirement.status === 'declined' && requirement.declineReason && (
        <Card className="border-destructive/50 bg-destructive/5">
          <CardContent className="py-4">
            <div className="flex items-start gap-3">
              <div className="rounded-full bg-destructive/10 p-2">
                <FileText className="h-4 w-4 text-destructive" />
              </div>
              <div>
                <p className="font-medium text-destructive">需求被拒 (Requirement Declined)</p>
                <p className="mt-1 text-sm text-muted-foreground">{requirement.declineReason}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {requirement.bugFixDetails ? (
        <div className="grid gap-6">
          <Card>
            <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>IT System Issue Handling Request Details (IT系統問題處理請求詳情)</CardTitle>
                  <div className="text-lg font-bold text-primary">
                    請求編號 (Request No.): {requirement.title.match(/^\[(\d+)\]/) ? requirement.title.match(/^\[(\d+)\]/)![1] : '-'}
                  </div>
                </div>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid grid-cols-2 gap-x-8 gap-y-4">
                     <div>
                         <span className="text-sm text-muted-foreground block">Reporter (填報人員)</span>
                         <span className="font-medium">{requirement.bugFixDetails.reporterName} ({requirement.bugFixDetails.reporterStaffId})</span>
                     </div>
                     <div>
                         <span className="text-sm text-muted-foreground block">Team (報告組別)</span>
                         <span className="font-medium">{requirement.bugFixDetails.reportTeam}</span>
                     </div>
                     <div>
                         <span className="text-sm text-muted-foreground block">Date (填報日期)</span>
                         <span className="font-medium">{requirement.bugFixDetails.reportDate}</span>
                     </div>
                     <div>
                         <span className="text-sm text-muted-foreground block">Contact Number (聯絡電話)</span>
                         <span className="font-medium">{requirement.bugFixDetails.contactNumber || '-'}</span>
                     </div>
                     <div>
                         <span className="text-sm text-muted-foreground block">Request Submission Datetime (請求提交時間)</span>
                         <span className="font-medium">{requirement.bugFixDetails.requestSubmissionDatetime || '-'}</span>
                     </div>
                     <div>
                         <span className="text-sm text-muted-foreground block">Raised by Business Unit?</span>
                         <span className="font-medium">{requirement.bugFixDetails.raisedByBusinessUnit ? 'Yes' : 'No'}</span>
                     </div>
                     <div className="col-span-2 mt-4 pt-4 border-t">
                         <h4 className="font-semibold mb-3">IT Incident Data (IT事件資料)</h4>
                         <div className="grid grid-cols-2 gap-x-8 gap-y-4">
                             <div>
                                 <span className="text-sm text-muted-foreground block">Discovery Time</span>
                                 <span className="font-medium">{requirement.bugFixDetails.discoveryTime}</span>
                             </div>
                             <div>
                                 <span className="text-sm text-muted-foreground block">Handling Time</span>
                                 <span className="font-medium">{requirement.bugFixDetails.handlingTime}</span>
                             </div>
                             <div className="col-span-2">
                                 <span className="text-sm text-muted-foreground block">System Codes</span>
                                 <span className="font-medium">{requirement.bugFixDetails.systemCodes.join(', ')}</span>
                             </div>
                              <div className="col-span-2">
                                 <span className="text-sm text-muted-foreground block">Brief Description</span>
                                 <span className="font-medium">{requirement.bugFixDetails.briefDescription}</span>
                             </div>
                              <div className="col-span-2">
                                 <span className="text-sm text-muted-foreground block">Detailed Description</span>
                                 <p className="whitespace-pre-wrap mt-1 border rounded p-2 bg-muted/20">{requirement.bugFixDetails.detailedDescription}</p>
                             </div>
                         </div>
                     </div>

                     {requirement.bugFixDetails.requestCategory && (
                         <div className="col-span-2 mt-4 pt-4 border-t">
                             <h4 className="font-semibold mb-3">IT Department Reply (IT部回覆)</h4>
                             {requirement.bugFixDetails.referredFrom && (
                                 <div className="mb-4 bg-muted/50 p-3 rounded-md border border-border">
                                     <span className="text-sm text-muted-foreground block">Referred From (轉介自)</span>
                                     <span className="font-medium text-primary">{requirement.bugFixDetails.referredFrom} Team</span>
                                 </div>
                             )}
                             <div className="grid grid-cols-2 gap-x-8 gap-y-4">
                                 <div>
                                     <span className="text-sm text-muted-foreground block">Request Category (請求分類)</span>
                                     <span className="font-medium">
                                         {requirement.bugFixDetails.requestCategory === 'it_fault' ? 'IT故障 (IT Fault)' : 
                                          requirement.bugFixDetails.requestCategory === 'non_it_fault' ? '非IT故障 (Non-IT Fault)' : 
                                          '重複請求 (Duplicate Request)'}
                                     </span>
                                 </div>
                                 {requirement.bugFixDetails.requestCategory === 'duplicate' && (
                                     <div>
                                         <span className="text-sm text-muted-foreground block">Duplicate Request No. (重複請求編號)</span>
                                         <span className="font-medium">{requirement.bugFixDetails.duplicateRequestNo}</span>
                                     </div>
                                 )}
                                 <div>
                                     <span className="text-sm text-muted-foreground block">Handler (處理人員)</span>
                                     <span className="font-medium">{requirement.bugFixDetails.handlerName || '-'}</span>
                                 </div>
                                 <div>
                                     <span className="text-sm text-muted-foreground block">Reviewer (複檢人員)</span>
                                     <span className="font-medium">{requirement.bugFixDetails.reviewerName || '-'}</span>
                                 </div>
                             </div>
                         </div>
                     )}
                     
                     {requirement.bugFixDetails.responsibleDepartments && (
                        <div className="col-span-2 mt-4 pt-4 border-t">
                            <h4 className="font-semibold mb-2">Responsibility (承責)</h4>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <span className="text-sm text-muted-foreground block">Responsible Departments (承責部門)</span>
                                    <div className="flex gap-1 flex-wrap mt-1">
                                        {requirement.bugFixDetails.responsibleDepartments.map(d => (
                                            <Badge key={d} variant="outline">{d}</Badge>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <span className="text-sm text-muted-foreground block">Responsible Operations (承責作業)</span>
                                    <div className="flex gap-1 flex-wrap mt-1">
                                        {requirement.bugFixDetails.responsibleOperations?.map(o => (
                                            <Badge key={o} variant="outline">{o}</Badge>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                     )}
                </div>

                {requirement.bugFixDetails.requestCategory !== 'duplicate' && (
                <>
                <div className="border-t pt-4">
                    <h4 className="font-semibold mb-3">Impact Analysis</h4>
                    {(requirement.bugFixDetails.requestCategory === 'it_fault' || requirement.bugFixDetails.requestCategory === 'non_it_fault') && (
                        <div className="grid grid-cols-2 gap-4 bg-muted/50 p-4 rounded-lg mb-4">
                            <div>
                                <span className="text-sm text-muted-foreground block">故障編號 (Fault No.)</span>
                                <span className="font-medium">{requirement.bugFixDetails.faultNo || '-'}</span>
                            </div>
                            <div>
                                <span className="text-sm text-muted-foreground block">故障建立日期/時間 (Fault Creation Datetime)</span>
                                <span className="font-medium">{requirement.bugFixDetails.faultCreationDatetime || '-'}</span>
                            </div>
                        </div>
                    )}
                    <div className="grid grid-cols-2 gap-4">
                        {(requirement.bugFixDetails.requestCategory === 'it_fault' || requirement.bugFixDetails.requestCategory === 'non_it_fault') && (
                            <>
                                <div className="col-span-2">
                                    <span className="text-sm text-muted-foreground block">Root Cause (故障原因)</span>
                                    <span className="font-medium">{requirement.bugFixDetails.rootCause || '-'}</span>
                                </div>
                                <div>
                                    <span className="text-sm text-muted-foreground block">Immediate Action (即時處理)</span>
                                    <span className="font-medium">{requirement.bugFixDetails.immediateAction || '-'}</span>
                                </div>
                                <div>
                                    <span className="text-sm text-muted-foreground block">Completion Datetime (完成日期/時間)</span>
                                    <span className="font-medium">{requirement.bugFixDetails.immediateActionDatetime || '-'}</span>
                                </div>
                                <div>
                                    <span className="text-sm text-muted-foreground block">Long-term Solution (長遠方案)</span>
                                    <span className="font-medium">{requirement.bugFixDetails.longTermSolution || '-'}</span>
                                </div>
                                <div>
                                    <span className="text-sm text-muted-foreground block">Completion Datetime (完成日期/時間)</span>
                                    <span className="font-medium">{requirement.bugFixDetails.longTermSolutionDatetime || '-'}</span>
                                </div>
                            </>
                        )}
                        <div>
                             <span className="text-sm text-muted-foreground block">Severity</span>
                             <Badge variant="outline">{requirement.bugFixDetails.severity}</Badge>
                        </div>
                        
                        {/* Customer */}
                        <div className="col-span-2 border-b-0">
                            <span className="text-sm font-medium">Customer Impact (客戶影響)</span>
                            <div className="ml-4 mt-1 grid grid-cols-2 gap-4">
                                <div>
                                    <span className="text-xs text-muted-foreground block">Impacted?</span>
                                    <span className="text-sm">{requirement.bugFixDetails.impactCustomer ? 'Yes' : 'No'}</span>
                                </div>
                                <div>
                                    <span className="text-xs text-muted-foreground block">Description</span>
                                    <span className="text-sm">{requirement.bugFixDetails.impactCustomerDesc}</span>
                                </div>
                            </div>
                        </div>

                        {/* Finance */}
                        <div className="col-span-2">
                            <span className="text-sm font-medium">Finance Impact (財務影響)</span>
                            <div className="ml-4 mt-1 grid grid-cols-2 gap-4">
                                <div>
                                    <span className="text-xs text-muted-foreground block">Impacted?</span>
                                    <span className="text-sm">{requirement.bugFixDetails.impactFinance ? 'Yes' : 'No'}</span>
                                </div>
                                <div>
                                    <span className="text-xs text-muted-foreground block">Description</span>
                                    <span className="text-sm">{requirement.bugFixDetails.impactFinanceDesc}</span>
                                </div>
                            </div>
                        </div>

                        {/* Reputation */}
                        <div className="col-span-2">
                            <span className="text-sm font-medium">Reputation Impact (商譽影響)</span>
                            <div className="ml-4 mt-1 grid grid-cols-2 gap-4">
                                <div>
                                    <span className="text-xs text-muted-foreground block">Impacted?</span>
                                    <span className="text-sm">{requirement.bugFixDetails.impactReputation ? 'Yes' : 'No'}</span>
                                </div>
                                <div>
                                    <span className="text-xs text-muted-foreground block">Description</span>
                                    <span className="text-sm">{requirement.bugFixDetails.impactReputationDesc}</span>
                                </div>
                            </div>
                        </div>

                        {/* Business Ops */}
                        <div className="col-span-2">
                            <span className="text-sm font-medium">Business Ops Impact (業務運作影響)</span>
                            <div className="ml-4 mt-1 grid grid-cols-2 gap-4">
                                <div>
                                    <span className="text-xs text-muted-foreground block">Impacted?</span>
                                    <span className="text-sm capitalize">{requirement.bugFixDetails.impactBusinessOps}</span>
                                </div>
                                <div>
                                    <span className="text-xs text-muted-foreground block">Description</span>
                                    <span className="text-sm">{requirement.bugFixDetails.impactBusinessOpsDesc}</span>
                                </div>
                            </div>
                        </div>

                        {/* RMB Clearing */}
                        <div className="col-span-2">
                            <span className="text-sm font-medium">RMB Clearing Impact (人民幣清算)</span>
                            <div className="ml-4 mt-1 grid grid-cols-2 gap-4">
                                <div>
                                    <span className="text-xs text-muted-foreground block">Impacted?</span>
                                    <span className="text-sm capitalize">{requirement.bugFixDetails.impactRmbClearing}</span>
                                </div>
                                <div>
                                    <span className="text-xs text-muted-foreground block">Description</span>
                                    <span className="text-sm">{requirement.bugFixDetails.impactRmbClearingDesc}</span>
                                </div>
                            </div>
                        </div>

                         {/* Other Systems */}
                         <div className="col-span-2">
                            <span className="text-sm font-medium">Other Systems Impact (其他系統)</span>
                            <div className="ml-4 mt-1 grid grid-cols-2 gap-4">
                                <div>
                                    <span className="text-xs text-muted-foreground block">Impacted?</span>
                                    <span className="text-sm capitalize">{requirement.bugFixDetails.impactOtherSystems}</span>
                                </div>
                                <div>
                                    <span className="text-xs text-muted-foreground block">Description</span>
                                    <span className="text-sm">{requirement.bugFixDetails.impactOtherSystemsDesc}</span>
                                </div>
                            </div>
                        </div>

                        {/* Other Impacts */}
                        <div className="col-span-2">
                             <span className="text-sm text-muted-foreground block">Other Impacts (其他影響)</span>
                             <p className="whitespace-pre-wrap mt-1 text-sm">{requirement.bugFixDetails.otherImpacts}</p>
                        </div>
                    </div>
                </div>
                
                 <div className="border-t pt-4">
                     <h4 className="font-semibold mb-3">Downtime & Contingency</h4>
                     <div className="grid grid-cols-2 gap-4">
                         <div>
                             <span className="text-sm text-muted-foreground block">Start Time</span>
                             <span className="font-medium">{requirement.bugFixDetails.downtimeStart}</span>
                         </div>
                         <div>
                             <span className="text-sm text-muted-foreground block">End Time</span>
                             <span className="font-medium">{requirement.bugFixDetails.downtimeEnd}</span>
                         </div>
                         <div className="col-span-2">
                             <span className="text-sm text-muted-foreground block">Affected Branches</span>
                             <span className="font-medium">{requirement.bugFixDetails.affectedBranches?.join(', ')}</span>
                         </div>
                          <div className="col-span-2">
                             <span className="text-sm text-muted-foreground block">Contingency Handling</span>
                             <p className="whitespace-pre-wrap mt-1">{requirement.bugFixDetails.contingencyHandling}</p>
                         </div>
                     </div>
                 </div>
                 </>
                )}
            </CardContent>
          </Card>
        </div>
        ) : (
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>描述 (Description)</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-foreground whitespace-pre-wrap">
                {requirement.description || "無描述 (No description provided)"}
              </p>
            </CardContent>
          </Card>

          {requirement.documentName && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Attached Document (用戶需求書)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/30 p-4">
                  <FileText className="h-8 w-8 text-primary" />
                  <div>
                    <p className="font-medium text-foreground">{requirement.documentName}</p>
                    <p className="text-sm text-muted-foreground">已上傳文件 (Uploaded document)</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {requirement.initiatives.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Layers className="h-5 w-5" />
                  敏捷產出物 (Agile Artifacts)
                </CardTitle>
                <CardDescription>
                  {requirement.initiatives.length} 戰略主題 (Initiatives), {' '}
                  {requirement.initiatives.reduce((acc, i) => acc + i.epics.length, 0)} 史詩 (Epics), {' '}
                  {requirement.initiatives.reduce((acc, i) => 
                    acc + i.epics.reduce((acc2, e) => acc2 + e.userStories.length, 0), 0
                  )} 用戶故事 (User Stories)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {requirement.initiatives.map((initiative, initIndex) => (
                  <div key={initiative.id} className="space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-sm font-semibold text-primary">
                        {initIndex + 1}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-foreground">{initiative.title || "未命名戰略主題 (Untitled Initiative)"}</h4>
                        {initiative.description && (
                          <p className="mt-1 text-sm text-muted-foreground">{initiative.description}</p>
                        )}
                      </div>
                    </div>

                    {initiative.epics.length > 0 && (
                      <div className="ml-11 space-y-4">
                        {initiative.epics.map((epic, epicIndex) => (
                          <div key={epic.id} className="rounded-lg border border-border bg-muted/20 p-4">
                            <div className="flex items-start gap-3">
                              <Target className="h-5 w-5 text-accent" />
                              <div className="flex-1">
                                <h5 className="font-medium text-foreground">
                                  Epic {epicIndex + 1}: {epic.title || "未命名史詩 (Untitled Epic)"}
                                </h5>
                                {epic.description && (
                                  <p className="mt-1 text-sm text-muted-foreground">{epic.description}</p>
                                )}
                              </div>
                            </div>

                            {epic.userStories.length > 0 && (
                              <div className="mt-4 space-y-3">
                                {epic.userStories.map((story, storyIndex) => {
                                  const priority = priorityConfig[story.priority]
                                  return (
                                    <div key={story.id} className="rounded-md border border-border bg-card p-3">
                                      <div className="flex items-start justify-between gap-2">
                                        <div className="flex items-start gap-2">
                                          <BookOpen className="mt-0.5 h-4 w-4 text-muted-foreground" />
                                          <div>
                                            <p className="font-medium text-foreground text-sm">
                                              Story {storyIndex + 1}: {story.title || "未命名故事 (Untitled Story)"}
                                            </p>
                                            {story.description && (
                                              <p className="mt-1 text-xs text-muted-foreground">{story.description}</p>
                                            )}
                                            {story.acceptanceCriteria && (
                                              <div className="mt-2">
                                                <p className="text-xs font-medium text-muted-foreground">驗收標準 (Acceptance Criteria):</p>
                                                <p className="text-xs text-foreground whitespace-pre-wrap">{story.acceptanceCriteria}</p>
                                              </div>
                                            )}
                                          </div>
                                        </div>
                                        <Badge variant="secondary" className={priority.className}>
                                          {priority.label}
                                        </Badge>
                                      </div>
                                    </div>
                                  )
                                })}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>詳細資訊 (Details)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <User className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Submitted By (業務單位)</p>
                  <p className="font-medium text-foreground">
                    {requirement.submittedBy.name} ({requirement.submittedBy.nameCn})
                  </p>
                  <p className="text-xs text-muted-foreground">{requirement.submittedBy.department}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <User className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Assigned IT PM (IT主責)</p>
                  {requirement.assignedPm ? (
                    <>
                      <p className="font-medium text-foreground">
                        {requirement.assignedPm.name} ({requirement.assignedPm.nameCn})
                      </p>
                      <p className="text-xs text-muted-foreground">{requirement.assignedPm.department}</p>
                    </>
                  ) : (
                    <p className="text-muted-foreground">未分派 (Not assigned)</p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Created</p>
                  <p className="font-medium text-foreground">
                    {requirement.createdAt.toLocaleDateString()}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Last Updated</p>
                  <p className="font-medium text-foreground">
                    {requirement.updatedAt.toLocaleDateString()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      )}
    </div>
  )
}
