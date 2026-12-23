import api from './api';
import {supabase} from './supabase';

const normalize = email => email.trim().toLowerCase();
const confirmUrl = () => window.location.origin + '/login';

export function authMessage(error) {
  switch (error.code) {
    case 'invalid_credentials':
      return 'Check your email and password. If you already registered, use Forgot password to reset it.';
    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit':
      return 'Too many attempts. Wait a few minutes before trying again.';
    case 'user_already_exists':
      return 'An account already exists. Sign in or reset your password.';
    case 'email_address_not_authorized':
      return 'Email delivery is restricted. Ask the ParkingSpot administrator to configure outbound email.';
    default:
      return null;
  }
}

async function finish({data,error}) {
  if (error) throw error;
  if (!data.session) throw new Error('Sign-in did not create a session. Please try again.');
  try {
    const result = await authService.getMe();
    if (!['owner','commuter','admin'].includes(result.data?.user?.role)) {
      throw new Error('Your profile is unavailable. Please contact support.');
    }
    return result;
  } catch (err) {
    await authService.logout();
    throw err;
  }
}

const authService = {
  async register({email,password,...data}) {
    const response = await supabase.auth.signUp({
      email:normalize(email), password, options:{data,emailRedirectTo:confirmUrl()}
    });
    if (!response.error && !response.data.session) return {pending:true,email:normalize(email)};
    return finish(response);
  },
  async resend(email) {
    const {error} = await supabase.auth.resend({
      type:'signup',email:normalize(email),options:{emailRedirectTo:confirmUrl()}
    });
    if (error) throw error;
  },
  async login(email,password) {
    return finish(await supabase.auth.signInWithPassword({email:normalize(email),password}));
  },
  async getMe(){return (await api.get('/auth/me')).data},
  async logout(){await supabase.auth.signOut({scope:'local'})},
};
export default authService;
