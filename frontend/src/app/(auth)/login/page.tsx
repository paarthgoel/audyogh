"use client";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAuthContext } from "@/context/AuthContext";
import { ROUTES } from "@/utils/navigation";
import { isAuthenticated } from "@/utils/auth";
import dynamic from 'next/dynamic';
import WrapperComp from "@/components/atoms/WrapperComp";
const Loader = dynamic(() => import('@/components/atoms/Loader'));


type Props = {};

const LoginPage = (props: Props) => {
  const { loginUser, user, loading } = useAuthContext();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  const router = useRouter();



  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();


    // Basic validation
    if (!email || !password) {
      setError("Please fill in all the fields");
      return;
    }

    setError("");

    try {
      // Call loginUser from context
      await loginUser({ email, password });
    } catch (err) {
      setError("Invalid login credentials");
    }
  };

  useEffect(() => {
    if (isAuthenticated()) {
      router.replace("/dashboard");
    }
    else {
      setReady(true);
    }
  }, [])

  return (
    !ready ?
      <div className="h-screen w-screen">
        <Loader />
      </div>
      :
      <WrapperComp className="">
        <div className="py-5">
          <Image onClick={() => router.push('/')} src="/logo.png" className="cursor-pointer" height={48} width={118} alt="Logo" />
        </div>
        <div className="flex  flex-col md:flex-row  p-0 md:p-5 justify-between min-h-screen gap-10">
          {/* Left Side */}
          <div className="w-full lg:w-1/2 min-h-full flex my-auto lg:my-0  items-center">
            <div className=" max-h-fit min-w-full  ">
              <div className="h-full flex items-center justify-center">
                <div className="w-full">

                  <h1 className="text-[32px] leading-[38.4px] font-medium text-center mb-4 mt-6">
                    Welcome back
                  </h1>
                  <p className="text-[16px] leading-[17.92px] text-[#9B9EA6] mb-8 text-center">
                    Don’t have an account?{" "}
                    <span
                      className="text-[#022D42] cursor-pointer"
                      onClick={() => router.push("/signup")}
                    >
                      Sign up
                    </span>
                  </p>

                  <form className="space-y-4" onSubmit={handleSubmit}>
                    <div>
                      <label className="block font-normal text-[14px] leading-[18px] mb-4">
                        Email
                      </label>
                      <div className="flex h-[52px] gap-3 rounded-[50px] border-1.5 border-basic p-4">
                        <Image
                          src="/AtTheRate.svg"
                          height={20}
                          width={20}
                          alt="At The Rate Icon"
                        />
                        <input
                          type="text"
                          placeholder="Enter email"
                          className="border-none bg-transparent outline-none flex-grow"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-normal text-[14px] leading-[18px] mb-4">
                        Password
                      </label>
                      <div className="flex h-[52px] gap-3 rounded-[50px] border-1.5 border-basic p-4">
                        <Image
                          src="/PasswordLockIcon.svg"
                          height={20}
                          width={20}
                          alt="Password Lock Icon"
                        />
                        <input
                          type="password"
                          placeholder="Enter 8 digit Password"
                          className="border-none bg-transparent outline-none flex-grow"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                        />
                      </div>
                    </div>

                    {error && (
                      <p className="text-red-500 text-[14px] leading-[15.68px] font-normal mt-2">
                        {error}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="w-full bg-[#074A6A] text-white p-4 rounded-70 cursor-pointer border font-normal text-[16px] leading-[17.92px] grid place-content-center"
                    >
                      {
                        loading ? <div className="w-5 h-5 rounded-full border border-white border-b-0 animate-spin "></div> : <p className="flex justify-center gap-2">
                          Login
                          <Image
                            src="/Arrow-right.svg"
                            height={20}
                            width={20}
                            alt="Arrow Right Icon"
                            className="filter invert"
                          />
                        </p>
                      }
                    </button>
                  </form>

                  <p className="text-[14px] leading-[15.68px] text-[#9B9EA6] font-normal mt-4 text-center max-w-[249px] mx-auto">
                    By logging in, you agree to our{" "}
                    <div onClick={() => router.push(ROUTES.TNC)}>

                      <span className="text-[#022D42] cursor-pointer whitespace-nowrap">
                        Terms & conditions &
                      </span>{" "}
                      <span className="text-[#022D42] cursor-pointer">Privacy policy</span>.
                    </div>
                  </p>
                </div>

              </div>
            </div>
          </div>

          {/* Right Side */}
          <div className="min-h-full  lg:w-1/2 flex items-center">
            <div className="hidden lg:block  min-w-full">
              <img
                src="/login.svg"
                alt="Login Image"

              />
            </div>
          </div>
        </div>
      </WrapperComp>
  );
};

export default LoginPage;
