import "../../styles/admin/StatCard.css";

/* Tarjeta con un número importante y su nombre */

interface StatCardProps {
    label: string;
    value: string; // ya con su formato, por ejemplo "$150.000"
}

export const StatCard = ({ label, value }: StatCardProps) => {
    return (
        <div className="stat-card">
            <p className="stat-card__label">{label}</p>
            <p className="stat-card__value">{value}</p>
        </div>
    );
};
