import { useState, type SubmitEvent } from "react";
import { Link } from "react-router";

import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { FormField } from "../components/ui/FormField";
import { PageHeader } from "../components/ui/PageHeader";
import { validateRegister } from "../utils/validators";

import "../styles/AuthForm.css";
import "../styles/Page.css";

/* Registro de usuario: la ruta es /register */

export const RegisterPage = () => {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [hasSubmitted, setHasSubmitted] = useState(false);

    // Los errores se calculan en cada render, pero recién se muestran después del primer envío
    const errors = validateRegister({ name, email, password, confirmPassword });
    const visibleErrors = hasSubmitted ? errors : {};
    const isValid = Object.keys(errors).length === 0;

    const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault(); // evita que el navegador recargue la página
        setHasSubmitted(true);

        // Pendiente: si isValid, llamar a registerWithEmail
    };

    return (
        <section className="page">
            <Card className="auth-form">
                <PageHeader
                    title="Crear cuenta"
                    subtitle="Registrate para comprar y seguir tus órdenes."
                    align="center"
                />

                {/* noValidate: apaga los mensajes del navegador para mostrar los nuestros */}
                <form
                    className="auth-form__fields"
                    onSubmit={handleSubmit}
                    noValidate
                >
                    <FormField
                        id="name"
                        label="Nombre"
                        type="text"
                        autoComplete="name"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        error={visibleErrors.name}
                    />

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
                        autoComplete="new-password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        error={visibleErrors.password}
                    />

                    <FormField
                        id="confirm-password"
                        label="Repetir contraseña"
                        type="password"
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(event) => setConfirmPassword(event.target.value)}
                        error={visibleErrors.confirmPassword}
                    />

                    {/* Provisional: se quita al conectar Firebase */}
                    {hasSubmitted && isValid && (
                        <p className="auth-form__notice" role="status">
                            Los datos son válidos. El registro todavía no está
                            conectado.
                        </p>
                    )}

                    <Button type="submit" fullWidth>
                        Crear cuenta
                    </Button>
                </form>

                <p className="auth-form__divider">o</p>

                {/* Pendiente: se habilita al conectar loginWithGoogle */}
                <Button variant="secondary" fullWidth disabled>
                    Continuar con Google
                </Button>

                <p className="auth-form__footer">
                    ¿Ya tenés cuenta?{" "}
                    <Link to="/login" className="auth-form__link">
                        Iniciá sesión
                    </Link>
                </p>
            </Card>
        </section>
    );
};
