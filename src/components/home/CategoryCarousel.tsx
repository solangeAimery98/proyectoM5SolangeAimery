import { useRef } from "react";

import { CATEGORIES, CATEGORY_IDS, type CategoryId } from "../../config/categories";
import { CategoryLink } from "../navigation/CategoryLink";
import { Icon } from "../ui/Icon";

import "../../styles/home/CategoryCarousel.css";

/* Carrusel de la portada: una foto grande por categoría.
   Es una fila con scroll horizontal: el CSS (scroll-snap) frena justo en cada foto.
   No se mueve solo, para dar tiempo a leer. */

interface Slide {
    text: string;
    image: string; // archivo de la carpeta public
}

// Record: obliga a que todas las categorías tengan su texto y su foto
const SLIDES: Record<CategoryId, Slide> = {
    iluminacion: {
        text: "Luz cálida para cada rincón",
        image: "/categorias/iluminacion.webp",
    },
    mesas: {
        text: "Para comer, trabajar o apoyar el café",
        image: "/categorias/mesas.webp",
    },
    estanterias: {
        text: "Un lugar para tus libros y tus plantas",
        image: "/categorias/estanterias.webp",
    },
    decoracion: {
        text: "Cuadros, alfombras y objetos con carácter",
        image: "/categorias/decoracion.webp",
    },
};

export const CategoryCarousel = () => {
    const trackRef = useRef<HTMLUListElement>(null);

    // direction: 1 avanza y -1 retrocede. En las puntas, da la vuelta
    const move = (direction: 1 | -1) => {
        const track = trackRef.current;
        if (!track) return;

        const { scrollLeft, clientWidth, scrollWidth } = track;
        const isAtStart = scrollLeft <= 0;
        const isAtEnd = scrollLeft + clientWidth >= scrollWidth - 1;

        if (direction === 1 && isAtEnd) track.scrollTo({ left: 0 });
        else if (direction === -1 && isAtStart) track.scrollTo({ left: scrollWidth });
        else track.scrollBy({ left: direction * clientWidth });
    };

    return (
        <section className="carousel" aria-label="Categorías">
            <ul ref={trackRef} className="carousel__track">
                {CATEGORY_IDS.map((id, index) => (
                    <li key={id} className="carousel__slide">
                        <img
                            src={SLIDES[id].image}
                            alt="" // decorativa: el título está encima
                            className="carousel__image"
                            // lazy: las que no se ven se descargan recién al acercarse
                            loading={index === 0 ? "eager" : "lazy"}
                        />

                        <div className="carousel__content">
                            <h2 className="carousel__title">{CATEGORIES[id]}</h2>
                            <p className="carousel__text">{SLIDES[id].text}</p>

                            <CategoryLink category={id} className="carousel__link">
                                Ver {CATEGORIES[id].toLowerCase()}
                            </CategoryLink>
                        </div>
                    </li>
                ))}
            </ul>

            <div className="carousel__controls">
                <button
                    type="button"
                    className="carousel__button"
                    onClick={() => move(-1)}
                    aria-label="Categoría anterior"
                >
                    <Icon name="arrowLeft" />
                </button>

                <button
                    type="button"
                    className="carousel__button"
                    onClick={() => move(1)}
                    aria-label="Categoría siguiente"
                >
                    <Icon name="arrowRight" />
                </button>
            </div>
        </section>
    );
};
