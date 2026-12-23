import { createContext } from "react";

import type { CartContextType } from "./CartContext.types";

// undefined: permite que useCart avise si falta el Provider
export const CartContext = createContext<CartContextType | undefined>(undefined);
