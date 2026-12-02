import { useEffect } from "react"
import { Navbar } from "./components/Navbar"
import { ProductList } from "./components/ProductList"
import { getProducts } from "./services/products.service"

function App() {


  return (

    <>
      <Navbar />
      <main>
        <ProductList />
      </main>
    </>
  )
}
export default App
