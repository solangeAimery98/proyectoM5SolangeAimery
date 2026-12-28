import { useState, type SubmitEvent } from "react";
import { Link, useLocation } from "react-router";

import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { FormField } from "../../components/ui/FormField";
import { PageHeader } from "../../components/ui/PageHeader";
import { useAuth } from "../../hooks/useAuth";
import { useAuthSubmit } from "../../hooks/useAuthSubmit";
import { validateRegister } from "../../utils/validators/auth";

import "../../styles/auth/AuthForm.css";
import "../../styles/base/Page.css";

/* Registro de usuario: la ruta es /register */

export const RegisterPage = () => {
    const { register, loginWithGoogle } = useAuth();
    const { submit, pendingMethod, errorMessage } = useAuthSubmit();
    const location = useLocation();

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

        if (!isValid) return;

        submit("email", () =>
            register({ name: name.trim(), email: email.trim(), password }),
        );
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

                    {errorMessage && (
                        <p className="auth-form__error" role="alert">
                            {errorMessage}
                        </p>
                    )}

                    <Button
                        type="submit"
                        fullWidth
                        isLoading={pendingMethod === "email"}
                        disabled={pendingMethod !== null}
                    >
                        Crear cuenta
                    </Button>
                </form>

                <p className="auth-form__divider">o</p>

                <Button
                    variant="secondary"
                    fullWidth
                    isLoading={pendingMethod === "google"}
                    disabled={pendingMethod !== null}
                    onClick={() => submit("google", loginWithGoogle)}
                >
                    Continuar con Google
                </Button>

                <p className="auth-form__footer">
                    ¿Ya tenés cuenta?{" "}
                    {/* state: conserva la página que quería ver */}
                    <Link
                        to="/login"
                        state={location.state}
                        className="auth-form__link"
                    >
                        Iniciá sesión
                    </Link>
                </p>
            </Card>
        </section>
    );
};
