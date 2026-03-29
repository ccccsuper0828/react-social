import axios from "axios";

export const makeRequest = axios.create({
  baseURL: "http://localhost:8800/api/",
  withCredentials: true,
});

// Add response interceptor for better error handling
makeRequest.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Handle 403 errors - token might be invalid or expired
    if (error.response && error.response.status === 403) {
      console.log("Authentication error - please login again");
      // Clear invalid user data if needed
      const user = JSON.parse(localStorage.getItem("user"));
      if (user) {
        localStorage.removeItem("user");
        window.location.reload();
      }
    }
    return Promise.reject(error);
  }
);
