import {
    collection,
    getDocs,
    getFirestore,
    doc,
    getDoc,
    query,
    where,
    orderBy,
} from "firebase/firestore";

import app from "../config/firebase";
import type { Product } from "../types/Product";

const db = getFirestore(app);

// Obtener todos los productos
export const getProducts = async (): Promise<Product[]> => {
    const snapshot = await getDocs(collection(db, "products"));

    return snapshot.docs.map((doc) => {
        const data = doc.data(); //funcion de permite extraer todos los datos del document

        return {
            id: doc.id, //le agrego el id por que no esta dentro del doc.data
            ...data,
            createdAt: data.createdAt?.toDate(),
            updatedAt: data.updatedAt?.toDate(),
        } as Product;
    });
};

// Obtener un producto por ID
export const getProductById = async (id: string): Promise<Product | null> => {
    const ref = doc(db, "products", id);

    const snapshot = await getDoc(ref);

    if (!snapshot.exists()) return null; //si no existe el producto retorna null

    const data = snapshot.data();

    return {
        id: snapshot.id,
        ...data,
        createdAt: data.createdAt?.toDate(),
        updatedAt: data.updatedAt?.toDate(),
    } as Product;
};

// Obtener productos por categoría ordenados por precio
export const getProductsByCategory = async (
    categoryId: Product["categoryId"],
): Promise<Product[]> => {
    const q = query(
        collection(db, "products"), //referencia a la coleccion
        where("categoryId", "==", categoryId), //condicion
        orderBy("price", "asc"), //ordenamiento
    );

    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => { //aca uso map por que necesito transformar cada document en un Product
        const data = doc.data();

        return {
            id: doc.id,
            ...data,
            createdAt: data.createdAt?.toDate(),
            updatedAt: data.updatedAt?.toDate(),
        } as Product;
    });
};