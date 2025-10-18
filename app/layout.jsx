export const metadata = {
  title: "Simulador de Ciclos | TEC Lerdo",
  description: "Visualizador interactivo de while, do...while y for",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
