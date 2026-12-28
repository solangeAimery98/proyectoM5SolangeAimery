import "../../styles/ui/State.css";
import "../../styles/ui/Spinner.css";

/* Indicador de carga reutilizable.
   role="status": el lector de pantalla anuncia el texto sin interrumpir. */

interface SpinnerProps {
    label?: string;
}

export const Spinner = ({ label = "Cargando..." }: SpinnerProps) => {
    return (
        <div className="state" role="status">
            {/* Círculo animado: decorativo, el lector de pantalla lo ignora */}
            <span className="spinner" aria-hidden="true" />

            <p className="state__message">{label}</p>
        </div>
    );
};
