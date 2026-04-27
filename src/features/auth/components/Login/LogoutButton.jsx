import { Button } from 'antd';
import { redirectToSignOut } from 'lib/auth';

const LogoutButton = () => {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        fontSize: 12,
      }}
    >
      <Button size="small" onClick={redirectToSignOut}>
        Logout
      </Button>
    </div>
  );
};

export default LogoutButton;
