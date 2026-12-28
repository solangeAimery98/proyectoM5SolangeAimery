import "../../styles/admin/BarList.css";

/* Gráfico de barras horizontales. La barra más larga es la del valor más alto
   y las demás se miden contra esa. */

export interface BarListItem {
    id: string;
    label: string;
    value: number;
}

interface BarListProps {
    items: BarListItem[];
}

export const BarList = ({ items }: BarListProps) => {
    // El 1 evita dividir por 0 cuando todos los valores son 0
    const maxValue = Math.max(...items.map((item) => item.value), 1);

    return (
        <ul className="bar-list">
            {items.map(({ id, label, value }) => (
                <li key={id} className="bar-list__item">
                    <span>{label}</span>
                    <span className="bar-list__value">{value}</span>

                    {/* Decorativa: el número ya está escrito al lado */}
                    <div className="bar-list__track" aria-hidden="true">
                        {/* style: el ancho sale de los datos, no puede estar en el CSS */}
                        <div
                            className="bar-list__bar"
                            style={{ width: `${(value / maxValue) * 100}%` }}
                        />
                    </div>
                </li>
            ))}
        </ul>
    );
};
