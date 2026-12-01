import "../../app/globals.css";
import { AppWrapper } from "@/context";
import { ToastContainer } from "react-toastify";
import { UserPropertyProvider } from "@/context/UserPropertyContext";
import { UserServicesProvider } from "@/context/userServicesContext";
import { UserResellPropertyProvider } from "@/context/userResellPropertyContext"
import { UserBlogProvider } from "@/context/userBlogContext"
import { UserQueryProvider } from "@/context/userQueryContext"
import { PropertyFilterOptionProvider } from "@/context/FilterOptionContext";
import { ServicesProvider } from "@/context/ServicesContext";
import ClientLayout from "@/components/ClientLayout/ClientLayout";
import Navbar from "@/components/Navbar/Navbar";
import { Toaster } from "react-hot-toast";

export const metadata = {
  title: "Audyogh - Premier Industrial Real Estate Marketplace",
  description: "One stop solution for all your industrial needs",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function(h,o,t,j,a,r){
                h.hj = h.hj || function () { (h.hj.q = h.hj.q || []).push(arguments) };
                h._hjSettings = { hjid: ${process.env.NEXT_PUBLIC_HOTJAR_ID}, hjsv: ${process.env.NEXT_PUBLIC_HOTJAR_JSV} };
                a = o.getElementsByTagName('head')[0];
                r = o.createElement('script'); r.async = 1;
                r.src = t + h._hjSettings.hjid + j + h._hjSettings.hjsv;
                a.appendChild(r);
              })(window, document, 'https://static.hotjar.com/c/hotjar-', '.js?sv=');
            `,
          }}
        ></script>
      </head>
      <body>
        <AppWrapper>
          <UserQueryProvider>
            <UserBlogProvider>
              <UserResellPropertyProvider>
                <UserServicesProvider>
                  <UserPropertyProvider>
                    <PropertyFilterOptionProvider>
                      <ServicesProvider>
                        <ToastContainer
                          position="top-center"
                          autoClose={1000}
                          hideProgressBar={true}
                          newestOnTop={false}
                          closeOnClick
                          rtl={false}
                          pauseOnFocusLoss={false}
                          draggable
                          pauseOnHover={false}
                          theme="light"
                        />

                        <Navbar />
                        <Toaster />
                        <ClientLayout> {children} </ClientLayout>
                      </ServicesProvider>
                    </PropertyFilterOptionProvider>
                  </UserPropertyProvider>
                </UserServicesProvider>
              </UserResellPropertyProvider>
            </UserBlogProvider>
          </UserQueryProvider>
        </AppWrapper>
      </body>
    </html>
  );
}
