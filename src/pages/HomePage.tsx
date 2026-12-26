import { useEffect } from "react";
import { useLocation } from "react-router";

import { CategoryCarousel } from "../components/CategoryCarousel";
import { Faq } from "../components/Faq";
import { FeaturedProducts } from "../components/FeaturedProducts";
import { ProductList } from "../components/ProductList";

import "../styles/HomePage.css";

/* Portada: presentación, categorías, favoritos, catálogo completo y preguntas */

export const HomePage = () => {
    const { hash, key } = useLocation();

    // La Navbar enlaza a /#productos: React Router cambia la URL, pero no desplaza la página.
    // key cambia en cada clic, así también funciona si ya estábamos en /#productos
    useEffect(() => {
        if (hash === "#productos") {
            // instant: con animación, lo que carga en el medio lo haría frenar en otro lugar
            document
                .getElementById("productos")
                ?.scrollIntoView({ behavior: "instant" });
        }
    }, [hash, key]);

    return (
        <>
            <section className="hero">
                <div className="arches" />

                <div className="hero__content">
                    <h1 className="hero__title">home & cool stuff</h1>
                    <p className="hero__text">
                        Mesas, estanterías, iluminación y decoración.
                    </p>
                </div>
            </section>

            <CategoryCarousel />
            <FeaturedProducts />
            <ProductList />
            <Faq />
        </>
    );
};
