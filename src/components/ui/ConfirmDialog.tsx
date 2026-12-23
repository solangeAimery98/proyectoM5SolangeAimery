import { useEffect, useRef } from "react";

import { Button } from "./Button";

import "../../styles/ui/ConfirmDialog.css";

/* Ventana que pide confirmación antes de una acción que no se puede deshacer.
   <dialog> ya resuelve Escape, el foco del teclado y tapar la página de atrás.
   Se abre al dibujarla: quien la usa decide cuándo mostrarla. */

interface ConfirmDialogProps {
    title: string;
    message: string;
    confirmLabel: string;
    isLoading?: boolean;
    error?: string;
    onConfirm: () => void;
    onCancel: () => void;
}

export const ConfirmDialog = ({
    title,
    message,
    confirmLabel,
    isLoading = false,
    error,
    onConfirm,
    onCancel,
}: ConfirmDialogProps) => {
    const dialogRef = useRef<HTMLDialogElement>(null); // acceso directo a la etiqueta

    useEffect(() => {
        const dialog = dialogRef.current;

        dialog?.showModal();

        return () => dialog?.close();
    }, []); // solo al aparecer

    return (
        <dialog
            ref={dialogRef}
            className="confirm-dialog"
            aria-labelledby="confirm-dialog-title"
            // Tecla Escape: avisamos a la página, salvo que ya se esté procesando
            onCancel={(event) => {
                event.preventDefault();
                if (!isLoading) onCancel();
            }}
        >
            <h2 id="confirm-dialog-title" className="confirm-dialog__title">
                {title}
            </h2>

            <p className="confirm-dialog__message">{message}</p>

            {error && (
                <p className="confirm-dialog__error" role="alert">
                    {error}
                </p>
            )}

            <div className="confirm-dialog__actions">
                <Button variant="secondary" onClick={onCancel} disabled={isLoading}>
                    Cancelar
                </Button>

                <Button variant="danger" onClick={onConfirm} isLoading={isLoading}>
                    {confirmLabel}
                </Button>
            </div>
        </dialog>
    );
};
