import { CalculatorIcon, HistoryIcon, SettingsIcon } from './Icons';
import { currentUser } from '../data/sampleEstimate';
import type { ViewId } from '../types';
import styles from './Sidebar.module.css';

const NAV_ITEMS: { id: ViewId; label: string; Icon: typeof CalculatorIcon }[] = [
  { id: 'quick-quote', label: 'Quick Quote', Icon: CalculatorIcon },
  { id: 'history', label: 'Estimate History', Icon: HistoryIcon },
  { id: 'settings', label: 'Settings', Icon: SettingsIcon },
];

interface SidebarProps {
  activeItem: ViewId;
  onNavigate: (view: ViewId) => void;
}

export function Sidebar({ activeItem, onNavigate }: SidebarProps) {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        <span className={styles.logo} aria-hidden="true">
          Q
        </span>
        <span className={styles.brandText}>
          <span className={styles.brandName}>QuickQuote</span>
          <span className={styles.brandTagline}>Simple estimates for freelancers</span>
        </span>
      </div>

      <nav className={styles.nav} aria-label="Main">
        <ul className={styles.navList}>
          {NAV_ITEMS.map(({ id, label, Icon }) => {
            const isActive = id === activeItem;

            return (
              <li key={id}>
                <button
                  type="button"
                  className={isActive ? `${styles.navLink} ${styles.navLinkActive}` : styles.navLink}
                  onClick={() => onNavigate(id)}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <Icon />
                  {label}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className={styles.profile}>
        <span className={styles.avatar} aria-hidden="true">
          {currentUser.name.charAt(0)}
        </span>
        <span className={styles.profileText}>
          <span className={styles.profileName}>{currentUser.name}</span>
          <span className={styles.profileRole}>{currentUser.role}</span>
        </span>
      </div>
    </aside>
  );
}
