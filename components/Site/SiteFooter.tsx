import styles from './Site.module.css';

interface Props {
    contact: string;
    phone: string;
    disclaimer?: string;
}

export default function SiteFooter({ contact, phone, disclaimer }: Props) {
    return (
        <footer className={styles.footer}>
            {disclaimer && <p className={styles.disclaimer}>{disclaimer}</p>}
            <p>
                {contact}:{' '}
                <a href="https://github.com/wguicha" target="_blank" rel="noopener noreferrer">
                    wguicha
                </a>{' '}
                | {phone}: +351 910 068 562
            </p>
        </footer>
    );
}
