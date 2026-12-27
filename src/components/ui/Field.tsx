import type { ReactNode } from "react";

import "../../styles/ui/FormField.css";

/* Caja de un campo de formulario: etiqueta arriba y mensaje de error abajo.
   El control (input, textarea o select) llega por children. */

interface FieldProps {
    id: string; // el mismo id del control: une la etiqueta con él
    label: string;
    error?: string;
    children: ReactNode;
}

export const Field = ({ id, label, error, children }: FieldProps) => {
    return (
        <div className="form-field">
            <label htmlFor={id} className="form-field__label">
                {label}
            </label>

            {children}

            {error && (
                // El control apunta a este id con aria-describedby
                <p id={`${id}-error`} className="form-field__error" role="alert">
                    {error}
                </p>
            )}
        </div>
    );
};
