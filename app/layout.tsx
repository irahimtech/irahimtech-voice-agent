import "./globals.css";

export const metadata = {
  title: "Rahim Tech AI Agent",
  description: "Family Voice Calling App",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
