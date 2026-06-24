import { supabase } from './supabase';

export const registerUser = async (name, email, password, role = 'citizen') => {
  try {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;
    
    const user = data.user;
    if (!user) {
      return { success: false, error: 'Registration failed. Please check your details.' };
    }

    // If session is null, email confirmation might be required
    if (!data.session) {
      console.log('User signed up, but email confirmation is required.');
    }

    // Insert into profiles table
    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .insert([
        {
          id: user.id,
          name,
          email,
          role
        }
      ])
      .select()
      .single();

    if (profileError) {
      console.error('Profile creation error:', profileError);
      return { success: false, error: profileError.message };
    }

    return { success: true, user, profile: profileData };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const loginUser = async (email, password) => {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;

    const user = data.user;
    
    // Fetch profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (profileError) {
      console.error('Profile fetch error:', profileError);
    }

    return { success: true, user, profile };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const logoutUser = async () => {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const getCurrentUser = async () => {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
};

export const getCurrentProfile = async () => {
  const user = await getCurrentUser();
  if (!user) return null;

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (error) {
    console.error('Error fetching profile:', error);
    return null;
  }
  return profile;
};

// For backward compatibility and demo
export const authService = {
  registerUser,
  loginUser,
  logoutUser,
  getCurrentUser,
  getCurrentProfile,
  onAuthStateChanged: (callback) => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();
        callback(session.user, profile);
      } else {
        callback(null, null);
      }
    });
    return () => subscription.unsubscribe();
  }
};
