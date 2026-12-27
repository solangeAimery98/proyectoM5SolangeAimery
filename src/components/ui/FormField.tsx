import type { ComponentPropsWithoutRef } from "react";

import { Field } from "./Field";

/* Campo de texto reutilizable: un Field con un input adentro. */

// Omit: el estilo del input es siempre el mismo, por eso no se acepta className
interface FormFieldProps extends Omit<ComponentPropsWithoutRef<"input">, "className"> {
    id: string; // obligatorio: une el label con el input
    label: string;
    error?: string;
}

export const FormField = ({ id, label, error, ...rest }: FormFieldProps) => {
    return (
        <Field id={id} label={label} error={error}>
            <input
                {...rest}
                id={id}
                className="form-field__input"
                // Para lectores de pantalla: el campo tiene un error y este es su mensaje
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `${id}-error` : undefined}
            />
        </Field>
    );
};
