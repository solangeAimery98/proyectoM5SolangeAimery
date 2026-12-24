import "@testing-library/jest-dom/vitest"; // suma comprobaciones como toBeInTheDocument
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

/* Se carga antes de cada archivo de tests */

// Borra lo que dibujó cada test, para que no afecte al siguiente
afterEach(cleanup);
