import type { Theme } from "../../types/Theme";

export interface ThemeContextType {
    theme: Theme;
    toggleTheme: () => void;
}
