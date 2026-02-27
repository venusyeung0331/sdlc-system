"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar, Plus, Edit2, AlertCircle, Bell, CheckCircle } from "lucide-react"
import { type User, getMonthName, getMonthNameCn, isStandardMonth } from "@/lib/sdlc-store"
import { useRequirements } from "@/components/requirements-context"

interface QmDeadlineViewProps {
  currentUser: User
}

export function QmDeadlineView({ currentUser }: QmDeadlineViewProps) {
  const { editionDeadlines, setEditionDeadline, updateEditionDeadline } = useRequirements()
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [editingDeadline, setEditingDeadline] = useState<string | null>(null)
  
  // Form state
  const [selectedMonth, setSelectedMonth] = useState<number>(1)
  const [selectedYear, setSelectedYear] = useState<number>(2026)
  const [deadlineDate, setDeadlineDate] = useState<string>("")
  
  // New fields
  const [batchNumber, setBatchNumber] = useState<string>("")
  const [productionDate, setProductionDate] = useState<string>("")
  const [businessReqDeadline, setBusinessReqDeadline] = useState<string>("")
  const [specializedDeptApprovalDeadline, setSpecializedDeptApprovalDeadline] = useState<string>("")
  const [projectApprovalDeadline, setProjectApprovalDeadline] = useState<string>("")
  const [systemReqDeadline, setSystemReqDeadline] = useState<string>("")
  const [sitStartDate, setSitStartDate] = useState<string>("")
  const [sitEndDate, setSitEndDate] = useState<string>("")
  const [uatStartDate, setUatStartDate] = useState<string>("")
  const [uatEndDate, setUatEndDate] = useState<string>("")
  const [codeFreezeDate, setCodeFreezeDate] = useState<string>("")
  
  const isQm = currentUser.role === 'qm'
  
  if (!isQm) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">Edition Deadlines (版本截止日期)</h2>
          <p className="text-muted-foreground">管理各版本月份的提交截止日期 (Manage submission deadlines for each edition month)</p>
        </div>
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <AlertCircle className="h-12 w-12 text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-medium text-foreground">存取受限 (Access Restricted)</h3>
            <p className="mt-2 text-center text-sm text-muted-foreground">
              此頁面僅供品質管理 (QM) 用戶存取。<br />
              請切換至 QM 用戶以管理截止日期。
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const handleAddDeadline = () => {
    
    setEditionDeadline({
      editionMonth: selectedMonth,
      editionYear: selectedYear,
      deadline: undefined,
      batchNumber,
      productionDate: productionDate ? new Date(productionDate) : undefined,
      businessReqDeadline: businessReqDeadline ? new Date(businessReqDeadline) : undefined,
      specializedDeptApprovalDeadline: specializedDeptApprovalDeadline ? new Date(specializedDeptApprovalDeadline) : undefined,
      projectApprovalDeadline: projectApprovalDeadline ? new Date(projectApprovalDeadline) : undefined,
      systemReqDeadline: systemReqDeadline ? new Date(systemReqDeadline) : undefined,
      sitStartDate: sitStartDate ? new Date(sitStartDate) : undefined,
      sitEndDate: sitEndDate ? new Date(sitEndDate) : undefined,
      uatStartDate: uatStartDate ? new Date(uatStartDate) : undefined,
      uatEndDate: uatEndDate ? new Date(uatEndDate) : undefined,
      codeFreezeDate: codeFreezeDate ? new Date(codeFreezeDate) : undefined,
      setBy: currentUser
    })
    
    setShowAddDialog(false)
    resetForm()
  }

  const handleUpdateDeadline = (id: string) => {
    
    updateEditionDeadline(id, {
      deadline: undefined,
      batchNumber,
      productionDate: productionDate ? new Date(productionDate) : undefined,
      businessReqDeadline: businessReqDeadline ? new Date(businessReqDeadline) : undefined,
      specializedDeptApprovalDeadline: specializedDeptApprovalDeadline ? new Date(specializedDeptApprovalDeadline) : undefined,
      projectApprovalDeadline: projectApprovalDeadline ? new Date(projectApprovalDeadline) : undefined,
      systemReqDeadline: systemReqDeadline ? new Date(systemReqDeadline) : undefined,
      sitStartDate: sitStartDate ? new Date(sitStartDate) : undefined,
      sitEndDate: sitEndDate ? new Date(sitEndDate) : undefined,
      uatStartDate: uatStartDate ? new Date(uatStartDate) : undefined,
      uatEndDate: uatEndDate ? new Date(uatEndDate) : undefined,
      codeFreezeDate: codeFreezeDate ? new Date(codeFreezeDate) : undefined,
      setBy: currentUser
    })
    
    setEditingDeadline(null)
    resetForm()
  }

  const resetForm = () => {
    setSelectedMonth(1)
    setSelectedYear(2026)
    setDeadlineDate("")
    setBatchNumber("")
    setProductionDate("")
    setBusinessReqDeadline("")
    setSpecializedDeptApprovalDeadline("")
    setProjectApprovalDeadline("")
    setSystemReqDeadline("")
    setSitStartDate("")
    setSitEndDate("")
    setUatStartDate("")
    setUatEndDate("")
    setCodeFreezeDate("")
  }

  const startEdit = (deadline: typeof editionDeadlines[0]) => {
    setSelectedMonth(deadline.editionMonth)
    setSelectedYear(deadline.editionYear)
    setDeadlineDate(deadline.deadline ? deadline.deadline.toISOString().split('T')[0] : "")
    setBatchNumber(deadline.batchNumber || "")
    setProductionDate(deadline.productionDate ? deadline.productionDate.toISOString().split('T')[0] : "")
    setBusinessReqDeadline(deadline.businessReqDeadline ? deadline.businessReqDeadline.toISOString().split('T')[0] : "")
    setSpecializedDeptApprovalDeadline(deadline.specializedDeptApprovalDeadline ? deadline.specializedDeptApprovalDeadline.toISOString().split('T')[0] : "")
    setProjectApprovalDeadline(deadline.projectApprovalDeadline ? deadline.projectApprovalDeadline.toISOString().split('T')[0] : "")
    setSystemReqDeadline(deadline.systemReqDeadline ? deadline.systemReqDeadline.toISOString().split('T')[0] : "")
    setSitStartDate(deadline.sitStartDate ? deadline.sitStartDate.toISOString().split('T')[0] : "")
    setSitEndDate(deadline.sitEndDate ? deadline.sitEndDate.toISOString().split('T')[0] : "")
    setUatStartDate(deadline.uatStartDate ? deadline.uatStartDate.toISOString().split('T')[0] : "")
    setUatEndDate(deadline.uatEndDate ? deadline.uatEndDate.toISOString().split('T')[0] : "")
    setCodeFreezeDate(deadline.codeFreezeDate ? deadline.codeFreezeDate.toISOString().split('T')[0] : "")
    setEditingDeadline(deadline.id)
  }

  // Group deadlines by year
  const deadlinesByYear = editionDeadlines.reduce((acc, d) => {
    if (!acc[d.editionYear]) acc[d.editionYear] = []
    acc[d.editionYear].push(d)
    return acc
  }, {} as Record<number, typeof editionDeadlines>)

  // Sort each year's deadlines by month
  Object.keys(deadlinesByYear).forEach(year => {
    deadlinesByYear[parseInt(year)].sort((a, b) => a.editionMonth - b.editionMonth)
  })

  const months = Array.from({ length: 12 }, (_, i) => i + 1)
  const years = [2025, 2026, 2027, 2028]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">Edition Deadlines (版本截止日期)</h2>
          <p className="text-muted-foreground">管理各版本月份的提交截止日期 (Manage submission deadlines for each edition month)</p>
        </div>
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              新增截止日期 (Add Deadline)
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>新增版本截止日期 (Add Edition Deadline)</DialogTitle>
              <DialogDescription>
                設定特定版本月份的提交截止日期。所有相關人員將收到通知。
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>版本月份 (Edition Month)</Label>
                  <Select value={selectedMonth.toString()} onValueChange={(v) => setSelectedMonth(parseInt(v))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {months.map(month => (
                        <SelectItem key={month} value={month.toString()}>
                          <span className="flex items-center gap-2">
                            {getMonthName(month)} ({getMonthNameCn(month)})
                            {isStandardMonth(month) && (
                              <Badge variant="secondary" className="text-xs">大版投產 (Standard)</Badge>
                            )}
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>版本年度 (Edition Year)</Label>
                  <Select value={selectedYear.toString()} onValueChange={(v) => setSelectedYear(parseInt(v))}>
                    <SelectTrigger>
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
              </div>
              
              <div className="space-y-2">
                <Label>總行批次 (Batch Number)</Label>
                <Input 
                  value={batchNumber}
                  onChange={(e) => setBatchNumber(e.target.value)}
                  placeholder="e.g. 2605"
                />
              </div>

              {/* <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>截止日期 (Submission Deadline)</Label>
                  <Input 
                    type="date" 
                    value={deadlineDate}
                    onChange={(e) => setDeadlineDate(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>投產日期 (Production Date)</Label>
                  <Input 
                    type="date" 
                    value={productionDate}
                    onChange={(e) => setProductionDate(e.target.value)}
                  />
                </div>
              </div> */}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>業務單位提出需求截止日期 (Business Req Deadline)</Label>
                  <Input 
                    type="date" 
                    value={businessReqDeadline}
                    onChange={(e) => setBusinessReqDeadline(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>專項擁有單位完成總經理審批截止日期 (GM Approval Deadline)</Label>
                  <Input 
                    type="date" 
                    value={specializedDeptApprovalDeadline}
                    onChange={(e) => setSpecializedDeptApprovalDeadline(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>立項完成審批日期 (Project Approval Deadline)</Label>
                  <Input 
                    type="date" 
                    value={projectApprovalDeadline}
                    onChange={(e) => setProjectApprovalDeadline(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>系統需求截止日期 (System Req Deadline)</Label>
                  <Input 
                    type="date" 
                    value={systemReqDeadline}
                    onChange={(e) => setSystemReqDeadline(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>SIT 期間 (SIT Period)</Label>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">開始 (Start)</Label>
                    <Input 
                      type="date" 
                      value={sitStartDate}
                      onChange={(e) => setSitStartDate(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">結束 (End)</Label>
                    <Input 
                      type="date" 
                      value={sitEndDate}
                      onChange={(e) => setSitEndDate(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label>UAT 期間 (UAT Period)</Label>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">開始 (Start)</Label>
                    <Input 
                      type="date" 
                      value={uatStartDate}
                      onChange={(e) => setUatStartDate(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">結束 (End)</Label>
                    <Input 
                      type="date" 
                      value={uatEndDate}
                      onChange={(e) => setUatEndDate(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label>訂版日期 (Code Freeze Date)</Label>
                <Input 
                  type="date" 
                  value={codeFreezeDate}
                  onChange={(e) => setCodeFreezeDate(e.target.value)}
                />
              </div>

              <p className="text-xs text-muted-foreground mt-2">
                項目必須在此日期前提交，以納入 {selectedYear} 年 {getMonthName(selectedMonth)} 的版本。
              </p>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowAddDialog(false)}>取消 (Cancel)</Button>
              <Button onClick={handleAddDeadline}>
                <Bell className="mr-2 h-4 w-4" />
                新增並通知所有人 (Add & Notify All)
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="bg-muted/30">
        <CardContent className="py-4">
          <div className="flex items-center gap-3">
            <CheckCircle className="h-5 w-5 text-accent" />
            <div>
              <p className="font-medium text-foreground">大版投產月份 (Standard Edition Months)</p>
              <p className="text-sm text-muted-foreground">
                五月 (5月) 和十一月 (11月) 為大版投產月份。針對這些月份的項目除非遲交，否則無需處主管批准。
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {Object.keys(deadlinesByYear).length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Calendar className="h-12 w-12 text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-medium text-foreground">尚未設定截止日期 (No Deadlines Set)</h3>
            <p className="mt-2 text-center text-sm text-muted-foreground">
              點擊「新增截止日期」以設定版本月份的提交截止日期。
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {Object.entries(deadlinesByYear)
            .sort(([a], [b]) => parseInt(a) - parseInt(b))
            .map(([year, deadlines]) => (
              <Card key={year}>
                <CardHeader>
                  <CardTitle>{year} Edition Deadlines ({year}年版本截止日期)</CardTitle>
                  <CardDescription>
                    {year} 年已設定 {deadlines.length} 個截止日期 ({deadlines.length} deadline(s) set for {year})
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {deadlines.map(deadline => {
                      const displayDate = deadline.productionDate || deadline.deadline
                      const isPast = displayDate ? displayDate < new Date() : false
                      const isEditing = editingDeadline === deadline.id
                      
                      return (
                        <Card 
                          key={deadline.id} 
                          className={`${isStandardMonth(deadline.editionMonth) ? 'border-accent/50 bg-accent/5' : ''} ${isPast ? 'opacity-60' : ''}`}
                        >
                          <CardContent className="p-4">
                            {isEditing ? (
                              <div className="space-y-3">
                                <div className="space-y-2">
                                  <Label className="text-xs">總行批次</Label>
                                  <Input 
                                    value={batchNumber}
                                    onChange={(e) => setBatchNumber(e.target.value)}
                                    placeholder="Batch No."
                                    className="h-8"
                                  />
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                  <div className="space-y-1 h-8">
                                    {/* Placeholder to keep grid layout or remove grid */}
                                  </div>
                                  <div className="space-y-1">
                                    <Label className="text-xs">投產日期</Label>
                                    <Input 
                                      type="date" 
                                      value={productionDate}
                                      onChange={(e) => setProductionDate(e.target.value)}
                                      className="h-8"
                                    />
                                  </div>
                                </div>
                                
                                <div className="grid grid-cols-2 gap-2">
                                  <div className="space-y-1">
                                    <Label className="text-xs">業務需求截止日期</Label>
                                    <Input 
                                      type="date" 
                                      value={businessReqDeadline}
                                      onChange={(e) => setBusinessReqDeadline(e.target.value)}
                                      className="h-8"
                                    />
                                  </div>
                                  <div className="space-y-1">
                                    <Label className="text-xs">專項總經理審批截止日期</Label>
                                    <Input 
                                      type="date" 
                                      value={specializedDeptApprovalDeadline}
                                      onChange={(e) => setSpecializedDeptApprovalDeadline(e.target.value)}
                                      className="h-8"
                                    />
                                  </div>
                                </div>

                                <div className="grid grid-cols-2 gap-2">
                                  <div className="space-y-1">
                                    <Label className="text-xs">立項審批截止日期</Label>
                                    <Input 
                                      type="date" 
                                      value={projectApprovalDeadline}
                                      onChange={(e) => setProjectApprovalDeadline(e.target.value)}
                                      className="h-8"
                                    />
                                  </div>
                                  <div className="space-y-1">
                                    <Label className="text-xs">系統需求截止日期</Label>
                                    <Input 
                                      type="date" 
                                      value={systemReqDeadline}
                                      onChange={(e) => setSystemReqDeadline(e.target.value)}
                                      className="h-8"
                                    />
                                  </div>
                                </div>

                                <div className="space-y-1">
                                  <Label className="text-xs">SIT期間</Label>
                                  <div className="grid grid-cols-2 gap-2">
                                    <Input 
                                      type="date" 
                                      value={sitStartDate}
                                      onChange={(e) => setSitStartDate(e.target.value)}
                                      className="h-8"
                                      placeholder="Start"
                                    />
                                    <Input 
                                      type="date" 
                                      value={sitEndDate}
                                      onChange={(e) => setSitEndDate(e.target.value)}
                                      className="h-8"
                                      placeholder="End"
                                    />
                                  </div>
                                </div>

                                <div className="space-y-1">
                                  <Label className="text-xs">UAT期間</Label>
                                  <div className="grid grid-cols-2 gap-2">
                                    <Input 
                                      type="date" 
                                      value={uatStartDate}
                                      onChange={(e) => setUatStartDate(e.target.value)}
                                      className="h-8"
                                      placeholder="Start"
                                    />
                                    <Input 
                                      type="date" 
                                      value={uatEndDate}
                                      onChange={(e) => setUatEndDate(e.target.value)}
                                      className="h-8"
                                      placeholder="End"
                                    />
                                  </div>
                                </div>

                                <div className="space-y-1">
                                  <Label className="text-xs">訂版日期</Label>
                                  <Input 
                                    type="date" 
                                    value={codeFreezeDate}
                                    onChange={(e) => setCodeFreezeDate(e.target.value)}
                                    className="h-8"
                                  />
                                </div>

                                <div className="flex gap-2 mt-2">
                                  <Button size="sm" variant="outline" onClick={() => setEditingDeadline(null)} className="flex-1 h-8">
                                    取消
                                  </Button>
                                  <Button size="sm" onClick={() => handleUpdateDeadline(deadline.id)} className="flex-1 h-8">
                                    儲存
                                  </Button>
                                </div>
                              </div>
                            ) : (
                              <div className="space-y-3">
                                <div className="flex items-start justify-between">
                                  <div>
                                    <div className="flex items-center gap-2">
                                      <span className="font-semibold text-foreground">
                                        {getMonthName(deadline.editionMonth)}
                                      </span>
                                      <span className="text-sm text-muted-foreground">
                                        ({getMonthNameCn(deadline.editionMonth)})
                                      </span>
                                    </div>
                                    {isStandardMonth(deadline.editionMonth) && (
                                      <Badge variant="secondary" className="mt-1 text-xs">
                                        大版投產 (Standard)
                                      </Badge>
                                    )}
                                  </div>
                                  <Button 
                                    variant="ghost" 
                                    size="icon"
                                    className="h-8 w-8"
                                    onClick={() => startEdit(deadline)}
                                  >
                                    <Edit2 className="h-4 w-4" />
                                  </Button>
                                </div>
                                
                                {deadline.batchNumber ? (
                                  <div className="text-sm font-medium">
                                    總行批次: {deadline.batchNumber}
                                  </div>
                                ) : (
                                  <div className="text-sm font-medium text-muted-foreground">
                                    總行批次: -
                                  </div>
                                )}

                                <div className="space-y-1 text-sm">
                                  
                                  <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">投產日期:</span>
                                    <span>{deadline.productionDate ? deadline.productionDate.toLocaleDateString() : '-'}</span>
                                  </div>
                                  
                                  <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">業務需求截止:</span>
                                    <span>{deadline.businessReqDeadline ? deadline.businessReqDeadline.toLocaleDateString() : '-'}</span>
                                  </div>

                                  <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">專項審批截止:</span>
                                    <span>{deadline.specializedDeptApprovalDeadline ? deadline.specializedDeptApprovalDeadline.toLocaleDateString() : '-'}</span>
                                  </div>

                                  <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">立項審批:</span>
                                    <span>{deadline.projectApprovalDeadline ? deadline.projectApprovalDeadline.toLocaleDateString() : '-'}</span>
                                  </div>

                                  <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">系統需求截止:</span>
                                    <span>{deadline.systemReqDeadline ? deadline.systemReqDeadline.toLocaleDateString() : '-'}</span>
                                  </div>

                                  <div className="flex items-start justify-between">
                                    <span className="text-muted-foreground">SIT期間:</span>
                                    <div className="text-right text-xs">
                                      <div>{deadline.sitStartDate ? deadline.sitStartDate.toLocaleDateString() : '-'}</div>
                                      <div className="text-muted-foreground text-[10px] my-0 leading-none">~</div>
                                      <div>{deadline.sitEndDate ? deadline.sitEndDate.toLocaleDateString() : '-'}</div>
                                    </div>
                                  </div>

                                  <div className="flex items-start justify-between">
                                    <span className="text-muted-foreground">UAT期間:</span>
                                    <div className="text-right text-xs">
                                      <div>{deadline.uatStartDate ? deadline.uatStartDate.toLocaleDateString() : '-'}</div>
                                      <div className="text-muted-foreground text-[10px] my-0 leading-none">~</div>
                                      <div>{deadline.uatEndDate ? deadline.uatEndDate.toLocaleDateString() : '-'}</div>
                                    </div>
                                  </div>

                                  <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">訂版日期:</span>
                                    <span>{deadline.codeFreezeDate ? deadline.codeFreezeDate.toLocaleDateString() : '-'}</span>
                                  </div>
                                </div>

                                {isPast && (
                                  <Badge variant="destructive" className="text-xs w-full justify-center">
                                    已過截止日期 (Deadline Passed)
                                  </Badge>
                                )}
                              </div>
                            )}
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
    </div>
  )
}
