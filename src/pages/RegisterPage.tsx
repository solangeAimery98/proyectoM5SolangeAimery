import { PageHeader } from "../components/ui/PageHeader";

import "../styles/Page.css";

/* Registro de usuario: la ruta es /register */

export const RegisterPage = () => {
    return (
        <section className="page">
            <PageHeader title="Crear cuenta" />

            <p className="page__text">
                En la Fase 2 vamos a agregar el registro de usuarios.
            </p>
        </section>
    );
};
