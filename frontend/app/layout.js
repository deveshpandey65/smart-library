import { AuthProvider } from '../context/AuthContext';
import './globals.css';

export const metadata = {
  title: 'Smart Library Management System',
  description: 'Manage your library borrowing and payments',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
