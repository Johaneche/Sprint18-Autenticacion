import { useState, useEffect } from "react"; //Guardar un valor booleano para indicar si esta logeado 
import { Routes, Route, Navigate, useNavigate, useLocation } from "react-router-dom";

import Ducks from "./Ducks";
import Login from "./Login";
import MyProfile from "./MyProfile";
import Register from "./Register";
import ProtectedRoute from "./ProtectedRoute";

import * as auth from "../utils/auth";
import * as api from "../utils/api";

import { setToken, getToken } from "../utils/token.js";
import "./styles/App.css";
import AppContext from "../contexts/ApiContext.js";

function App() {
  const [userData, setUserData] = useState({ username: "", email: "" });
  const [ isLoggedIn, setIsLoggedIn ] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const handleRegistration = ({ 
    username, 
    email, 
    password, 
    confirmPassword,
   }) => {
    if(password === confirmPassword){
      auth
      .register(username, password, email)
      .then(() => {
          // TODO: maneja el registro exitoso
          console.log("El proceso de registro ha sido exitoso");
          navigate("/login");
        })
        .catch(console.error);
    }
  };

  // handleLogin acepta un parámetro: un objeto con dos propiedades.
  const handleLogin = ({ username, password }) => {
    // si el nombre de usuario o la contraseña están vacíos, no se envía la solicitud.
    if (!username || !password) {
      return;
    }    
   
    auth
      .authorize(username, password)
        .then((data) => {
          console.log(data);  
          // Verifica que se incluyó un jwt antes de iniciar la sesión del usuario.
          if (data.jwt) {
            setToken(data.jwt);   // Guarda el token en el almacenamiento local
            setUserData(data.user);  // guardar los datos de usuario en el estado
            setIsLoggedIn(true);     // inicia la sesión del usuario
            const redirectPath = location.state?.from?.pathname || "/ducks";
            navigate(redirectPath);
            // navigate("/ducks");      // enviarlo a /ducks
          }
        })
        .catch((err) => console.log(err));
  };

  
useEffect(() => {
  const jwt = getToken();
    
  if (!jwt) {
    return;
  }
  
  api
    .getUserInfo(jwt)
    .then(({ username, email }) => {
      // si la respuesta es exitosa, inicia la sesión del usuario, guarda sus
      // datos en el estado y lo dirige a /ducks.
      setIsLoggedIn(true);
      setUserData({ username, email });
    })
    .catch(console.error);
}, []); //array vacio para que se cargue por primera vez

  return (
    <AppContext.Provider value={{ isLoggedIn, setIsLoggedIn }}>
      <Routes>
        <Route path="/ducks" element={
          <ProtectedRoute>
            <Ducks />
          </ProtectedRoute>
          }
        />
        <Route path="/my-profile" element={
            <ProtectedRoute>
              <MyProfile userData={userData} />
            </ProtectedRoute>  
          } 
        />
        <Route
          path="/login"
          element={
            <ProtectedRoute isLoggedIn={isLoggedIn} anonymous>
              <div className="loginContainer">
                <Login handleLogin={handleLogin}/>
              </div>
            </ProtectedRoute>
          }
        />
        <Route
          path="/register"
          element={
            <ProtectedRoute isLoggedIn={isLoggedIn} anonymous>
              <div className="registerContainer">
                <Register handleRegistration={handleRegistration}/>
              </div>
            </ProtectedRoute>
          }
        />

        <Route 
        path="*"
        element={
          isLoggedIn ? (
            <Navigate to="/ducks" replace/>  //Caso verdadero: 
          ) : (
            <Navigate to="/login" replace/>  //Caso falso: 
          )
        }
        />
              
      </Routes>

    </AppContext.Provider>
    
  );
}

export default App;
