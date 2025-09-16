import { create } from 'zustand'
import api from '../api/client'
import axios from 'axios';

export const verifyEmail = async (email, otp) => {
  const res = await axios.post('http://localhost:5000/api/auth/verifyemail', {
    email,
    otp,
  });
  return res.data;
};
const useAuth = create((set) => ({
  token: localStorage.getItem('token') || null,
  user: JSON.parse(localStorage.getItem('user') || 'null'),

  login: async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    set({ token: data.token, user: data.user });
  },

  register: async (name, email, password) => {
    await api.post('/auth/register', { name, email, password });
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    set({ token: null, user: null });
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    set({ token: null, user: null });
  },
}));

export default useAuth;


