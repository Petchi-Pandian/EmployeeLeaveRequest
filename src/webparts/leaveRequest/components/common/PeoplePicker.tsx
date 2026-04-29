import * as React from 'react';
import { IPeoplePickerResult } from '../../common/Interfaces';
import { searchPeople } from '../../services/LeaveService';
import styles from '../LeaveRequest.module.scss';

interface IPeoplePickerProps {
  label: string;
  selectedPerson: IPeoplePickerResult | undefined;
  onPersonSelected: (person: IPeoplePickerResult | undefined) => void;
  errorMessage?: string;
  disabled?: boolean;
}

interface IPeoplePickerState {
  inputValue: string;
  suggestions: IPeoplePickerResult[];
  isLoading: boolean;
  showDropdown: boolean;
}

export default class PeoplePicker extends React.Component<IPeoplePickerProps, IPeoplePickerState> {
  private _debounceTimer: ReturnType<typeof setTimeout> | undefined;

  public constructor(props: IPeoplePickerProps) {
    super(props);
    this.state = {
      inputValue: props.selectedPerson ? props.selectedPerson.title : '',
      suggestions: [],
      isLoading: false,
      showDropdown: false,
    };
  }

  public componentDidUpdate(prevProps: IPeoplePickerProps): void {
    if (prevProps.selectedPerson !== this.props.selectedPerson && !this.props.selectedPerson) {
      this.setState({ inputValue: '', suggestions: [], showDropdown: false });
    }
  }

  private _onInputChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const val = e.target.value;
    this.setState({ inputValue: val, showDropdown: false });

    if (this._debounceTimer !== undefined) {
      clearTimeout(this._debounceTimer);
    }

    if (val.length >= 2) {
      this._debounceTimer = setTimeout(async () => {
        this.setState({ isLoading: true });
        try {
          const results = await searchPeople(val);
          this.setState({ suggestions: results, showDropdown: true, isLoading: false });
        } catch {
          this.setState({ isLoading: false });
        }
      }, 400);
    } else {
      this.props.onPersonSelected(undefined);
    }
  };

  private _onSelectPerson = (person: IPeoplePickerResult): void => {
    this.props.onPersonSelected(person);
    this.setState({ inputValue: person.title, showDropdown: false, suggestions: [] });
  };

  private _onClear = (): void => {
    this.props.onPersonSelected(undefined);
    this.setState({ inputValue: '', showDropdown: false, suggestions: [] });
  };

  public render(): React.ReactElement {
    const { label, selectedPerson, errorMessage, disabled } = this.props;
    const { inputValue, suggestions, isLoading, showDropdown } = this.state;

    return (
      <div className={styles.fieldGroup}>
        <label className={styles.fieldLabel}>{label}</label>
        <div className={styles.peoplePickerWrapper}>
          {selectedPerson ? (
            <div className={styles.selectedPerson}>
              <span className={styles.personAvatar}>
                {selectedPerson.title.charAt(0).toUpperCase()}
              </span>
              <span className={styles.personName}>{selectedPerson.title}</span>
              <span className={styles.personEmail}>{selectedPerson.email}</span>
              {!disabled && (
                <button type="button" className={styles.clearBtn} onClick={this._onClear}>
                  ✕
                </button>
              )}
            </div>
          ) : (
            <div className={styles.inputWrapper}>
              <input
                type="text"
                className={`${styles.textInput} ${errorMessage ? styles.inputError : ''}`}
                placeholder="Search by name or email..."
                value={inputValue}
                onChange={this._onInputChange}
                disabled={disabled}
              />
              {isLoading && <span className={styles.inputSpinner}>⟳</span>}
            </div>
          )}
          {showDropdown && suggestions.length > 0 && (
            <div className={styles.suggestionsDropdown}>
              {suggestions.map((p) => (
                <div
                  key={p.id}
                  className={styles.suggestionItem}
                  onClick={() => this._onSelectPerson(p)}
                >
                  <span className={styles.personAvatarSm}>
                    {p.title.charAt(0).toUpperCase()}
                  </span>
                  <div className={styles.suggestionInfo}>
                    <span className={styles.suggestionName}>{p.title}</span>
                    <span className={styles.suggestionEmail}>{p.email}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
          {showDropdown && suggestions.length === 0 && !isLoading && (
            <div className={styles.suggestionsDropdown}>
              <div className={styles.noResults}>No users found</div>
            </div>
          )}
        </div>
        {errorMessage && <span className={styles.errorText}>{errorMessage}</span>}
      </div>
    );
  }
}
