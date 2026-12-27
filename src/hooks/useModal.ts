import { useLayoutEffect, useRef } from "react";

/* Abre un <dialog> al dibujarlo y lo cierra al sacarlo de la pantalla.
   Devuelve la ref para conectarlo. Lo usan MiniCart y ConfirmDialog. */
export function useModal() {
    const dialogRef = useRef<HTMLDialogElement>(null); // acceso directo a la etiqueta

    // useLayoutEffect: su limpieza corre antes de que React saque el <dialog>.
    // Así el navegador puede devolver el foco al botón que lo abrió
    useLayoutEffect(() => {
        const dialog = dialogRef.current;

        dialog?.showModal();

        return () => dialog?.close();
    }, []); // solo al aparecer

    return dialogRef;
}
