import { createBrowserRouter, Navigate } from "react-router-dom";
import Root from "../layout/RootLayout";
import Start from "../pages/Start";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Root />,
    children: [
      { index: true, element: <Start /> },
      // Old pages (/research, /about, /blogs, …) now live on the home page.
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
]);
