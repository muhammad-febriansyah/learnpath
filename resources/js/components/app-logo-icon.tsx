import type { SVGAttributes } from 'react';

export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    return (
        <svg {...props} viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
            <path d="M14 10V54H23V10H14Z" />
            <path d="M30 10H40C47.1797 10 53 15.8203 53 23C53 30.1797 47.1797 36 40 36H30V10ZM39.4 27C41.6091 27 43.4 25.2091 43.4 23C43.4 20.7909 41.6091 19 39.4 19H30V27H39.4Z" />
            <path
                d="M17 48C23.4 36.5 31.2 28.5 43.5 22.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
            />
            <path
                d="M39 19L45 20.2L46.2 26.2"
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}
