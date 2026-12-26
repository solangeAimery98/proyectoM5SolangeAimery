import { useEffect, useState } from "react";

/* Avisa si la página ya se desplazó hacia abajo. La Navbar lo usa para achicarse. */

const SCROLL_LIMIT = 60; // píxeles

export const useScrolled = () => {
    const [isScrolled, setIsScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > SCROLL_LIMIT);

        handleScroll(); // la página puede abrirse ya desplazada
        window.addEventListener("scroll", handleScroll, { passive: true });

        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    return isScrolled;
};
