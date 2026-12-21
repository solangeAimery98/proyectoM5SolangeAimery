import { PageHeader } from "../components/ui/PageHeader";

import "../styles/Page.css";

/* Inicio de sesión: la ruta es /login */

export const LoginPage = () => {
    return (
        <section className="page">
            <PageHeader title="Iniciar sesión" />

            <p className="page__text">
                En la Fase 2 vamos a agregar el login con email y con Google.
            </p>
        </section>
    );
};
