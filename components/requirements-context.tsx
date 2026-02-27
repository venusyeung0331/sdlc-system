"use client"

import { createContext, useContext, useState, type ReactNode } from "react"
import { 
  type Requirement, 
  type Project, 
  type User, 
  type EditionDeadline,
  type SystemAssignment,
  type ApprovalRequest,
  type ApprovalType,
  type Notification,
  type SystemInfo,
  generateId, 
  mockUsers,
  mockSystems,
  generateEditionNumber,
  isStandardMonth
} from "@/lib/sdlc-store"

interface RequirementsContextType {
  // Data
  requirements: Requirement[]
  projects: Project[]
  editionDeadlines: EditionDeadline[]
  notifications: Notification[]
  
  // Requirements
  addRequirement: (requirement: Omit<Requirement, 'id' | 'createdAt' | 'updatedAt'>) => string
  updateRequirement: (id: string, updates: Partial<Requirement>) => void
  acceptRequirement: (id: string, pm: User) => void
  declineRequirement: (id: string, reason: string) => void
  deleteRequirement: (id: string) => void
  processRequirement: (id: string, handler: User) => void
  returnRequirement: (id: string, handler: User, reason: string) => void
  
  // Projects
  createProject: (requirementId: string, pm: User) => Project
  updateProject: (id: string, updates: Partial<Project>) => void
  finalizeRequirements: (projectId: string) => void
  
  // System Assignments
  addSystemAssignment: (projectId: string, assignment: Omit<SystemAssignment, 'id'>) => void
  updateSystemAssignment: (projectId: string, assignmentId: string, updates: Partial<SystemAssignment>) => void
  sendAssignmentsToOwners: (projectId: string) => void
  respondToAssignment: (projectId: string, assignmentId: string, response: Partial<SystemAssignment>) => void
  deleteAssignmentsForMonth: (projectId: string, month: number, year: number) => void
  
  // Deadlines
  setEditionDeadline: (deadline: Omit<EditionDeadline, 'id' | 'createdAt' | 'updatedAt'>) => void
  updateEditionDeadline: (id: string, updates: Partial<EditionDeadline>) => void
  getDeadlineForEdition: (month: number, year: number) => EditionDeadline | undefined
  
  // Approvals
  createApprovalRequest: (projectId: string, request: Omit<ApprovalRequest, 'id' | 'createdAt'>) => void
  respondToApproval: (projectId: string, approvalId: string, status: 'approved' | 'rejected', reason?: string) => void
  
  // Submission
  submitToQm: (projectId: string) => { success: boolean; lateSubmissions: string[]; nonStandardMonths: string[] }
  approveProject: (projectId: string) => void
  rejectProject: (projectId: string, reason: string) => void
  
  // Notifications
  addNotification: (notification: Omit<Notification, 'id' | 'createdAt' | 'read'>) => void
  markNotificationRead: (id: string) => void
  
  // Helpers
  getProjectsForUser: (user: User) => Project[]
  getAssignmentsForOwner: (user: User) => { project: Project; assignments: SystemAssignment[] }[]
  getPendingApprovalsForUser: (user: User) => { project: Project; approvals: ApprovalRequest[] }[]
}

const RequirementsContext = createContext<RequirementsContextType | null>(null)

export function useRequirements() {
  const context = useContext(RequirementsContext)
  if (!context) {
    throw new Error("useRequirements must be used within a RequirementsProvider")
  }
  return context
}

// Sample initial data
const initialRequirements: Requirement[] = [
  {
    id: 'req-1',
    title: 'Customer Portal Enhancement (客戶入口網站增強)',
    description: 'Improve the customer self-service portal with new features for order tracking and account management. (改進客戶自助服務入口網站，新增訂單追蹤和帳戶管理功能。)',
    submittedBy: mockUsers.find(u => u.role === 'business_user') || mockUsers[0],
    assignedPm: mockUsers.find(u => u.role === 'it_pm')!,
    type: 'it_project',
    status: 'submitted',
    initiatives: [
      {
        id: 'init-1',
        title: 'Order Management (訂單管理)',
        description: 'Allow customers to track and manage their orders (允許客戶追蹤和管理訂單)',
        epics: [
          {
            id: 'epic-1',
            title: 'Order Tracking (訂單追蹤)',
            description: 'Real-time order status tracking (即時訂單狀態追蹤)',
            userStories: [
              {
                id: 'us-1',
                title: 'View Order Status (查看訂單狀態)',
                description: 'As a customer, I want to view my order status so that I know when to expect delivery (作為客戶，我希望能查看訂單狀態，以便了解何時送達)',
                acceptanceCriteria: 'Order status is displayed with timeline (顯示訂單狀態和時間軸)\nEstimated delivery date is shown (顯示預計送達日期)',
                priority: 'high'
              }
            ]
          },
          {
            id: 'epic-2',
            title: 'Order Cancelation (取消訂單)',
            description: 'Allow customers to cancel orders before shipping (允許客戶在出貨前取消訂單)',
            userStories: [
              {
                id: 'us-2',
                title: 'Cancel Order (取消訂單)',
                description: 'As a customer, I want to cancel my order if I changed my mind (作為客戶，如果我改變主意，我希望能取消訂單)',
                acceptanceCriteria: 'Cancel button available for eligible orders (符合條件的訂單顯示取消按鈕)\nRefund process initiated (啟動退款流程)',
                priority: 'medium'
              }
            ]
          }
        ]
      },
      {
        id: 'init-2',
        title: 'Customer Support (客戶支援)',
        description: 'Enhanced customer support features (增強客戶支援功能)',
        epics: [
          {
            id: 'epic-3',
            title: 'Chat Support (聊天支援)',
            description: 'Live chat integration (即時聊天整合)',
            userStories: [
              {
                id: 'us-3',
                title: 'Start Chat (開始聊天)',
                description: 'As a customer, I want to start a chat with support agent (作為客戶，我希望能與支援人員開始聊天)',
                acceptanceCriteria: 'Chat widget visible on all pages (所有頁面顯示聊天小工具)\nQueue position shown (顯示排隊位置)',
                priority: 'high'
              }
            ]
          }
        ]
      }
    ],
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15')
  }
]

// Initial deadlines
const initialDeadlines: EditionDeadline[] = [
  {
    id: 'dl-1',
    editionMonth: 3,
    editionYear: 2026,
    batchNumber: '2603',
    productionDate: new Date('2026-03-20'),
    businessReqDeadline: new Date('2025-11-20'),
    specializedDeptApprovalDeadline: new Date('2025-11-30'),
    projectApprovalDeadline: new Date('2025-12-10'),
    systemReqDeadline: new Date('2025-12-20'),
    sitStartDate: new Date('2025-12-31'),
    sitEndDate: new Date('2026-01-20'),
    uatStartDate: new Date('2026-01-15'),
    uatEndDate: new Date('2026-03-10'),
    codeFreezeDate: new Date('2026-03-11'),
    setBy: mockUsers.find(u => u.role === 'qm')!,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'dl-2',
    editionMonth: 5,
    editionYear: 2026,
    setBy: mockUsers.find(u => u.role === 'qm')!,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'dl-3',
    editionMonth: 11,
    editionYear: 2026,
    setBy: mockUsers.find(u => u.role === 'qm')!,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'dl-4',
    editionMonth: 12,
    editionYear: 2026,
    setBy: mockUsers.find(u => u.role === 'qm')!,
    createdAt: new Date(),
    updatedAt: new Date()
  }
]

export function RequirementsProvider({ children }: { children: ReactNode }) {
  const [requirements, setRequirements] = useState<Requirement[]>(initialRequirements)
  const [projects, setProjects] = useState<Project[]>([])
  const [editionDeadlines, setEditionDeadlines] = useState<EditionDeadline[]>(initialDeadlines)
  const [notifications, setNotifications] = useState<Notification[]>([])

  // Requirements functions
  const addRequirement = (requirement: Omit<Requirement, 'id' | 'createdAt' | 'updatedAt'>) => {
    const id = generateId()
    const newRequirement: Requirement = {
      ...requirement,
      id,
      createdAt: new Date(),
      updatedAt: new Date()
    }
    setRequirements(prev => [...prev, newRequirement])
    return id
  }

  const updateRequirement = (id: string, updates: Partial<Requirement>) => {
    setRequirements(prev => prev.map(req => 
      req.id === id ? { ...req, ...updates, updatedAt: new Date() } : req
    ))
  }

  const acceptRequirement = (id: string, pm: User) => {
    setRequirements(prev => prev.map(req => 
      req.id === id ? { ...req, status: 'accepted' as const, assignedPm: pm, updatedAt: new Date() } : req
    ))
  }

  const declineRequirement = (id: string, reason: string) => {
    setRequirements(prev => prev.map(req => 
      req.id === id ? { ...req, status: 'declined' as const, declineReason: reason, updatedAt: new Date() } : req
    ))
  }

  const deleteRequirement = (id: string) => {
    setRequirements(prev => prev.filter(req => req.id !== id))
    // Also remove associated project if any? usually we don't delete projects if requirements are deleted but maybe we should
    setProjects(prev => prev.filter(p => !p.requirements.some(r => r.id === id))) // Simple cascade
  }

  const processRequirement = (id: string, handler: User) => {
    setRequirements(prev => prev.map(req => 
      req.id === id ? { ...req, status: 'processing' as const, handledBy: handler, handledAt: new Date(), updatedAt: new Date() } : req
    ))
    // Also update associated project if any
    setProjects(prev => prev.map(proj => {
        if (proj.requirements.some(r => r.id === id)) {
             return { ...proj, status: 'requirements_review' as const } // Or some meaningful status
        }
        return proj
    }))
  }

  const returnRequirement = (id: string, handler: User, reason: string) => {
    setRequirements(prev => prev.map(req => 
      req.id === id ? { 
          ...req, 
          status: 'returned' as const, 
          handledBy: handler,
          declineReason: reason, 
          returnedAt: new Date(), 
          updatedAt: new Date() 
      } : req
    ))
    // Update project to a "returned" state?
    setProjects(prev => prev.map(proj => {
        if (proj.requirements.some(r => r.id === id)) {
             return { 
                 ...proj, 
                 status: 'rejected' as const,
                 requirements: proj.requirements.map(r => r.id === id ? { ...r, status: 'returned' as const } : r)
             }
        }
        return proj
    }))
  }

  // Project functions
  const createProject = (requirementId: string, pm: User): Project => {
    const requirement = requirements.find(r => r.id === requirementId)
    if (!requirement) throw new Error("Requirement not found")

    const newProject: Project = {
      id: generateId(),
      name: requirement.title,
      description: requirement.description,
      pm,
      requirements: [requirement],
      status: 'requirements_review',
      systemAssignments: [],
      approvalRequests: [],
      notifications: [],
      createdAt: new Date(),
      updatedAt: new Date()
    }

    setProjects(prev => [...prev, newProject])
    setRequirements(prev => prev.map(req => 
      req.id === requirementId ? { ...req, status: 'in_project' as const, updatedAt: new Date() } : req
    ))

    return newProject
  }

  const updateProject = (id: string, updates: Partial<Project>) => {
    setProjects(prev => prev.map(proj => 
      proj.id === id ? { ...proj, ...updates, updatedAt: new Date() } : proj
    ))
  }

  const finalizeRequirements = (projectId: string) => {
    setProjects(prev => prev.map(proj => 
      proj.id === projectId ? { ...proj, status: 'requirements_finalized' as const, updatedAt: new Date() } : proj
    ))
  }

  // System Assignment functions
  const addSystemAssignment = (projectId: string, assignment: Omit<SystemAssignment, 'id'>) => {
    const newAssignment: SystemAssignment = {
      ...assignment,
      id: generateId()
    }
    setProjects(prev => prev.map(proj => 
      proj.id === projectId 
        ? { ...proj, systemAssignments: [...proj.systemAssignments, newAssignment], updatedAt: new Date() }
        : proj
    ))
  }

  const updateSystemAssignment = (projectId: string, assignmentId: string, updates: Partial<SystemAssignment>) => {
    setProjects(prev => prev.map(proj => 
      proj.id === projectId 
        ? { 
            ...proj, 
            systemAssignments: proj.systemAssignments.map(a => 
              a.id === assignmentId ? { ...a, ...updates } : a
            ),
            updatedAt: new Date()
          }
        : proj
    ))
  }

  const sendAssignmentsToOwners = (projectId: string) => {
    setProjects(prev => prev.map(proj => {
      if (proj.id !== projectId) return proj
      
      // Get unique system owners
      const owners = [...new Set(proj.systemAssignments.map(a => a.systemOwner.id))]
      
      // Create notification
      const notification: Notification = {
        id: generateId(),
        type: 'assignment_sent',
        message: `New system assignments for project "${proj.name}" require your response`,
        messageCn: `項目「${proj.name}」有新的系統任務需要您回覆`,
        recipients: owners.map(id => mockUsers.find(u => u.id === id)!),
        read: false,
        createdAt: new Date()
      }
      
      return {
        ...proj,
        status: 'pending_system_response' as const,
        notifications: [...proj.notifications, notification],
        updatedAt: new Date()
      }
    }))
  }

  const respondToAssignment = (projectId: string, assignmentId: string, response: Partial<SystemAssignment>) => {
    setProjects(prev => prev.map(proj => {
      if (proj.id !== projectId) return proj
      
      const updatedAssignments = proj.systemAssignments.map(a => 
        a.id === assignmentId ? { ...a, ...response, respondedAt: new Date() } : a
      )
      
      // Check if all assignments have responses
      const allResponded = updatedAssignments.every(a => a.status !== 'pending')
      
      return {
        ...proj,
        systemAssignments: updatedAssignments,
        status: allResponded ? 'pending_user_review' as const : proj.status,
        updatedAt: new Date()
      }
    }))
  }

  const deleteAssignmentsForMonth = (projectId: string, month: number, year: number) => {
    setProjects(prev => prev.map(proj => {
        if (proj.id !== projectId) return proj

        const updatedAssignments = proj.systemAssignments.map(a => {
            if (a.editionMonth === month && a.editionYear === year) {
                return { ...a, status: 'deleted' as const }
            }
            return a
        })

        // Notify stakeholders
        addNotification({
            type: 'project_approval', // Use nearest suitable type or create new
            message: `Assignments for ${month}/${year} in project "${proj.name}" have been deleted`,
            messageCn: `項目「${proj.name}」中 ${year}年${month}月 的任務已被刪除`,
            recipients: mockUsers.filter(u => ['qm', 'system_owner'].includes(u.role) || u.id === proj.pm.id)
        })

        return {
            ...proj,
            systemAssignments: updatedAssignments,
            updatedAt: new Date()
        }
    }))
  }

  // Deadline functions
  const setEditionDeadline = (deadline: Omit<EditionDeadline, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newDeadline: EditionDeadline = {
      ...deadline,
      id: generateId(),
      createdAt: new Date(),
      updatedAt: new Date()
    }
    
    // Remove existing deadline for same month/year if exists
    setEditionDeadlines(prev => [
      ...prev.filter(d => !(d.editionMonth === deadline.editionMonth && d.editionYear === deadline.editionYear)),
      newDeadline
    ])
    
    // Notify all stakeholders
    const displayDate = deadline.productionDate || deadline.specializedDeptApprovalDeadline
    
    addNotification({
      type: 'deadline_set',
      message: `Deadlines for ${deadline.editionMonth}/${deadline.editionYear} edition have been set`,
      messageCn: `${deadline.editionYear}年${deadline.editionMonth}月版本的截止日期已設定`,
      recipients: mockUsers.filter(u => ['it_pm', 'system_owner', 'business_user'].includes(u.role))
    })
  }

  const updateEditionDeadline = (id: string, updates: Partial<EditionDeadline>) => {
    setEditionDeadlines(prev => prev.map(d => 
      d.id === id ? { ...d, ...updates, updatedAt: new Date() } : d
    ))
    
    const deadline = editionDeadlines.find(d => d.id === id)
    if (deadline) {
      addNotification({
        type: 'deadline_set',
        message: `Deadline for ${deadline.editionMonth}/${deadline.editionYear} edition updated`,
        messageCn: `${deadline.editionYear}年${deadline.editionMonth}月版本的截止日期已更新`,
        recipients: mockUsers.filter(u => ['it_pm', 'system_owner', 'business_user'].includes(u.role))
      })
    }
  }

  const getDeadlineForEdition = (month: number, year: number) => {
    return editionDeadlines.find(d => d.editionMonth === month && d.editionYear === year)
  }

  // Approval functions
  const createApprovalRequest = (projectId: string, request: Omit<ApprovalRequest, 'id' | 'createdAt'>) => {
    const newRequest: ApprovalRequest = {
      ...request,
      id: generateId(),
      createdAt: new Date()
    }
    
    setProjects(prev => prev.map(proj => 
      proj.id === projectId 
        ? { ...proj, approvalRequests: [...proj.approvalRequests, newRequest], updatedAt: new Date() }
        : proj
    ))
  }

  const respondToApproval = (projectId: string, approvalId: string, status: 'approved' | 'rejected', reason?: string) => {
    setProjects(prev => prev.map(proj => {
      if (proj.id !== projectId) return proj
      
      const requestToUpdate = proj.approvalRequests.find(a => a.id === approvalId)
      if (!requestToUpdate) return proj

      const updatedRequests = proj.approvalRequests.map(a => 
        a.id === approvalId ? { ...a, status, reason, respondedAt: new Date() } : a
      )

      let finalRequests = [...updatedRequests]

      // Sequential Approval Logic
      if (status === 'approved') {
          const type = requestToUpdate.type

          // 1. Late Submission: Division Head -> DGM
          if (type === 'late_submission' || type === 'late_and_non_standard') {
              const dgm = mockUsers.find(u => u.role === 'dgm')
              if (dgm && !finalRequests.some(r => r.type === 'dgm_late')) {
                 finalRequests.push({
                     id: generateId(),
                     projectId: proj.id,
                     type: 'dgm_late',
                     approver: dgm,
                     status: 'pending',
                     createdAt: new Date()
                 })
              }
          }
          
          // 2. Non-Standard Month (or Combo): Division Head -> QM
          if (type === 'non_standard_month' || type === 'late_and_non_standard') {
              const qm = mockUsers.find(u => u.role === 'qm')
              if (qm && !finalRequests.some(r => r.type === 'qm_non_standard')) {
                  finalRequests.push({
                     id: generateId(),
                     projectId: proj.id,
                     type: 'qm_non_standard',
                     approver: qm,
                     status: 'pending',
                     createdAt: new Date()
                 })
              }
          }
      }
      
      // Check if any rejection - if so, project goes back to design/redesign
      const hasRejection = finalRequests.some(a => a.status === 'rejected')
      
      // Check if ALL pending approvals are now approved
      const allApproved = !hasRejection && finalRequests.every(a => a.status === 'approved')

      let newStatus = proj.status
      let editionNumber = proj.editionNumber

      if (hasRejection) {
          // Return to design for updates
          newStatus = 'design'
      } else if (allApproved && proj.status === 'pending_approval') {
          // All Approvals obtained!
          newStatus = 'approved'

          // Generate Edition Number for ALL months
          const uniqueEditions = Array.from(new Set(proj.systemAssignments.map(a => `${a.editionYear}-${a.editionMonth}`)))
          let startEditionRefs = proj.editionRefs || []
          if (proj.editionNumber && !startEditionRefs.includes(proj.editionNumber)) {
              startEditionRefs = [...startEditionRefs, proj.editionNumber]
          }
          const newEditionRefs = [...startEditionRefs]

          uniqueEditions.forEach(edil => {
              const [year, month] = edil.split('-').map(Number)
              const prefix = `SEQ-${year}${month.toString().padStart(2, '0')}`
              const alreadyHas = newEditionRefs.some(ref => ref.startsWith(prefix))
              
              if (!alreadyHas) {
                  const count = prev.filter(p => 
                      p.editionRefs?.some(r => r.startsWith(prefix)) || 
                      p.editionNumber?.startsWith(prefix)
                  ).length
                  newEditionRefs.push(generateEditionNumber(month, year, count + 1))
              }
          })
          
          return {
            ...proj,
            approvalRequests: finalRequests,
            status: newStatus,
            editionRefs: newEditionRefs,
            updatedAt: new Date()
          }
      }
      
      return {
        ...proj,
        approvalRequests: finalRequests,
        status: newStatus,
        updatedAt: new Date()
      }
    }))
  }

  // Submission functions
  const submitToQm = (projectId: string) => {
    const project = projects.find(p => p.id === projectId)
    if (!project) return { success: false, lateSubmissions: [], nonStandardMonths: [] }
    
    const now = new Date()
    
    // 1. Check Deadlines (Primary)
    const isSpecializedProject = project.requirements.some(r => r.type === 'it_project')

    const lateAssignments = project.systemAssignments.filter(a => {
        const deadline = getDeadlineForEdition(a.editionMonth, a.editionYear)
        if (!deadline) return false
        
        // Determine which deadline to check against based on project type
        let checkDate: Date | undefined
        
        if (isSpecializedProject) {
            checkDate = deadline.specializedDeptApprovalDeadline
        } else {
            // Fallback for non-IT projects - currently no specific field mentioned, 
            // so we check generally against the main deadline if it still exists (legacy)
            // or perhaps businessReqDeadline if appropriate?
            // For now, let's use deadline.deadline if available, else assume not late?
            // Or maybe systemReqDeadline? The user asked for "meaningful fallback".
            checkDate = deadline.businessReqDeadline
        }
        
        if (!checkDate) {
            // If the specific deadline is not set, we can't determining if it's late.
            // If strict mode is needed, return true. For now, graceful fallback:
            return false 
        }
        
        return now > checkDate
    })
    
    // 2. Check Standard Months (Secondary)
    const nonStandardAssignments = project.systemAssignments.filter(a => !isStandardMonth(a.editionMonth))
    
    const isLate = lateAssignments.length > 0
    const isNonStandard = nonStandardAssignments.length > 0
    
    // For display return
    const lateSubmissions = lateAssignments.map(a => `${a.system.name} - ${a.editionMonth}/${a.editionYear}`)
    const nonStandardMonths = nonStandardAssignments.map(a => `${a.system.name} - ${a.editionMonth}/${a.editionYear}`)

    // If issues exist, trigger approval workflow
    if (isLate || isNonStandard) {
        const newApprovalRequests: ApprovalRequest[] = []
        const involvedSystemCodes = new Set<string>()
        
        if (isLate) lateAssignments.forEach(a => involvedSystemCodes.add(a.system.code))
        if (isNonStandard) nonStandardAssignments.forEach(a => involvedSystemCodes.add(a.system.code))
        
        // Create requests for Division Heads
        involvedSystemCodes.forEach(code => {
             const system = mockSystems.find(s => s.code === code)
             if (system) {
                 const isThisAssigmentLate = lateAssignments.some(a => a.system.code === code)
                 const isThisAssignmentNonStandard = nonStandardAssignments.some(a => a.system.code === code)
                 
                 let type: ApprovalType = 'non_standard_month'
                 if (isThisAssigmentLate && isThisAssignmentNonStandard) {
                     type = 'late_and_non_standard'
                 } else if (isThisAssigmentLate) {
                     type = 'late_submission'
                 }

                 // Check if we already have a pending request for this logic (to avoid duplicates)
                 // This basic logic assumes one active request per system per phase is enough
                 
                 newApprovalRequests.push({
                     id: generateId(),
                     projectId: project.id,
                     type: type,
                     approver: system.divisionHead,
                     status: 'pending',
                     createdAt: new Date()
                 })
             }
        })
        
        // Create request for DGM (Only if Late) - NOW MOVED TO SEQUENTIAL FLOW
        // We only create Division Head approval first. 
        // Logic moved to respondToApproval to create DGM request after Div Head approves.
        
        setProjects(prev => prev.map(proj => 
            proj.id === projectId 
            ? { 
                ...proj, 
                status: 'pending_approval' as const, 
                approvalRequests: [...proj.approvalRequests.filter(r => r.status !== 'pending'), ...newApprovalRequests],
                updatedAt: new Date() 
              }
            : proj
        ))
        
        return { success: false, lateSubmissions, nonStandardMonths }
    }
    
    // All good (Standard & On Time) - Auto Approve
    setProjects(prev => {
        const targetProj = prev.find(p => p.id === projectId)!
        
        const uniqueEditions = Array.from(new Set(targetProj.systemAssignments.map(a => `${a.editionYear}-${a.editionMonth}`)))
        let startEditionRefs = targetProj.editionRefs || []
        if (targetProj.editionNumber && !startEditionRefs.includes(targetProj.editionNumber)) {
            startEditionRefs = [...startEditionRefs, targetProj.editionNumber]
        }
        const newEditionRefs = [...startEditionRefs]

        uniqueEditions.forEach(edil => {
            const [year, month] = edil.split('-').map(Number)
            const prefix = `SEQ-${year}${month.toString().padStart(2, '0')}`
            const alreadyHas = newEditionRefs.some(ref => ref.startsWith(prefix))
            
            if (!alreadyHas) {
                const count = prev.filter(p => 
                    p.editionRefs?.some(r => r.startsWith(prefix)) || 
                    p.editionNumber?.startsWith(prefix)
                ).length
                newEditionRefs.push(generateEditionNumber(month, year, count + 1))
            }
        })

        return prev.map(proj => {
            if (proj.id !== projectId) return proj
            return {
                ...proj,
                status: 'approved' as const,
                editionRefs: newEditionRefs,
                updatedAt: new Date()
            }
        })
    })
    
    return { success: true, lateSubmissions: [], nonStandardMonths: [] }
  }

  const approveProject = (projectId: string) => {
    setProjects(prev => {
        const targetProj = prev.find(p => p.id === projectId)
        if (!targetProj) return prev

        const uniqueEditions = Array.from(new Set(targetProj.systemAssignments.map(a => `${a.editionYear}-${a.editionMonth}`)))
        let startEditionRefs = targetProj.editionRefs || []
        if (targetProj.editionNumber && !startEditionRefs.includes(targetProj.editionNumber)) {
            startEditionRefs = [...startEditionRefs, targetProj.editionNumber]
        }
        const newEditionRefs = [...startEditionRefs]

        uniqueEditions.forEach(edil => {
            const [year, month] = edil.split('-').map(Number)
            const prefix = `SEQ-${year}${month.toString().padStart(2, '0')}`
            const alreadyHas = newEditionRefs.some(ref => ref.startsWith(prefix))
            
            if (!alreadyHas) {
                const count = prev.filter(p => 
                    p.editionRefs?.some(r => r.startsWith(prefix)) || 
                    p.editionNumber?.startsWith(prefix)
                ).length
                newEditionRefs.push(generateEditionNumber(month, year, count + 1))
            }
        })

        return prev.map(proj => {
            if (proj.id !== projectId) return proj
            return {
                ...proj,
                status: 'approved' as const,
                editionRefs: newEditionRefs,
                updatedAt: new Date()
            }
        })
    })
  }

  const rejectProject = (projectId: string, reason: string) => {
    setProjects(prev => prev.map(proj => 
      proj.id === projectId 
        ? { ...proj, status: 'rejected' as const, updatedAt: new Date() }
        : proj
    ))
  }

  // Notification functions
  const addNotification = (notification: Omit<Notification, 'id' | 'createdAt' | 'read'>) => {
    const newNotification: Notification = {
      ...notification,
      id: generateId(),
      read: false,
      createdAt: new Date()
    }
    setNotifications(prev => [...prev, newNotification])
  }

  const markNotificationRead = (id: string) => {
    setNotifications(prev => prev.map(n => 
      n.id === id ? { ...n, read: true } : n
    ))
  }

  // Helper functions
  const getProjectsForUser = (user: User): Project[] => {
    return projects.filter(p => {
      if (user.role === 'it_pm') return p.pm.id === user.id
      if (user.role === 'business_user') return p.requirements.some(r => r.submittedBy.id === user.id)
      if (user.role === 'system_owner') return p.systemAssignments.some(a => a.systemOwner.id === user.id)
      if (user.role === 'qm') return ['pending_qm_review', 'approved', 'rejected'].includes(p.status)
      if (user.role === 'division_head' || user.role === 'dgm') {
        return p.approvalRequests.some(a => a.approver.id === user.id)
      }
      return false
    })
  }

  const getAssignmentsForOwner = (user: User) => {
    return projects
      .filter(p => p.systemAssignments.some(a => a.systemOwner.id === user.id))
      .map(p => ({
        project: p,
        assignments: p.systemAssignments.filter(a => a.systemOwner.id === user.id)
      }))
  }

  const getPendingApprovalsForUser = (user: User) => {
    return projects
      .filter(p => p.approvalRequests.some(a => a.approver.id === user.id && a.status === 'pending'))
      .map(p => ({
        project: p,
        approvals: p.approvalRequests.filter(a => a.approver.id === user.id && a.status === 'pending')
      }))
  }

  return (
    <RequirementsContext.Provider value={{
      requirements,
      projects,
      editionDeadlines,
      notifications,
      addRequirement,
      updateRequirement,
      acceptRequirement,
      declineRequirement,
      deleteRequirement,
      processRequirement,
      returnRequirement,
      createProject,
      updateProject,
      finalizeRequirements,
      addSystemAssignment,
      updateSystemAssignment,
      sendAssignmentsToOwners,
      respondToAssignment,
      deleteAssignmentsForMonth,
      setEditionDeadline,
      updateEditionDeadline,
      getDeadlineForEdition,
      createApprovalRequest,
      respondToApproval,
      submitToQm,
      approveProject,
      rejectProject,
      addNotification,
      markNotificationRead,
      getProjectsForUser,
      getAssignmentsForOwner,
      getPendingApprovalsForUser
    }}>
      {children}
    </RequirementsContext.Provider>
  )
}
