import { useState, type SubmitEvent } from "react";
import { Link } from "react-router";

import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { FormField } from "../components/ui/FormField";
import { PageHeader } from "../components/ui/PageHeader";
import { validateLogin } from "../utils/validators";

import "../styles/AuthForm.css";
import "../styles/Page.css";

/* Inicio de sesión: la ruta es /login */

export const LoginPage = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [hasSubmitted, setHasSubmitted] = useState(false);

    // Los errores se calculan en cada render, pero recién se muestran después del primer envío
    const errors = validateLogin({ email, password });
    const visibleErrors = hasSubmitted ? errors : {};
    const isValid = Object.keys(errors).length === 0;

    const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault(); // evita que el navegador recargue la página
        setHasSubmitted(true);

        // Pendiente: si isValid, llamar a loginWithEmail
    };

    return (
        <section className="page">
            <Card className="auth-form">
                <PageHeader
                    title="Iniciar sesión"
                    subtitle="Entrá para ver tus órdenes y tu carrito."
                    align="center"
                />

                {/* noValidate: apaga los mensajes del navegador para mostrar los nuestros */}
                <form
                    className="auth-form__fields"
                    onSubmit={handleSubmit}
                    noValidate
                >
                    <FormField
                        id="email"
                        label="Email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        error={visibleErrors.email}
                    />

                    <FormField
                        id="password"
                        label="Contraseña"
                        type="password"
                        autoComplete="current-password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        error={visibleErrors.password}
                    />

                    {/* Provisional: se quita al conectar Firebase */}
                    {hasSubmitted && isValid && (
                        <p className="auth-form__notice" role="status">
                            Los datos son válidos. El inicio de sesión todavía no
                            está conectado.
                        </p>
                    )}

                    <Button type="submit" fullWidth>
                        Iniciar sesión
                    </Button>
                </form>

                <p className="auth-form__divider">o</p>

                {/* Pendiente: se habilita al conectar loginWithGoogle */}
                <Button variant="secondary" fullWidth disabled>
                    Continuar con Google
                </Button>

                <p className="auth-form__footer">
                    ¿No tenés cuenta?{" "}
                    <Link to="/register" className="auth-form__link">
                        Creá una
                    </Link>
                </p>
            </Card>
        </section>
    );
};
