import { NavLink, useNavigate } from "react-router-dom";
import { removeToken } from "../utils/token";
import { useContext } from "react";

import Logo from "./Logo";
import "./styles/NavBar.css";
import AppContext from "../contexts/ApiContext";

// Especificar setIsLoggedIn como una propiedad. ¡No olvides pasar
// setIsLoggedIn como una propiedad del componente App!
function NavBar() {
  const navigate = useNavigate();
  const { setIsLoggedIn } = useContext(AppContext); // Desestructura setIsLoggedIn del contexto
  
  // La función signOut elimina el token del almacenamiento local, 
  // los envía de vuelta a la página de inicio de sesión, y establece isLoggedIn como falso.
  function signOut() {
    removeToken();
    navigate("/login");
    setIsLoggedIn(false);
  }

  return (
    <div className="navbar">
      <div className="navbar__logo">
        <Logo />
      </div>
      <ul className="navbar__nav">
        <li>
          <NavLink to="/ducks" className="navbar__link">
            Patos
          </NavLink>
        </li>
        <li>
          <NavLink to="/my-profile" className="navbar__link">
            Mi perfil
          </NavLink>
        </li>
        <li>
          <button className="navbar__link navbar__button" onClick={signOut}>
            Cerrar sesión
          </button>
        </li>
      </ul>
    </div>
  );
}

export default NavBar;
