export const login = () => {
  localStorage.setItem("isLogin", "true");
};

export const logout = () => {
  localStorage.removeItem("isLogin");
};

export const isLoggedIn = () => {
  return localStorage.getItem("isLogin") === "true";
};
export const getAuthToken = () => {
  return localStorage.getItem("authToken");
}