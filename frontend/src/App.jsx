import AppRoutes from "../../frontend/src/routes";
import ScrollToTop from "../../frontend/src/users/Global/Scroll";
import '../../frontend/src/assets/scss/global.scss'

const gtmId = 'GTM-5KGJ5QQH';



function App() {
  return (
    <>
      <AppRoutes /> {/* This will now correctly handle all routes */}
      <ScrollToTop />
    </>
  );
}

export default App;
