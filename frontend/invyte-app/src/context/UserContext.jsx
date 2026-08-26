import { createContext} from "react";

export const UserContext = createContext({
  loggedIn: false,
  user: null,
  setLoggedIn: () => {},
  setUser: () => {},
});