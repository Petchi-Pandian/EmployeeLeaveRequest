import * as React from 'react';
import styles from './LeaveRequest.module.scss';
import type { ILeaveRequestProps } from './ILeaveRequestProps';
import { TAB_KEYS } from '../common/Constants';
import SubmitForm from './SubmitForm';
import MyRequests from './MyRequests';

interface ILeaveRequestState {
  activeTab: string;
}

export default class LeaveRequest extends React.Component<ILeaveRequestProps, ILeaveRequestState> {
  public constructor(props: ILeaveRequestProps) {
    super(props);
    this.state = {
      activeTab: TAB_KEYS.SUBMIT,
    };
  }

  public render(): React.ReactElement<ILeaveRequestProps> {
    const { hasTeamsContext, context } = this.props;
    const { activeTab } = this.state;

    return (
      <section className={`${styles.leaveRequest} ${hasTeamsContext ? styles.teams : ''}`}>
        {/* Header Banner */}
        <div className={styles.headerBanner}>
          <div className={styles.headerContent}>
            <div className={styles.headerIconWrap}>
              <span className={styles.headerIcon}>🏖️</span>
            </div>
            <div>
              <h1 className={styles.headerTitle}>Leave Request Portal</h1>
              <p className={styles.headerSubtitle}>
                Submit and track your leave requests seamlessly
              </p>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className={styles.tabNav}>
          <button
            className={`${styles.tabBtn} ${activeTab === TAB_KEYS.SUBMIT ? styles.tabBtnActive : ''}`}
            onClick={() => this.setState({ activeTab: TAB_KEYS.SUBMIT })}
          >
            <span className={styles.tabIcon}>📋</span>
            Submit Leave
          </button>
          <button
            className={`${styles.tabBtn} ${activeTab === TAB_KEYS.MY_REQUESTS ? styles.tabBtnActive : ''}`}
            onClick={() => this.setState({ activeTab: TAB_KEYS.MY_REQUESTS })}
          >
            <span className={styles.tabIcon}>📂</span>
            My Requests
          </button>
        </div>

        {/* Tab Content */}
        <div className={styles.tabContent}>
          {activeTab === TAB_KEYS.SUBMIT && <SubmitForm context={context} />}
          {activeTab === TAB_KEYS.MY_REQUESTS && <MyRequests />}
        </div>
      </section>
    );
  }
}
