import type { ComponentPropsWithoutRef } from "react";

import "../../styles/ui/FormField.css";

/* Campo de formulario reutilizable: etiqueta + input + mensaje de error. */

interface FormFieldProps extends ComponentPropsWithoutRef<"input"> {
    id: string; // obligatorio: une el label con el input
    label: string;
    error?: string;
}

export const FormField = ({ id, label, error, ...rest }: FormFieldProps) => {
    const errorId = `${id}-error`;

    return (
        <div className="form-field">
            <label htmlFor={id} className="form-field__label">
                {label}
            </label>

            <input
                {...rest}
                id={id}
                className="form-field__input"
                // Para lectores de pantalla: el campo tiene un error y este es su mensaje
                aria-invalid={Boolean(error)}
                aria-describedby={error ? errorId : undefined}
            />

            {error && (
                <p id={errorId} className="form-field__error" role="alert">
                    {error}
                </p>
            )}
        </div>
    );
};
