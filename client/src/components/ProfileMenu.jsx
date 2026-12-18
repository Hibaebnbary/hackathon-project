
import './Account.css';

function ProfileMenu({
  username,
  onEditUsername,
  onLogout,
  onClose,
}) {
  return (
    <div className="account-profile-menu" dir="rtl">
      <div className="account-profile-header">
        <strong>👤 {username}</strong>

        <button
          type="button"
          className="account-close-button"
          aria-label="סגירה"
          onClick={onClose}
        >
          ×
        </button>
      </div>

      <button
        type="button"
        className="account-menu-item"
        onClick={onEditUsername}
      >
        ✏️ שינוי שם משתמש
      </button>

      <button
        type="button"
        className="account-menu-item account-logout"
        onClick={onLogout}
      >
        התנתקות
      </button>
    </div>
  );
}

export default ProfileMenu;
