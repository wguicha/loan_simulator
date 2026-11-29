import type { ReactNode } from 'react';
import '../../styles/globals.css';

export default function HomeLayout({ children }: { children: ReactNode }) {
    return (
        <html lang="en">
            <body>{children}</body>
        </html>
    );
}
