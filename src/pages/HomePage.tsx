import { useEffect } from "react";
import { useLocation } from "react-router";

import { ProductList } from "../components/ProductList";

/* Página principal: muestra el catálogo de productos */

export const HomePage = () => {
    const { hash, key } = useLocation();

    // La Navbar enlaza a /#productos: React Router cambia la URL, pero no desplaza la página.
    // key cambia en cada clic, así también funciona si ya estábamos en /#productos
    useEffect(() => {
        if (hash === "#productos") {
            document.getElementById("productos")?.scrollIntoView();
        }
    }, [hash, key]);

    return <ProductList />;
};
