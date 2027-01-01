import { createContext, useContext, useEffect, useState } from 'react';
import { authApi, zoneApi } from '../api/client';
import { useAuth } from './AuthContext';

const LocationContext = createContext(null);

export function LocationProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [pincode, setPincode] = useState(() => localStorage.getItem('fc_pincode') || '560001');
  const [zone, setZone] = useState(null);
  const [zonesList, setZonesList] = useState([]);
  const [locationModalOpen, setLocationModalOpen] = useState(false);

  useEffect(() => {
    zoneApi.listZones().then(setZonesList).catch(() => {});
  }, []);

  useEffect(() => {
    zoneApi
      .checkPincode(pincode)
      .then((res) => setZone(res))
      .catch(() => {});
  }, [pincode]);

  const selectPincode = async (nextPin) => {
    const clean = nextPin.trim();
    const res = await zoneApi.checkPincode(clean);
    setZone(res);
    if (res.serviceable) {
      setPincode(res.pincode);
      localStorage.setItem('fc_pincode', res.pincode);
      if (isAuthenticated) {
        authApi.updatePincode(res.pincode).catch(() => {});
      }
    }
    return res;
  };

  return (
    <LocationContext.Provider
      value={{
        pincode,
        zone,
        zonesList,
        locationModalOpen,
        setLocationModalOpen,
        selectPincode
      }}
    >
      {children}
    </LocationContext.Provider>
  );
}

export const useLocationZone = () => useContext(LocationContext);
