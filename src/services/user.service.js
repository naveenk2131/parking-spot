import {supabase} from './supabase';
import api from './api';

const userService = {
  getProfile: async () => {
    const response = await api.get('/users/profile');
    return response.data;
  },

  updateProfile: async (data) => {
    const response = await api.put('/users/profile', data);
    return response.data;
  },

  changePassword: async (currentPassword, newPassword) => {
    const {data:{user}}=await supabase.auth.getUser();
    const check=await supabase.auth.signInWithPassword({email:user.email,password:currentPassword});
    if(check.error) throw check.error;
    const {error}=await supabase.auth.updateUser({password:newPassword});
    if(error) throw error;
    return {success:true,message:'Password updated'};
  },

  // Admin only
  getAllUsers: async (params = {}) => {
    const response = await api.get('/users', { params });
    return response.data;
  },

  updateUserStatus: async (userId, isActive) => {
    const response = await api.put(`/users/${userId}/status`, { isActive });
    return response.data;
  },
};

export default userService;
