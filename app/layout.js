import './globals.css';

export const metadata = {
  title: 'Winnow — Choose what fits your time',
  description: 'Winnow helps you pick a saved video, article, or podcast that fits your goal and the time you have.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
