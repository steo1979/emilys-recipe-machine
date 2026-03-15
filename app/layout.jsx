import "./globals.css";

export const metadata = {
  title: "Emily's Recipe Machine",
  description: "Generate flexible recipes from the ingredients you already have at home."
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
