import "../../styles/home/Faq.css";

/* Preguntas frecuentes. <details> se abre y se cierra solo: no hace falta estado.
   Las respuestas cuentan únicamente lo que la tienda hace de verdad. */

const QUESTIONS = [
    {
        question: "¿Necesito una cuenta para comprar?",
        answer: "Sí. Podés crearla con tu email o entrar con Google. Así guardamos tu carrito y tus órdenes.",
    },
    {
        question: "¿Cómo se paga?",
        answer: "Morada es un proyecto de estudio: las compras son de prueba y no se cobra nada.",
    },
    {
        question: "¿Puedo cambiar las cantidades antes de comprar?",
        answer: "Sí, desde el carrito. Podés sumar unidades mientras haya stock, o quitar productos.",
    },
    {
        question: "¿Cómo sé en qué estado está mi compra?",
        answer: "En Mis órdenes ves cada compra con su estado, que se actualiza solo.",
    },
];

export const Faq = () => {
    return (
        <section className="faq">
            <h2 className="section-title">Preguntas frecuentes</h2>

            {QUESTIONS.map(({ question, answer }) => (
                <details key={question} className="faq__item">
                    <summary className="faq__question">{question}</summary>
                    <p className="faq__answer">{answer}</p>
                </details>
            ))}
        </section>
    );
};
