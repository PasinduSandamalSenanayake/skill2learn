import { createContext, useContext } from 'react';

/** Shares the CV with every field: { cv, update(path, value), replaceCv(cv, message), say(message) } */
export const CvContext = createContext(null);
export const useCv = () => useContext(CvContext);
