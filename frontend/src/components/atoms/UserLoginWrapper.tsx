"use client";
import React, { useEffect, useState } from "react";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import Loader from "./Loader";
import axios from "axios";


interface Props {
    children: React.ReactNode;
}

const UserLoginWrapper: React.FC<Props> = ({ children }) => {
    const [isClient, setIsClient] = useState(false);
    const Router = useRouter();

    useEffect(() => {
        setIsClient(true); // Ensures component runs only on the client
        const token = Cookies.get("token");

        if (!token) {
            Router.push("/login");
        }


        // call me api to check if the token is valid
        const checkToken = async () => {
            try {
                const res = await axios.get("/api/me", {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });
            } catch (error) {
                Router.push("/login");
                Cookies.remove("token");
            }
        };
        checkToken();

    }, []);

    if (!isClient) {
        return <Loader />; // Prevents rendering before client check
    }

    return <>{children}</>;
};

export default UserLoginWrapper;
