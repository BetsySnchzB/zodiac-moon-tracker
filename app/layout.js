export const metadata = {
  title: 'Zodiac & Moon Tracker',
  description: 'Check your cosmic vibe and current moon phase by city',
};

import './globals.css';

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="starry">
        {children}
      </body>
    </html>
  );
}
