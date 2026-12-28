import { useEffect } from "react";
import { useLocation } from "react-router";

import { CategoryCarousel } from "../../components/home/CategoryCarousel";
import { Faq } from "../../components/home/Faq";
import { FeaturedProducts } from "../../components/home/FeaturedProducts";
import { ProductList } from "../../components/products/ProductList";

import "../../styles/home/HomePage.css";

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
