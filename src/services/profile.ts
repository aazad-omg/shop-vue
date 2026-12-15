import { removeImage, uploadImage } from '@/services/imageStorage';
import { supabase } from '@/supabase';
import type { Profile, FetchedProfile } from '@/types';

type ProfileData = Pick<Profile, 'full_name' | 'email' | 'phone_number' | 'avatar_path'>;

export async function fetchProfileData(userId: string): Promise<FetchedProfile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, email, phone_number, avatar_path, is_admin, deactivated_at')
    .eq('id', userId)
    .maybeSingle();

  if (error) throw error;

  if (!data) return null;

  const { deactivated_at: deactivatedAt, ...profile } = data;
  return { profile, deactivatedAt };
}

export async function updateProfileData(userId: string, profile: ProfileData) {
  const { data, error } = await supabase
    .from('profiles')
    .upsert(
      {
        id: userId,
        ...profile,
      },
      { onConflict: 'id' },
    )
    .select('id, full_name, email, phone_number, avatar_path, is_admin')
    .single();

  if (error) throw error;

  return data;
}

export async function uploadProfileAvatar(
  userId: string,
  file: File,
  previousAvatarPath: string | null,
) {
  const avatarPath = await uploadImage(file, {
    bucket: 'avatars',
    folder: userId,
  });

  const { error } = await supabase
    .from('profiles')
    .upsert({ id: userId, avatar_path: avatarPath }, { onConflict: 'id' });

  if (error) {
    await removeImage('avatars', avatarPath);
    throw error;
  }

  if (previousAvatarPath) {
    try {
      await removeImage('avatars', previousAvatarPath);
    } catch (deleteError) {
      console.error('Could not delete previous avatar:', deleteError);
    }
  }

  return avatarPath;
}
