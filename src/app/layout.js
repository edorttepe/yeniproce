import "./globals.css";
export const metadata = { title: "CalorAI", description: "Your personal Mediterranean diet companion" };
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
