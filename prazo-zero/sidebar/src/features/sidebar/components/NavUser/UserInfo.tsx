interface UserInfoProps {
  displayName: string | null;
  displayEmail: string | null;
}

export function UserInfo({ displayName, displayEmail }: UserInfoProps) {
  return (
    <div className='grid flex-1 text-left text-sm leading-tight'>
      <span className='truncate font-medium'>{displayName}</span>
      <span className='truncate text-xs'>{displayEmail}</span>
    </div>
  );
}
