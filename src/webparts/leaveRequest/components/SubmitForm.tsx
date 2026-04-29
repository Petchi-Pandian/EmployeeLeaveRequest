import * as React from 'react';
import { ILeaveFormData, IFormErrors, IPeoplePickerResult } from '../common/Interfaces';
import { LEAVE_TYPE_OPTIONS } from '../common/Constants';
import {
  addLeaveRequest,
  getCurrentUserId,
} from '../services/LeaveService';
import PeoplePicker from './common/PeoplePicker';
import styles from './LeaveRequest.module.scss';
import { WebPartContext } from '@microsoft/sp-webpart-base';

interface ISubmitFormProps {
  context: WebPartContext;
}

interface ISubmitFormState {
  formData: ILeaveFormData;
  errors: IFormErrors;
  isSubmitting: boolean;
  toastMessage: string;
  toastType: 'success' | 'error';
  showToast: boolean;
  managerPerson: IPeoplePickerResult | undefined;
}

const emptyForm = (): ILeaveFormData => ({
  Title: '',
  StartDate: '',
  EndDate: '',
  LeaveType: '',
  Reason: '',
  ManagerEmailId: undefined,
});

export default class SubmitForm extends React.Component<ISubmitFormProps, ISubmitFormState> {
  public constructor(props: ISubmitFormProps) {
    super(props);
    this.state = {
      formData: emptyForm(),
      errors: {},
      isSubmitting: false,
      toastMessage: '',
      toastType: 'success',
      showToast: false,
      managerPerson: undefined,
    };
  }

  private _validate = (): boolean => {
    const { formData } = this.state;
    const errors: IFormErrors = {};

    if (!formData.Title.trim()) {
      errors.Title = 'Leave title is required';
    }
    if (!formData.StartDate) {
      errors.StartDate = 'Start date is required';
    }
    if (!formData.EndDate) {
      errors.EndDate = 'End date is required';
    }
    if (formData.StartDate && formData.EndDate && formData.StartDate > formData.EndDate) {
      errors.EndDate = 'End date must be after start date';
    }
    if (!formData.LeaveType) {
      errors.LeaveType = 'Leave type is required';
    }
    if (!formData.Reason.trim()) {
      errors.Reason = 'Reason is required';
    }
    if (formData.ManagerEmailId === undefined) {
      errors.ManagerEmailId = 'Manager is required';
    }

    this.setState({ errors });
    return Object.keys(errors).length === 0;
  };

  private _onChange = (field: keyof ILeaveFormData, value: string): void => {
    this.setState((prev) => ({
      formData: { ...prev.formData, [field]: value },
      errors: { ...prev.errors, [field]: undefined },
    }));
  };

  private _onManagerSelected = (person: IPeoplePickerResult | undefined): void => {
    this.setState((prev) => ({
      managerPerson: person,
      formData: {
        ...prev.formData,
        ManagerEmailId: person !== undefined ? person.id : undefined,
      },
      errors: { ...prev.errors, ManagerEmailId: undefined },
    }));
  };

  private _showToast = (msg: string, type: 'success' | 'error'): void => {
    this.setState({ toastMessage: msg, toastType: type, showToast: true });
    setTimeout(() => this.setState({ showToast: false }), 4000);
  };

  private _onSubmit = async (): Promise<void> => {
    if (!this._validate()) return;

    this.setState({ isSubmitting: true });
    try {
      const currentUserId = await getCurrentUserId();
      await addLeaveRequest(this.state.formData, currentUserId);
      this._showToast(
        '✅ Leave request submitted successfully! Your Request sent your Manager.',
        'success'
      );
      this.setState({ formData: emptyForm(), managerPerson: undefined, errors: {} });
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : 'Submission failed. Please try again.';
      this._showToast(`❌ ${errorMsg}`, 'error');
    } finally {
      this.setState({ isSubmitting: false });
    }
  };

  private _onReset = (): void => {
    this.setState({ formData: emptyForm(), managerPerson: undefined, errors: {} });
  };

  public render(): React.ReactElement {
    const {
      formData,
      errors,
      isSubmitting,
      showToast,
      toastMessage,
      toastType,
      managerPerson,
    } = this.state;

    const userEmail: string        = this.props.context.pageContext.user.email;
    const userDisplayName: string  = this.props.context.pageContext.user.displayName;

    return (
      <div className={styles.formContainer}>

        {/* Toast Notification */}
        {showToast && (
          <div
            className={`${styles.toast} ${
              toastType === 'success' ? styles.toastSuccess : styles.toastError
            }`}
          >
            {toastMessage}
          </div>
        )}

        {/* Form Header */}
        <div className={styles.formHeader}>
          <div className={styles.formHeaderIcon}>📋</div>
          <div>
            <h2 className={styles.formTitle}>New Leave Request</h2>
            <p className={styles.formSubtitle}>
              Fill in the details below to submit your leave
            </p>
          </div>
        </div>

        {/* Employee Info — read-only, auto-filled from context */}
        <div className={styles.employeeInfoCard}>
          <div className={styles.employeeAvatar}>
            {userDisplayName.charAt(0).toUpperCase()}
          </div>
          <div className={styles.employeeDetails}>
            <span className={styles.employeeName}>{userDisplayName}</span>
            <span className={styles.employeeEmailText}>{userEmail}</span>
          </div>
          <span className={styles.employeeBadge}>Requestor</span>
        </div>

        <div className={styles.formGrid}>

          {/* Leave Title */}
          <div className={`${styles.fieldGroup} ${styles.fullWidth}`}>
            <label className={styles.fieldLabel}>
              Leave Title <span className={styles.required}>*</span>
            </label>
            <input
              type="text"
              className={`${styles.textInput} ${errors.Title ? styles.inputError : ''}`}
              placeholder="e.g. Annual family vacation"
              value={formData.Title}
              onChange={(e) => this._onChange('Title', e.target.value)}
            />
            {errors.Title && <span className={styles.errorText}>{errors.Title}</span>}
          </div>

          {/* Start Date */}
          <div className={styles.fieldGroup}>
            <label className={styles.fieldLabel}>
              Start Date <span className={styles.required}>*</span>
            </label>
            <input
              type="date"
              className={`${styles.textInput} ${errors.StartDate ? styles.inputError : ''}`}
              value={formData.StartDate}
              onChange={(e) => this._onChange('StartDate', e.target.value)}
            />
            {errors.StartDate && <span className={styles.errorText}>{errors.StartDate}</span>}
          </div>

          {/* End Date */}
          <div className={styles.fieldGroup}>
            <label className={styles.fieldLabel}>
              End Date <span className={styles.required}>*</span>
            </label>
            <input
              type="date"
              className={`${styles.textInput} ${errors.EndDate ? styles.inputError : ''}`}
              value={formData.EndDate}
              onChange={(e) => this._onChange('EndDate', e.target.value)}
            />
            {errors.EndDate && <span className={styles.errorText}>{errors.EndDate}</span>}
          </div>

          {/* Leave Type */}
          <div className={`${styles.fieldGroup} ${styles.fullWidth}`}>
            <label className={styles.fieldLabel}>
              Leave Type <span className={styles.required}>*</span>
            </label>
            <div className={styles.leaveTypeRow}>
              {LEAVE_TYPE_OPTIONS.map((type) => (
                <button
                  key={type}
                  type="button"
                  className={`${styles.leaveTypeBtn} ${
                    formData.LeaveType === type ? styles.leaveTypeBtnActive : ''
                  }`}
                  onClick={() => this._onChange('LeaveType', type)}
                >
                  {type === 'Casual' && '☀️'}
                  {type === 'Sick'   && '🏥'}
                  {type === 'Earned' && '⭐'}
                  {' '}{type}
                </button>
              ))}
            </div>
            {errors.LeaveType && <span className={styles.errorText}>{errors.LeaveType}</span>}
          </div>

          {/* Reason */}
          <div className={`${styles.fieldGroup} ${styles.fullWidth}`}>
            <label className={styles.fieldLabel}>
              Reason <span className={styles.required}>*</span>
            </label>
            <textarea
              className={`${styles.textArea} ${errors.Reason ? styles.inputError : ''}`}
              placeholder="Please provide a reason for your leave request..."
              rows={4}
              value={formData.Reason}
              onChange={(e) => this._onChange('Reason', e.target.value)}
            />
            {errors.Reason && <span className={styles.errorText}>{errors.Reason}</span>}
          </div>

          {/* Manager People Picker */}
          <div className={`${styles.fieldGroup} ${styles.fullWidth}`}>
            <PeoplePicker
              label="Manager (for Approval) *"
              selectedPerson={managerPerson}
              onPersonSelected={this._onManagerSelected}
              errorMessage={errors.ManagerEmailId}
            />
          </div>

        </div>

        {/* Form Actions */}
        <div className={styles.formActions}>
          <button
            type="button"
            className={styles.resetBtn}
            onClick={this._onReset}
            disabled={isSubmitting}
          >
            Reset
          </button>
          <button
            type="button"
            className={styles.submitBtn}
            onClick={this._onSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <span className={styles.btnSpinner}>Submitting...</span>
            ) : (
              '🚀 Submit Request'
            )}
          </button>
        </div>

      </div>
    );
  }
}
