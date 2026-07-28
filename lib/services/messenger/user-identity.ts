export const messengerUserIdentitySelect = {
  id: true,
  name: true,
  mobile: true,
  avatarStorageKey: true,
} as const;

export type MessengerUserIdentity = {
  id: string;
  name: string | null;
  mobile: string;
  hasAvatar: boolean;
};

export function toMessengerUserIdentity(user: {
  id: string;
  name: string | null;
  mobile: string;
  avatarStorageKey: string | null;
}): MessengerUserIdentity {
  return {
    id: user.id,
    name: user.name,
    mobile: user.mobile,
    hasAvatar: Boolean(user.avatarStorageKey),
  };
}
