import { spfi, SPFI, SPFx } from '@pnp/sp';
import '@pnp/sp/webs';
import '@pnp/sp/lists';
import '@pnp/sp/items';
import '@pnp/sp/site-users';
import { WebPartContext } from '@microsoft/sp-webpart-base';
import { ILeaveRequestItem, ILeaveFormData, IPeoplePickerResult } from '../common/Interfaces';
import { LIST_NAME } from '../common/Constants';

let _sp: SPFI | undefined;

export const initializeSP = (context: WebPartContext): void => {
  _sp = spfi().using(SPFx(context));
};

const getSP = (): SPFI => {
  if (!_sp) throw new Error('SP not initialized. Call initializeSP first.');
  return _sp;
};

export const getCurrentUserEmail = async (context: WebPartContext): Promise<string> => {
  return context.pageContext.user.email;
};

export const getCurrentUserId = async (): Promise<number> => {
  const sp = getSP();
  const user = await sp.web.currentUser();
  return user.Id;
};

export const searchPeople = async (query: string): Promise<IPeoplePickerResult[]> => {
  const sp = getSP();
  const results = await sp.web.siteUsers
    .filter(`substringof('${query}', Title) or substringof('${query}', Email)`)
    .top(100)();

  return results.map((u) => ({
    id: u.Id,
    loginName: u.LoginName,
    title: u.Title,
    email: u.Email,
  }));
};

export const addLeaveRequest = async (
  formData: ILeaveFormData,
  employeeUserId: number
): Promise<number> => {
  const sp = getSP();
  const result = await sp.web.lists.getByTitle(LIST_NAME).items.add({
    Title: formData.Title,
    StartDate: formData.StartDate,
    EndDate: formData.EndDate,
    LeaveType: formData.LeaveType,
    Reason: formData.Reason,
    Status: 'Pending',
    EmployeeEmailId: employeeUserId,
    ManagerEmailId: formData.ManagerEmailId,
    IsDeleted: false,
  });
  return result.Id as number;
};

export const getMyLeaveRequests = async (currentUserId: number): Promise<ILeaveRequestItem[]> => {
  const sp = getSP();
  const items = await sp.web.lists
    .getByTitle(LIST_NAME)
    .items.filter(`EmployeeEmailId eq ${currentUserId} and IsDeleted eq 0`)
    .select(
      'Id',
      'Title',
      'StartDate',
      'EndDate',
      'LeaveType',
      'Reason',
      'Status',
      'IsDeleted',
      'EmployeeEmail/Id',
      'EmployeeEmail/Title',
      'EmployeeEmail/EMail',
      'ManagerEmail/Id',
      'ManagerEmail/Title',
      'ManagerEmail/EMail'
    )
    .expand('EmployeeEmail', 'ManagerEmail')
    .orderBy('Id', false)();

  return items as unknown as ILeaveRequestItem[];
};

export const cancelLeaveRequest = async (itemId: number): Promise<void> => {
  const sp = getSP();
  await sp.web.lists.getByTitle(LIST_NAME).items.getById(itemId).update({
    Status: 'Cancelled',
  });
};

export const deleteLeaveRequest = async (itemId: number): Promise<void> => {
  const sp = getSP();
  await sp.web.lists.getByTitle(LIST_NAME).items.getById(itemId).update({
    IsDeleted: true,
  });
};
