import * as React from 'react';
import { ILeaveRequestItem } from '../common/Interfaces';
import {
  getMyLeaveRequests,
  cancelLeaveRequest,
  deleteLeaveRequest,
  getCurrentUserId,
} from '../services/LeaveService';
import styles from './LeaveRequest.module.scss';

interface IMyRequestsProps {}

interface IMyRequestsState {
  items: ILeaveRequestItem[];
  isLoading: boolean;
  errorMessage: string;
  confirmAction: 'cancel' | 'delete' | undefined;
  confirmItemId: number | undefined;
}

export default class MyRequests extends React.Component<IMyRequestsProps, IMyRequestsState> {

  constructor(props: IMyRequestsProps) {
    super(props);
    this.state = {
      items: [],
      isLoading: true,
      errorMessage: '',
      confirmAction: undefined,
      confirmItemId: undefined,
    };
  }

  // ✅ FIXED (no void)
  componentDidMount(): void {
    this._loadItems().catch(() => {});
  }

  private _loadItems = async (): Promise<void> => {
    this.setState({ isLoading: true, errorMessage: '' });

    try {
      const userId = await getCurrentUserId();
      const items = await getMyLeaveRequests(userId);
      this.setState({ items, isLoading: false });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load requests';
      this.setState({ errorMessage: msg, isLoading: false });
    }
  };

  private _confirmAction = (action: 'cancel' | 'delete', id: number): void => {
    this.setState({
      confirmAction: action,
      confirmItemId: id
    });
  };

  private _dismissConfirm = (): void => {
    this.setState({
      confirmAction: undefined,
      confirmItemId: undefined
    });
  };

  private _executeAction = async (): Promise<void> => {
    const { confirmAction, confirmItemId } = this.state;

    if (!confirmAction || !confirmItemId) return;

    try {
      if (confirmAction === 'cancel') {
        await cancelLeaveRequest(confirmItemId);
      } else {
        await deleteLeaveRequest(confirmItemId);
      }

      await this._loadItems();

    } catch (err) {
      console.error(err);
    }

    this._dismissConfirm();
  };

  private _getStatusClass = (status: string): string => {
    switch (status) {
      case 'Approved': return styles.statusApproved;
      case 'Rejected': return styles.statusRejected;
      case 'Pending': return styles.statusPending;
      case 'Cancelled': return styles.statusCancelled;
      default: return styles.statusDraft;
    }
  };

  private _getStatusIcon = (status: string): string => {
    switch (status) {
      case 'Approved': return '✅';
      case 'Rejected': return '❌';
      case 'Pending': return '⏳';
      case 'Cancelled': return '🚫';
      default: return '📝';
    }
  };

  private _formatDate = (date: string): string => {
    return new Date(date).toLocaleDateString('en-IN');
  };

  private _calculateDays = (start: string, end: string): number => {
    const s = new Date(start);
    const e = new Date(end);
    return Math.ceil((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  };

  render(): React.ReactElement {
    const { items, isLoading, errorMessage, confirmAction, confirmItemId } = this.state;

    return (
      <div className={styles.myRequestsContainer}>

        <div className={styles.myRequestsHeader}>
          <h2>My Leave Requests</h2>

          {/* ✅ FIXED */}
          <button onClick={() => this._loadItems().catch(() => {})}>
            Refresh
          </button>
        </div>

        {/* CONFIRM POPUP */}
        {confirmAction && confirmItemId && (
          <div className={styles.confirmOverlay}>
            <div className={styles.confirmDialog}>

              <h3>
                {confirmAction === 'cancel' ? 'Cancel Request?' : 'Delete Request?'}
              </h3>

              <p>
                {confirmAction === 'cancel'
                  ? 'Are you sure you want to cancel this request?'
                  : 'Are you sure you want to delete this request?'}
              </p>

              <div className={styles.confirmActions}>
                <button onClick={this._dismissConfirm}>No</button>

                {/* ✅ FIXED */}
                <button onClick={() => this._executeAction().catch(() => {})}>
                  Yes
                </button>
              </div>

            </div>
          </div>
        )}

        {isLoading && (
          <div>
            <div className={styles.spinner} />
            <p>Loading...</p>
          </div>
        )}

        {!isLoading && errorMessage && (
          <div>{errorMessage}</div>
        )}

        {!isLoading && !errorMessage && items.length === 0 && (
          <div>No requests found</div>
        )}

        {!isLoading && items.length > 0 && (
          <div className={styles.requestsGrid}>
            {items.map(item => (
              <div key={item.Id} className={styles.requestCard}>

                <h3>{item.Title}</h3>

                <div className={this._getStatusClass(item.Status)}>
                  {this._getStatusIcon(item.Status)} {item.Status}
                </div>

                <div>
                  {this._formatDate(item.StartDate)} → {this._formatDate(item.EndDate)}
                </div>

                <div>
                  {this._calculateDays(item.StartDate, item.EndDate)} day(s)
                </div>

                <div>{item.Reason}</div>

                <div className={styles.requestActions}>
                  {(item.Status === 'Pending' || item.Status === 'Draft') && (
                    <button onClick={() => this._confirmAction('cancel', item.Id)}>
                      Cancel
                    </button>
                  )}

                  {item.Status === 'Draft' && (
                    <button onClick={() => this._confirmAction('delete', item.Id)}>
                      Delete
                    </button>
                  )}
                </div>

              </div>
            ))}
          </div>
        )}

      </div>
    );
  }
}
