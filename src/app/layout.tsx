import type { Metadata } from "next";
import "./globals.css";
export const metadata:Metadata={title:"Rhythemora | Institute Management",description:"Student billing and institute administration"};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
