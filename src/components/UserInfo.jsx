import { Avatar, Badge } from 'antd';
import { useUserInfo, useIsValidUser } from 'stores/useUserQuery';
import LogoutButton from 'features/auth/components/Login/LogoutButton';

const UserInfoCard = () => {
  const userInfo = useUserInfo();

  if (!userInfo) return null;

  const displayName = userInfo?.display_name || userInfo?.primary_email;
  const proUser = userInfo?.pro_user;

  return (
    <div
      style={{
        padding: 8,
        background: '#fff',
        borderRadius: 9,
        boxShadow: '0 0 10px rgba(0,0,0,.1)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            fontSize: 12,
            minWidth: 0,
          }}
        >
          <div>
            <Avatar
              style={{ verticalAlign: 'middle' }}
              size="large"
              src={userInfo?.profile_image_url}
            >
              {displayName?.[0]}
            </Avatar>
          </div>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
              minWidth: 0,
            }}
          >
            <div
              style={{
                fontWeight: 'bold',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
              }}
            >
              {displayName}
            </div>
            {proUser ? (
              <Badge count="PRO" color="#ac6080" style={{ fontSize: 10 }} />
            ) : null}
          </div>
        </div>
        <LogoutButton />
      </div>
    </div>
  );
};

const UserInfo = () => {
  const isValidUser = useIsValidUser();

  if (!isValidUser) return null;

  return <UserInfoCard />;
};

export default UserInfo;
