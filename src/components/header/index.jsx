import NavMenu from './navMenu';
import Logo from './logo';
import styles from './header.module.css';

export default function HeaderComp({ ref }) {
    return (
        <header className={styles.header}>
            <div className={`img__wrap ${styles.logo__wrap}`}>
                <Logo />
            </div>
            <div className={`${styles.menu__button} ${styles.menu__wrap}`}>
                <NavMenu />
                <div className={styles.burger}>
                    <div ref={ref} className={styles.bounds} />
                </div>
            </div>
        </header>
    );
}
