import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';

const ContentContext = createContext(null);

export const ContentProvider = ({ children }) => {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshContent = useCallback(async () => {
    try {
      const res = await api.getHome();
      if (res && res.data) {
        setContent(res.data);
      }
    } catch {
      // keep existing or fallback
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    api
      .getHome()
      .then((res) => {
        if (active && res && res.data) {
          setContent(res.data);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <ContentContext.Provider value={{ content, loading, refreshContent }}>
      {children}
    </ContentContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useContent = () => {
  return useContext(ContentContext) || { content: null, loading: false, refreshContent: () => {} };
};
