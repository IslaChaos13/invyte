import { createContext } from "react";

const UserContext = createContext({
  loggedIn: null, 
  setLoggedIn: () => {},
  logout: () => {},
});

export default UserContext;