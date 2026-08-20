export interface VisitRule {
  dailyMaxVisitors: number;
  visitStartTime: string;
  visitEndTime: string;
  maxCompanions: number;
  maxAdvanceDays: number;
}

export interface VisitRuleUpdateRequest {
  dailyMaxVisitors?: number;
  visitStartTime?: string;
  visitEndTime?: string;
  maxCompanions?: number;
  maxAdvanceDays?: number;
}
