import { useEffect, useState } from "react";

const DELAY = 300; // milisegundos

// Devuelve el texto recién cuando la persona deja de escribir
export function useDebounce(value: string) {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedValue(value), DELAY);

        // Con cada tecla se cancela el temporizador anterior
        return () => clearTimeout(timer);
    }, [value]);

    return debouncedValue;
}
