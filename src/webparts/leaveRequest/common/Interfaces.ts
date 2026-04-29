export interface IPersonField {
  id: number;
  loginName: string;
  title: string;
  email: string;
}

export interface ILeaveRequestItem {
  Id: number;
  Title: string;
  StartDate: string;
  EndDate: string;
  LeaveType: string;
  Reason: string;
  Status: string;
  EmployeeEmailId: number;
  EmployeeEmail?: IPersonField;
  ManagerEmailId: number;
  ManagerEmail?: IPersonField;
  IsDeleted: boolean;
}

export interface ILeaveFormData {
  Title: string;
  StartDate: string;
  EndDate: string;
  LeaveType: string;
  Reason: string;
  ManagerEmailId: number | undefined;
}

export interface IFormErrors {
  Title?: string;
  StartDate?: string;
  EndDate?: string;
  LeaveType?: string;
  Reason?: string;
  ManagerEmailId?: string;
}

export interface IPeoplePickerResult {
  id: number;
  loginName: string;
  title: string;
  email: string;
}
