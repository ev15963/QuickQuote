import { PlusIcon } from './Icons';
import styles from './Header.module.css';

interface HeaderProps {
  title: string;
  subtitle: string;
  onNewEstimate: () => void;
}

export function Header({ title, subtitle, onNewEstimate }: HeaderProps) {
  return (
    <header className={styles.header}>
      <div>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.subtitle}>{subtitle}</p>
      </div>
      <button type="button" className="button buttonPrimary" onClick={onNewEstimate}>
        <PlusIcon size={18} />
        New Estimate
      </button>
    </header>
  );
}
