// Simple in-memory store for SDLC data
// In a real app, this would be connected to a database

export type UserRole = 'business_user' | 'it_pm' | 'system_owner' | 'qm' | 'division_head' | 'dgm' | 'fault_handler' | 'fault_manager' | 'fault_handling_team'

export interface User {
  id: string
  name: string
  nameCn: string
  email: string
  role: UserRole
  department: string
  systemCode?: string // For system owners
}

export interface UserStory {
  id: string
  title: string
  description: string
  acceptanceCriteria: string
  priority: 'high' | 'medium' | 'low'
}

export interface Epic {
  id: string
  title: string
  description: string
  userStories: UserStory[]
}

export interface Initiative {
  id: string
  title: string
  description: string
  epics: Epic[]
}

export type RequirementStatus = 'draft' | 'pending_system_owner' | 'submitted' | 'accepted' | 'declined' | 'in_project' | 'processing' | 'returned' | 'assigned' | 'pending_review' | 'final_approved' | 'approved' | 'cancelled' | 'team_returned' | 'pending_division_head' | 'pending_qm'

export type RequirementType = 'it_project' | 'non_it_project' | 'bug_fix' | 'non_logical'

export interface BugFixDetails {
  reporterName: string
  reporterStaffId: string
  reportTeam: string
  reportDate: string
  contactNumber?: string
  requestSubmissionDatetime?: string
  raisedByBusinessUnit: boolean
  discoveryTime: string
  handlingTime: string
  systemCodes: string[]
  briefDescription: string
  detailedDescription: string
  requestCategory?: 'it_fault' | 'non_it_fault' | 'duplicate'
  referredFrom?: string // System code that referred this requirement
  faultNo?: string
  faultCreationDatetime?: string
  duplicateRequestNo?: string
  handlerName?: string
  reviewerName?: string
  rootCause?: string
  immediateAction?: string
  immediateActionDatetime?: string
  longTermSolution?: string
  longTermSolutionDatetime?: string
  severity: 'A' | 'B' | 'C' | 'D' | 'E'
  impactCustomer: boolean
  impactCustomerDesc?: string
  impactFinance: boolean
  impactFinanceDesc?: string
  impactReputation: boolean
  impactReputationDesc?: string
  impactBusinessOps: 'yes' | 'no' | 'unknown'
  impactBusinessOpsDesc?: string
  impactRmbClearing: 'yes' | 'no' | 'unknown'
  impactRmbClearingDesc?: string
  impactOtherSystems: 'yes' | 'no' | 'unknown'
  impactOtherSystemsDesc?: string
  downtimeStart?: string
  downtimeEnd?: string
  affectedBranches: string[]
  otherImpacts?: string
  contingencyHandling?: string
  managerComment?: string
  handlerComment?: string
  responsibleSystem?: string
  responsibleTeam?: string
  responsibleDepartments?: string[]
  responsibleOperations?: string[]
}

export interface Requirement {
  id: string
  title: string
  description: string
  submittedBy: User
  type?: RequirementType
  assignedPm: User | null
  status: RequirementStatus
  declineReason?: string
  handledBy?: User // For fault handler
  handlerComment?: string // For fault handler notes
  handledAt?: Date
  returnedAt?: Date
  documentUrl?: string
  documentName?: string
  initiatives: Initiative[]
  bugFixDetails?: BugFixDetails
  createdAt: Date
  updatedAt: Date
}

// Edition deadline set by QM
export interface EditionDeadline {
  id: string
  editionMonth: number // 1-12
  editionYear: number
  deadline?: Date // Submission deadline for this edition
  
  // Additional deadlines
  batchNumber?: string // 總行批次
  productionDate?: Date // 投產日期
  businessReqDeadline?: Date // 業務單位提出需求截止日期
  specializedDeptApprovalDeadline?: Date // 專項擁有單位完成總經理審批截止日期
  projectApprovalDeadline?: Date // 立項完成審批日期
  systemReqDeadline?: Date // 系統需求截止日期
  sitStartDate?: Date // SIT start date
  sitEndDate?: Date // SIT end date
  uatStartDate?: Date // UAT start date
  uatEndDate?: Date // UAT end date
  codeFreezeDate?: Date // 訂版日期

  setBy: User
  createdAt: Date
  updatedAt: Date
}

// System assignment for a requirement
export type SystemAssignmentStatus = 'pending' | 'accepted' | 'declined' | 'deleted'
export type DeclineReason = 'edition_mismatch' | 'other'

export interface EpicResponse {
  status: 'accepted' | 'declined'
  insiderMandays?: number
  outsiderMandays?: number
  declineReason?: DeclineReason
  declineExplanation?: string
  alternativeMonth?: number
  alternativeYear?: number
}

export interface SystemAssignment {
  id: string
  requirementId: string
  epicIds?: string[] // Optional for backward compatibility, but should be used
  epicDescriptions?: Record<string, string> // Map of epicId -> description
  epicResponses?: Record<string, EpicResponse> // Map of epicId -> response
  system: SystemInfo
  systemOwner: User
  editionMonth: number
  editionYear: number
  jobDescription: string
  status: SystemAssignmentStatus
  
  // Legacy fields (kept for backward compatibility but UI should favor epicResponses)
  insiderMandays?: number
  outsiderMandays?: number
  declineReason?: DeclineReason
  declineExplanation?: string
  alternativeMonth?: number
  alternativeYear?: number
  
  // Acceptance Details (New)
  independentOperation?: boolean
  callingSystems?: CallingSystemDetail[]
  calledBySystems?: CallingSystemDetail[]
  osStandardInterface?: boolean
  osStandardInterfaceExplanation?: string
  dataFlowDiagramUrl?: string

  // Timestamps
  respondedAt?: Date
  
  // Submission flags
  newSystem?: boolean
  technicalProd?: boolean
  conversion?: boolean
  specialOp?: boolean
  online?: boolean
  batch?: boolean
  customerFacing?: boolean
  report?: boolean
  aml?: boolean
  rpaHk?: boolean
  contingencyPlan?: string
}

export interface CallingSystemDetail {
  systemCode: string
  inputData: string
  interfaceMethod: string[]
  commonData: string[]
  frequency?: string
}

// System information
export interface SystemInfo {
  code: string
  name: string
  nameCn: string
  owner: User
  divisionHead: User
  tags?: string[]
  businessOwnerUnit?: string
  userUnits?: string[]
  platform?: string
}

// Approval request
export type ApprovalType = 'late_submission' | 'non_standard_month' | 'dgm_late' | 'late_and_non_standard' | 'qm_non_standard'
export type ApprovalStatus = 'pending' | 'approved' | 'rejected'

export interface ApprovalRequest {
  id: string
  projectId: string
  requirementId?: string
  type: ApprovalType
  approver: User
  status: ApprovalStatus
  reason?: string
  createdAt: Date
  respondedAt?: Date
}

export type ProjectStatus = 
  | 'submitted'
  | 'draft' 
  | 'requirements_review' 
  | 'requirements_finalized'
  | 'design' 
  | 'pending_system_response'
  | 'pending_user_review'
  | 'pending_approval'
  | 'pending_qm_review'
  | 'approved' 
  | 'in_development'
  | 'rejected'

export interface Project {
  id: string
  projectCode?: string
  name: string
  description: string
  pm: User
  requirements: Requirement[]
  status: ProjectStatus
  // Project details
  team?: string
  ia?: boolean
  pentest?: boolean
  editionRefs?: string[] // Edition numbers (e.g. SEQ-202605-01)
  // System assignments by requirement
  systemAssignments: SystemAssignment[]
  // Approval requests
  approvalRequests: ApprovalRequest[]
  // Edition tracking
  editionNumber?: string // e.g., "SEQ-202603-03"
  // Notifications
  notifications: Notification[]
  createdAt: Date
  updatedAt: Date
}

export interface Notification {
  id: string
  type: 'deadline_set' | 'requirement_submitted' | 'assignment_sent' | 'response_received' | 'approval_needed' | 'project_submitted' | 'project_approval'
  message: string
  messageCn: string
  recipients: User[]
  read: boolean
  createdAt: Date
}

// Mock users
export const mockUsers: User[] = [
  { id: '1', name: 'John Chen', nameCn: '陳大明', email: 'john.chen@company.com', role: 'business_user', department: 'Sales' },
  // { id: '2', name: 'Mary Wang', nameCn: '王小美', email: 'mary.wang@company.com', role: 'business_user', department: 'Marketing' },
  { id: '3', name: 'David Lin', nameCn: '林志偉', email: 'david.lin@company.com', role: 'it_pm', department: 'IT' },
  { id: '5', name: 'Tom Lee (CRM System Owner)', nameCn: '李建國', email: 'tom.lee@company.com', role: 'system_owner', department: 'IT', systemCode: 'CRM' },
  { id: '9', name: 'Pearl Cheng (ERP System Owner)', nameCn: '鄭志明', email: 'pearl.cheng@company.com', role: 'system_owner', department: 'IT', systemCode: 'ERP' },
  { id: '12', name: 'Alex Chen (TRS System Owner)', nameCn: '陳亞力', email: 'alex.chen@company.com', role: 'system_owner', department: 'IT', systemCode: 'TRS' },
  { id: '6', name: 'Lisa Huang', nameCn: '黃雅芳', email: 'lisa.huang@company.com', role: 'qm', department: 'Quality' },
  { id: '7', name: 'Kevin Chang (CRM Division Head)', nameCn: '張凱文', email: 'kevin.chang@company.com', role: 'division_head', department: 'IT' },
  { id: '11', name: 'Michael Ho (ERP Division Head)', nameCn: '何振華', email: 'michael.ho@company.com', role: 'division_head', department: 'Sales' },
  { id: '13', name: 'Sarah Wu (TRS Division Head)', nameCn: '吳莎拉', email: 'sarah.wu@company.com', role: 'division_head', department: 'IT' },
  { id: '8', name: 'Grace Liu', nameCn: '劉美玲', email: 'grace.liu@company.com', role: 'dgm', department: 'Executive' },
  { id: '14', name: 'Fault Handler A', nameCn: '故障處理專員A', email: 'handler.a@company.com', role: 'fault_handler', department: 'IT' },
  { id: '15', name: 'Fault Manager', nameCn: '處理故障主管', email: 'fault.manager@company.com', role: 'fault_manager', department: 'IT' },
  { id: '16', name: 'Fault Team', nameCn: '故障統籌組別', email: 'fault.team@company.com', role: 'fault_handling_team', department: 'IT' },
]

export const itPmUsers = mockUsers.filter(u => u.role === 'it_pm')
export const systemOwnerUsers = mockUsers.filter(u => u.role === 'system_owner')
export const qmUsers = mockUsers.filter(u => u.role === 'qm')
export const divisionHeadUsers = mockUsers.filter(u => u.role === 'division_head')
export const dgmUsers = mockUsers.filter(u => u.role === 'dgm')

// Mock systems
export const mockSystems: SystemInfo[] = [
  { 
    code: 'CRM', 
    name: 'Customer Relationship Management', 
    nameCn: '客戶關係管理系統',
    owner: mockUsers.find(u => u.systemCode === 'CRM')!,
    divisionHead: mockUsers.find(u => u.id === '7')!,
    tags: ['KRI (重要系統)', '銀行業務項目系統'],
    businessOwnerUnit: 'SW&E',
    userUnits: ['FCC', 'LCO'],
    platform: 'Linux'
  },
  { 
    code: 'ERP', 
    name: 'Enterprise Resource Planning', 
    nameCn: '企業資源規劃系統',
    owner: mockUsers.find(u => u.systemCode === 'ERP')!,
    divisionHead: mockUsers.find(u => u.id === '11')!
  },
  { 
    code: 'TRS', 
    name: 'Treasury System', 
    nameCn: '資金管理系統',
    owner: mockUsers.find(u => u.systemCode === 'TRS')!,
    divisionHead: mockUsers.find(u => u.id === '13')!
  },
]

// Helper to generate IDs
export function generateId(): string {
  return Math.random().toString(36).substring(2, 9)
}

// Create empty initiative template
export function createEmptyInitiative(): Initiative {
  return {
    id: generateId(),
    title: '',
    description: '',
    epics: []
  }
}

export function createEmptyEpic(): Epic {
  return {
    id: generateId(),
    title: '',
    description: '',
    userStories: []
  }
}

export function createEmptyUserStory(): UserStory {
  return {
    id: generateId(),
    title: '',
    description: '',
    acceptanceCriteria: '',
    priority: 'medium'
  }
}

// Edition number generator
export function generateEditionNumber(month: number, year: number, sequence: number): string {
  const monthStr = month.toString().padStart(2, '0')
  const seqStr = sequence.toString().padStart(2, '0')
  return `SEQ-${year}${monthStr}-${seqStr}`
}

// Check if month is standard (May or Nov)
export function isStandardMonth(month: number): boolean {
  return month === 5 || month === 11
}

// Get month name
export function getMonthName(month: number): string {
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                  'July', 'August', 'September', 'October', 'November', 'December']
  return months[month - 1]
}

export function getMonthNameCn(month: number): string {
  return `${month}月`
}

// Bug fix code generator
export function generateBugFixCode(count: number, year: number): string {
  const yearStr = year.toString().slice(-2)
  const countStr = count.toString().padStart(4, '0')
  return `${yearStr}${countStr}`
}

// Fault number generator
export function generateFaultNo(count: number, year: number): string {
  const yearStr = year.toString().slice(-2)
  const countStr = count.toString().padStart(4, '0')
  return `F${yearStr}${countStr}`
}
