import React from 'react';

// רכיב המציג את הודעת הסיטואציה בצ'אט ואת שם השולח
const ChatBubble = ({ sender, message }) => {
  return (
    <div className="chat-container">
      <div className="chat-bubble">
        {/* שם שולח ההודעה */}
        <div className="sender-name">{sender}</div>
        {/* תוכן הסיטואציה */}
        <p className="message-text">{message}</p>
      </div>
    </div>
  );
};

export default ChatBubble;
