import { Inter } from 'next/font/google';
import { AuthProvider } from '../hooks/useAuth';
import '../styles/globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'CalmQuest - Your AI Mental Wellness Companion',
  description: 'Find your path to inner peace with CalmQuest, a Hinglish AI chatbot for mental well-being.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <AuthProvider>
          <main>{children}</main>
        </AuthProvider>
      </body>
    </html>
  );
}