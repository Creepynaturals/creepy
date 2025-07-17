import AppRoutes from "../../frontend/src/routes";
import ScrollToTop from "../../frontend/src/users/Global/Scroll";
import '../../frontend/src/assets/scss/global.scss'
import { HelmetProvider } from 'react-helmet-async';
import ErrorBoundary from "./ErrorBoundary";

const gtmId = 'GTM-5KGJ5QQH';



function App() {
  return (
    <>
      <ErrorBoundary>
        <HelmetProvider>
          <AppRoutes />
          <ScrollToTop />
        </HelmetProvider>
      </ErrorBoundary>
    </>
  );
}

export default App;
