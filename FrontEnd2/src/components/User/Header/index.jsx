import Head from "./Head"
import Search from "./Search"
import Navbar from "./Navbar"

const Header = () => {
  return (
    <header className="relative">
      <Head />
      <Search />
      <Navbar />
    </header>
  )
}

export default Header
