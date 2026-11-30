// Mirrors server/models/Messages.js
export type MessageStatus = 'unread' | 'read';

export interface IMessagesAPI {
  _id?: string;
  name: string;
  email: string;
  message: string;
  date: string; // YYYY-MM-DD, set by the server
  status: MessageStatus; // set by the server ('unread' on create)
}

// Body of POST /messages (public contact form): the server sets date and status.
export type MessagesCreate = Pick<IMessagesAPI, 'name' | 'email' | 'message'>;
