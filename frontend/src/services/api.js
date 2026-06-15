import axios from 'axios';

const API = axios.create({ baseURL: process.env.REACT_APP_API_URL || 'http://localhost:3000/api' });

export const getDashboard = () => API.get('/dashboard');
export const getLots = (pays) => pays ? API.get(`/lots/${pays}`) : API.get('/lots');
export const getMesuresLot = (pays, lotId) => API.get(`/mesures/${pays}/lot/${lotId}`);
export const getAlertes = () => API.get('/alertes');
export const getHealth = () => API.get('/health');
