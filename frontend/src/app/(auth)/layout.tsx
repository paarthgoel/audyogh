import "../globals.css";
export const metadata = {
  title: 'Audyogh - Login',
  description: 'One stop solution for all your industrial needs',
}
import { UserProvider } from '@/context/AuthContext'
import { ResellPropertyProvider } from '@/context/ResellPropertyContext'
import { Suspense } from "react";
import { Toaster } from "react-hot-toast";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <Suspense fallback={<div>loading....</div>}>
          <ResellPropertyProvider>

            <UserProvider>
              <Toaster />
              {children}
            </UserProvider>
          </ResellPropertyProvider>
        </Suspense>

      </body>
    </html>
  )
}
