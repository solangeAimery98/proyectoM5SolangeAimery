import type { ReactNode } from "react";

import "../../styles/ui/States.css";

/* Estado vacío reutilizable: cuando la respuesta fue correcta pero no hay datos
   (sin productos, carrito vacío, sin órdenes). */

interface EmptyStateProps {
    title: string;
    message?: string;
    action?: ReactNode; // "slot": JSX opcional, por ejemplo un ButtonLink
}

export const EmptyState = ({ title, message, action }: EmptyStateProps) => {
    return (
        <div className="state">
            {/* Ícono de caja vacía: decorativo */}
            <span className="state__icon" aria-hidden="true">
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="32"
                    height="32"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <path d="M21 8v13H3V8" />
                    <path d="M1 3h22v5H1z" />
                    <path d="M10 12h4" />
                </svg>
            </span>

            <h2 className="state__title">{title}</h2>

            {message && <p className="state__message">{message}</p>}

            {action && <div className="state__action">{action}</div>}
        </div>
    );
};
