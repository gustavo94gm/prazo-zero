import { Avatar, AvatarFallback, AvatarImage } from '@prazo-zero/design-system';

interface UserAvatarProps {
  avatarSrc?: string;
  displayName: string | null;
  initials: string;
  className?: string;
}

export function UserAvatar({
  avatarSrc,
  displayName,
  initials,
  className = 'h-8 w-8 rounded-lg',
}: UserAvatarProps) {
  return (
    <Avatar className={className}>
      <AvatarImage src={avatarSrc} alt={displayName || undefined} />
      <AvatarFallback className='rounded-lg'>{initials}</AvatarFallback>
    </Avatar>
  );
}
