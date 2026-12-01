import { BrowserRouter } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider } from './hooks/useAuth';
import { ContentProvider } from './context/ContentContext';
import AppRoutes from './routes/AppRoutes';

function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <ContentProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </ContentProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
