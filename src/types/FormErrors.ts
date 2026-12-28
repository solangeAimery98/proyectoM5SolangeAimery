// Un mensaje opcional por campo: si no hay mensaje, el campo es válido
export type FormErrors<Values> = Partial<Record<keyof Values, string>>;
