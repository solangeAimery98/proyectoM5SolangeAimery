/* Íconos de la tienda: todos comparten tamaño y trazo, cambia solo el dibujo.
   Son decorativos: el nombre accesible va en el botón que los contiene. */

const ICONS = {
    menu: "M4 6h16M4 12h16M4 18h16",
    close: "M18 6 6 18M6 6l12 12",
    search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM20 20l-4-4",
    user: "M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM4 21a8 8 0 0 1 16 0Z",
    bag: "M4 8h16v13H4ZM8 11V7a4 4 0 0 1 8 0v4",
    arrowLeft: "M20 12H4M10 6l-6 6 6 6",
    arrowRight: "M4 12h16M14 6l6 6-6 6",
    sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4",
    moon: "M21 12.5A9 9 0 1 1 11.5 3a7 7 0 0 0 9.5 9.5Z",
};

interface IconProps {
    name: keyof typeof ICONS;
}

export const Icon = ({ name }: IconProps) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
    >
        <path d={ICONS[name]} />
    </svg>
);
